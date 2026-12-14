import { useCallback } from "react";
import { __ } from "@wordpress/i18n";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/sonner";
import { ApiError, api } from "@/services/api";
import type { PluginSettings } from "@/types";

export const statusKey = ["silentchat", "status"] as const;
export const settingsKey = ["silentchat", "settings"] as const;

export function useStatus() {
  return useQuery({ queryKey: statusKey, queryFn: api.getStatus });
}

export function useSettings() {
  return useQuery({ queryKey: settingsKey, queryFn: api.getSettings });
}

/**
 * Speichern; danach sind Einstellungen und Übersicht neu zu lesen.
 *
 * Die Änderung steht sofort auf der Seite (optimistisch) und wird bei einem
 * Fehler sichtbar zurückgenommen — wie in der 1.2-Oberfläche: Ein Feld, ein
 * Schreibvorgang, eine Antwort.
 */
export function useSaveSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes: Partial<PluginSettings>) => api.saveSettings(changes),
    onMutate: async (changes) => {
      await queryClient.cancelQueries({ queryKey: settingsKey });
      const previous = queryClient.getQueryData<PluginSettings>(settingsKey);
      if (previous) {
        queryClient.setQueryData<PluginSettings>(settingsKey, { ...previous, ...changes });
      }
      return { previous };
    },
    onError: (_error, _changes, context) => {
      if (context?.previous) {
        queryClient.setQueryData(settingsKey, context.previous);
      }
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(settingsKey, saved);
      void queryClient.invalidateQueries({ queryKey: statusKey });
    },
  });
}

export const loadOrSaveError = () =>
  __("The settings could not be loaded or saved. Please reload the page and try again.", "silentchat");

/**
 * Jede Änderung wird sofort gespeichert, ohne „Speichern“-Knopf (wie 1.2).
 * Ein Formular mit einem Dutzend Feldern und einem Knopf am Ende verliert
 * alles, wenn der Browser dazwischenfunkt, und niemand weiß, welche Hälfte
 * angekommen ist.
 *
 * Gibt den gespeicherten Stand zurück oder wirft den ApiError weiter, damit
 * ein Formular ihn am Feld zeigen kann. Ohne eigenen Umgang (onError) gibt es
 * eine Meldung unten auf der Seite.
 */
export function useAutoSave() {
  const mutation = useSaveSettings();
  const { mutateAsync } = mutation;

  const save = useCallback(
    async (changes: Partial<PluginSettings>, options: { onError?: (error: ApiError) => boolean } = {}) => {
      try {
        const saved = await mutateAsync(changes);
        toast.success(__("Saved.", "silentchat"));
        return saved;
      } catch (error) {
        const apiError = error instanceof ApiError ? error : new ApiError(String(error), "silentchat_http_error", 0);
        // onError gibt true zurück, wenn es den Fehler selbst zeigt.
        if (!options.onError?.(apiError)) {
          toast.error(loadOrSaveError());
        }
        return null;
      }
    },
    [mutateAsync],
  );

  return { save, isSaving: mutation.isPending };
}
