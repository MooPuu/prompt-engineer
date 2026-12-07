# 🧠 Prompt Engineer

**A free prompt builder for AI tools.** Fill in a few fields — or pick one of 62 ready-made
presets — and get a complete, well-structured prompt for ChatGPT, Claude, Gemini, Perplexity,
DeepSeek, Qwen or Llama, tuned to the model you chose. In **10 languages**, on Windows, the web
and Android. No account, no server: everything stays on your device.

![Prompt Engineer](./build/social-preview.png)

[![Live](https://img.shields.io/badge/Live-🟢-6c8cff?style=flat-square)](https://moopuu.github.io/prompt-engineer/)
[![v3.1.0](https://img.shields.io/badge/release-v3.1.0-3ddc97?style=flat-square)](https://github.com/MooPuu/prompt-engineer/releases/tag/v3.1.0)
[![MIT](https://img.shields.io/badge/license-MIT-9b6cff?style=flat-square)](./LICENSE)

## 🔗 Links

| | |
|---|---|
| 🌐 Web app | **[moopuu.github.io/prompt-engineer](https://moopuu.github.io/prompt-engineer/)** |
| 📱 Mobile web app (installable, works offline) | **[moopuu.github.io/prompt-engineer/mobile](https://moopuu.github.io/prompt-engineer/mobile/)** |
| 📦 Windows installers + Android APK | **[releases/latest](https://github.com/MooPuu/prompt-engineer/releases/latest)** |
| 🆕 What's new in v3.1 | **[release notes](https://github.com/MooPuu/prompt-engineer/releases/tag/v3.1.0)** |

## 🧰 What it does

**Build the prompt**
- **9-field builder** — task · role · context · audience · tone · format · constraints · answer language · things to avoid.
- **62 presets** on six shelves (Design & UI · Writing & Docs · Marketing & SEO · Images & Video · Planning & Data · Productivity).
- **47 tones and 36 output formats** to tick, plus **auto-complete** that fills the empty fields from your task.
- **Dynamic variables** — type `[name]` in any field and it becomes a field you fill in.
- **Phased response** — split the prompt into a chain of 1–6 stages, each one editable and copyable.

**Make it better**
- **Target model tuning** — ten targets (Claude, ChatGPT, Gemini, Perplexity, DeepSeek, Qwen, Llama, Meta, auto, universal) each reshape the prompt in its own way.
- **Live quality score** — 12 checks, every one clickable, with a one-click fix for each gap.
- **105 skills** — reusable prompt ingredients; the ones that fit your task move to the top.
- **93 slash commands** — `/eli5`, `/deepdive`, `/factcheck`, `/redteam`… with the exact string for eight AI programs.
- **16 "best tool for the job" rankings** — coding, images, video, research, speed, price… each linked to its source.
- **Token & cost estimate** — input tokens and predicted output tokens under the prompt.

**Keep and reuse it**
- **Prompt library** — save, search, pin, rename and reopen prompts as templates; export and import as JSON.
- **Compare** a saved prompt with the current one, line by line.
- **History** of every prompt you copied, **draft autosave**, and **undo / redo** for the whole form (Ctrl+Z / Ctrl+Y).
- **Copy, save as .txt or .md**, or **open the prompt straight in ChatGPT, Claude or Perplexity**.

**Look and feel**
- Night and day themes with an animated switch, a liquid-glass look with a **reduce transparency** option, full-screen preview and adjustable preview text size.
- Keyboard friendly: shortcuts, visible focus rings and spoken labels on icon-only buttons.

## 🌍 10 languages

All **539 UI strings** are translated in every language — section titles, labels, placeholders,
quality messages, tone and format names, preset names, the skills and commands library and the
rankings. Direction switches automatically: **RTL** for العربية and فارسی, **LTR** for the other eight.

| | | | | |
|---|---|---|---|---|
| العربية | English | فارسی | Svenska | Deutsch |
| Русский | 中文 | Türkçe | Français | Español |

> Preset **bodies** (the ready-made task, role, audience and constraint text) stay Arabic + English
> by design, so prompt quality is identical in every language.

## 📥 Install

| File | Use it when |
|---|---|
| `Prompt-Engineer-Portable-v3.1.0.exe` | Windows, no install — run it from a USB stick |
| `Prompt-Engineer-Setup-v3.1.0.exe` | Windows, standard install (custom path, shortcuts) |
| `Prompt-Engineer-Setup-v3.1.0.msi` | Windows, managed / company install |
| `Prompt-Engineer-v3.1.0.apk` | Android, fullscreen app |

> **Windows:** the files are not code-signed — SmartScreen shows a blue dialog: **More info → Run anyway**.
> **Android:** allow *Unknown sources* once. v3.1.0 is signed with a new key, so **uninstall any
> earlier Prompt Engineer app first** — Android will not install it over v3.0.0 or older.
> No install needed at all: the [mobile web app](https://moopuu.github.io/prompt-engineer/mobile/) can be added to the home screen from the browser menu.

## 🖥 Run it from source

```bash
git clone https://github.com/MooPuu/prompt-engineer.git
cd prompt-engineer
npm install
npm start          # desktop app (Electron)
npm run sync       # copy the shared libraries into mobile/
npm run build      # Windows installers → dist/
npm run verify     # inspect the built package
npm run smoke      # launch the built app and check it
npm run golden     # check the prompt engine against the saved results
```

The web app needs no build — open `index.html` or serve the folder.

## 📁 Structure

```
index.html        the desktop page (markup only)
desktop.js        the desktop UI
core.js           the prompt engine and its data, shared with mobile/
i18n.js           the shared dictionary — 10 languages, 539 keys
themes.css        the two themes
main.js           the Electron entry point
skills.js         the skills library — 105 skills in six shelves
commands.js       the slash-command library — 93 commands for eight programs
bests.js          the capability rankings and their sources
anim.js           the Lottie animations
lottie.min.js     the Lottie player
mobile/           the phone PWA (index.html, ui.js, core.js copy, sw.js, manifest)
android/          the Bubblewrap (TWA) config for the Android app
build/            the icon, the social preview and the build tools
dist/             the built installers (not in git)
```

Before and after a change to the engine, run `npm run golden`: it builds every
preset in three languages on both apps and compares the result with `build/golden/`. Run it
with `npm run golden -- --update` only when a change to the prompt text is intended.

`mobile/` keeps its own copy of the shared libraries so the phone PWA works when the folder is
deployed on its own — run `npm run sync` after changing any of them.

## 🧱 Stack

Vanilla HTML / CSS / JS (no framework) · Electron · GitHub Pages · Bubblewrap TWA (Android).

## 📄 License

MIT — see [LICENSE](./LICENSE).
