=== SilentChat – Live Chat & AI Chatbot ===
Contributors: forge12
Tags: live chat, chatbot, ai chatbot, gdpr, customer support
Requires at least: 6.3
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.3.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Live chat and AI chatbot for WordPress, built for GDPR (DSGVO) embedding: no cookies, consent before the chat, hosted in Germany.

== Description ==

This plugin adds the [SilentChat](https://silentchat.de/en?utm_source=wp-org&utm_medium=directory&utm_campaign=plugin) chat widget to your WordPress site. Enter your widget key — that's it. No code in your theme, no copying snippets.

SilentChat is a customer communication platform for businesses in German-speaking Europe: live chat, an AI chatbot that answers from your knowledge base and website, tickets with an email channel and an internal team chat. It is operated in Germany.

= Built for GDPR-compliant embedding =

* **No cookies.** The widget stores nothing that identifies a visitor before the first chat.
* **Consent before the chat** — one switch in the SilentChat dashboard, with links to your privacy policy and imprint.
* **Load only on click** — a setting in this plugin: until a visitor clicks your chat link, the browser only loads the script file and the widget does not contact our server.
* **AI labelling** under Art. 50 of the EU AI Act, on by default.
* **Data processing agreement** included in every plan, part of the terms (no separate signature needed).
* **Hosting and AI in Germany:** application at Hetzner (Falkenstein), AI answers by IONOS in German data centres.
* **Consent tools** such as Cookiebot or Usercentrics can control the live visitor view through a JavaScript interface.

= Plugin features =

* Settings page under Settings → SilentChat, every setting saves as you change it
* **When the chat loads:** right away, after the visitor's first interaction, or only on click
* **Where it appears:** everywhere except on listed pages, or only on listed pages. Pick pages by search or enter paths (e.g. `/checkout/*`)
* Hide the chat for logged-in editors or for all logged-in users
* Chat link builder with preview: shortcode `[silentchat_link text="Start chat"]` or a menu link to `#silentchat-open`
* Nothing is loaded while no widget key is set
* No "powered by" links, no tracking, no ads in your admin area

= Plans =

There is a permanently free plan (live chat, 1 agent, 50 conversations a month, without AI). Paid plans with AI start at €19 per month plus VAT. See [pricing](https://silentchat.de/en/pricing?utm_source=wp-org&utm_medium=directory&utm_campaign=plugin). SilentChat is offered to businesses only.

== External services ==

This plugin connects your site to SilentChat, a hosted service by Forge12 Interactive GmbH, Josefstr. 37, 78166 Donaueschingen, Germany. It is required: the plugin has no function without it.

**What is loaded and when**

* Once you have entered a widget key, every page (except the ones you exclude) loads the widget script from `cdn.silentchat.de`. The visitor's browser sends the usual request data (IP address, user agent, referring page) to that server.
* In the default mode, the widget then loads its configuration from `api.silentchat.de` (IP address and page address reach our server; no cookies, no identifier). With "Load only on click" enabled, this only happens after the visitor clicks a chat link.
* When a visitor starts a chat, the widget sends the messages, any details the visitor enters (for example name and email address) and technical data (hashed IP address, browser, device, language, referrer, the page where the chat started) to `api.silentchat.de` and keeps a live connection to `ws.silentchat.de`. A session identifier is then stored in the visitor's browser.
* If you use the AI chatbot, the messages of the conversation are processed by IONOS in data centres in Germany.

**Links**

* Privacy policy: https://silentchat.de/en/privacy
* Terms of service: https://silentchat.de/en/terms
* Data processing agreement: https://silentchat.de/en/dpa

As the site owner you remain the controller: mention the chat in your privacy policy and review the data processing agreement — it applies from conclusion of the contract, no separate signature is needed.

== Installation ==

1. Install and activate the plugin.
2. Create a SilentChat account at https://app.silentchat.de/register (free plan available).
3. Copy your widget key (starts with `pk_`) from the SilentChat dashboard under Your website → Chat window → your chat window → Install.
4. Paste it under Settings → SilentChat and save.
5. In the SilentChat dashboard, set consent, AI labelling and the links to your legal pages under your widget → Privacy.

== Frequently Asked Questions ==

= Do I need a cookie banner for SilentChat? =

The widget sets no cookies and creates no identifier before the first chat. A session identifier is stored only when a visitor starts a conversation. Whether you ask for consent depends on your setup; SilentChat offers "consent before the chat" as a switch. This is not legal advice.

= My consent tool blocks the chat. =

Tools such as Borlabs Cookie, Real Cookie Banner or Complianz may block unknown scripts. Add or allow `cdn.silentchat.de` as a service there.

= The chat does not appear. =

Check that the key is saved, clear your page cache (for example WP Rocket or W3 Total Cache) and make sure optimisation plugins do not combine or delay `silentchat.min.js`. With "Load only on click" there is no floating button — add a chat link with the shortcode.

= Do I need a SilentChat account? =

Yes. The chat itself runs in the SilentChat service, the plugin only connects it to your site. Create an account at https://app.silentchat.de/register and paste your widget key into the plugin.

= Is it free? =

The plugin is free. SilentChat has a permanently free plan (live chat, 1 agent, 50 conversations a month, without AI). Paid plans with AI start at €19 per month plus VAT, see the pricing page linked above. SilentChat is offered to businesses only.

= What does the plugin load on my pages? =

Once a widget key is set, one script file from `cdn.silentchat.de`. Depending on your setting this happens right away, after the first interaction or only after a click on your chat link. Details are listed under "External services".

= Does it work with page builders and caching plugins? =

The plugin adds one script to the page, so it does not depend on a theme or builder. Clear your page cache after changing settings, and keep optimisation plugins from combining or delaying `silentchat.min.js`.

= Where is the data stored? =

In Germany: application and database at Hetzner in Falkenstein, encrypted backups at Strato, AI processing at IONOS. See the privacy policy linked above.

== Source code ==

The settings screen in `ui/react-app/dist/` is compiled and minified with Vite. Its complete, human-readable TypeScript/React source ships with the plugin in `ui/react-app/src/`, together with everything needed to rebuild it (`package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig*.json`, `tailwind.config.ts`, `postcss.config.js`).

To rebuild it (Node.js 20 or newer):

1. `cd ui/react-app`
2. `npm ci --ignore-scripts`
3. `npm run build` — writes the files to `ui/react-app/dist/`

The `silentchat-vendor-*.js` files contain only the open-source npm packages listed in `package.json` (React Router, TanStack Query, Radix UI, React Hook Form, Sonner, Lucide icons, clsx, tailwind-merge, class-variance-authority); their exact versions are pinned in `package-lock.json` and their sources are available on npmjs.com. React and the translation functions are not bundled, they are provided by WordPress.

The settings screen uses the Inter typeface (Copyright 2016 The Inter Project Authors, https://github.com/rsms/inter), licensed under the SIL Open Font License 1.1, which is GPL-compatible. It is bundled as `.woff2` files in `ui/react-app/dist/assets/` (taken from the npm package `@fontsource-variable/inter`) so that no font is loaded from a third-party server. The license text is in `ui/react-app/dist/licenses/Inter-OFL.txt`.

The chat widget itself is not part of this plugin: it is loaded from the SilentChat service (see "External services" above).

== Screenshots ==

1. The SilentChat widget on a website. Before the first message, visitors see a consent notice with links to the privacy policy and legal notice, plus a clear note that they are talking to an AI assistant.
2. The plugin settings page in the WordPress admin (Embedding): paste your widget key and choose when the chat loads. Without a key, the plugin loads nothing.
3. Privacy settings of the chat widget in the SilentChat dashboard: legal links, consent text and the AI disclosure.
4. The shared inbox with an AI-suggested reply. The agent sees the sources used and can adjust or send the suggestion.
5. The knowledge base the chatbot answers from: articles, categories and sources at a glance.

== Changelog ==

= 1.3.0 =
A redesigned settings screen. Your settings are kept, and everything still saves as you change it.

* New look: a sidebar, cards and clear sections, built with the same toolkit as our other plugins. Fonts ship with the plugin, nothing is loaded from other servers.
* The screen now talks only to its own REST routes (silentchat/v1), each of them for administrators only. Page search on the Visibility page uses them too.
* A mistyped widget key is shown right at the field, and the key you typed stays there to correct.
* Page titles with special characters (such as dashes or ampersands) show as text, not as HTML codes.

Only the most recent releases are listed here. The full history is in
changelog.txt, which ships with the plugin.

= 1.2.0 =
A new settings screen with more to set: choose when the chat loads (right away, after the first interaction, or only on click), show it everywhere except on listed pages or only on them, hide it for logged-in editors, and build the chat link with a preview. Every setting saves as you change it; existing settings carry over.

= 1.1.0 =
The settings screen is rebuilt as a React interface and saves without reloading the page. Your saved settings are kept.

= 1.0.1 =
Name and wording only, no change in behaviour: the plugin is now called "SilentChat – Live Chat & AI Chatbot".

= 1.0.0 =
First release.

* Widget key, load only on click, hide on pages, shortcode `[silentchat_link]`.
* German translation (formal address).
