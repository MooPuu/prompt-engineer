# 🚀 Prompt Engineer v3.1.0

**A prompt library, undo, compare — and one engine for desktop and phone.**

| | |
|---|---|
| 🌐 Web app | **https://moopuu.github.io/prompt-engineer/** |
| 📱 Mobile UI | **https://moopuu.github.io/prompt-engineer/mobile/** |
| 🖥 Desktop | Windows installer, MSI or portable EXE |
| 🤖 Android | Fullscreen app (TWA) — `Prompt-Engineer-v3.1.0.apk` |

---

## 📦 Downloads

| File | Use it when |
|---|---|
| `Prompt-Engineer-Portable-v3.1.0.exe` | No install — run it straight from a USB stick |
| `Prompt-Engineer-Setup-v3.1.0.exe` | Standard Windows install (custom path, shortcuts) |
| `Prompt-Engineer-Setup-v3.1.0.msi` | Managed / company Windows install |
| `Prompt-Engineer-v3.1.0.apk` | Android — fullscreen app |

> **Windows:** the files are not code-signed, so Windows SmartScreen shows a blue dialog — *More info → Run anyway*.
>
> **Android:** this APK is signed with a **new key**, so Android will not install it over v3.0.0 or older —
> **uninstall the old Prompt Engineer app first**, then install this one. Allow *Unknown sources* once.
> Already have v3.0.0 and don't want to reinstall? You don't have to: it loads the live web app, so it
> already shows everything in v3.1.0.

---

## ✨ What is new in v3.1.0

### 📚 A prompt library

Save any prompt, search it, pin the ones you use most, rename them, and reopen one as a template.
The whole library exports to JSON and imports back, with every file checked before it is loaded.

### ↩️ Undo and redo for the whole form

**Ctrl+Z / Ctrl+Y** (outside a text field) step back and forward through every change to the form —
a preset you clicked by mistake or a field you cleared is one key away.

### 🔍 Compare

Pick a saved prompt and see it line by line against the one you are building: lines only in the saved
prompt are struck through, lines only in the current one are green.

### 🖥 A cleaner desktop

- The top bar keeps only the global controls. The builder card has **auto-complete, undo, redo and
  clear**; the output card is split into view tools, actions (**copy, save, .txt, .md**) and
  **open in ChatGPT / Claude / Perplexity**. The duplicate copy and download buttons are gone.
- **Full-screen preview** (Esc to leave) and a **preview text size** control.
- **Keyboard shortcuts** for the common actions.
- One icon set across both apps; wrong icons fixed (clear was a refresh arrow, the three AI tools
  shared one icon), and every icon-only button has a spoken label for screen readers.

### 💾 Draft autosave

What you type is kept, so closing the window or the tab no longer loses a half-built prompt.

### 🪟 Liquid glass

A new glass look, a **reduce transparency** toggle, visible keyboard focus rings, an 11 px text floor
and a wider tablet layout.

---

## 🐛 Fixed

- The **target-model picker broke the three-column desktop grid**.
- The **answer language** fell back to an Arabic "same as the task" line in every language.
- The **history Copy button** stayed English in eight of the ten languages.
- The mobile **offline cache could pair a new page with an old script** after an update.
- Gap-analysis and date strings were **Arabic/English only** — now in all ten languages.
- Three typos in the generated prompt text.

---

## 🔧 Under the hood

- **One shared engine** (`core.js`) builds the prompt for desktop and phone — ~1,600 duplicated lines
  are gone, and both apps now produce exactly the same prompt.
- `npm run golden` checks **1,674 prompts** against saved results on both apps.
- A strict **Content Security Policy** on both pages, and the desktop window runs in the
  **Electron sandbox**.
- **539 UI strings** in each of the 10 languages.

---

## 🔒 SHA-256 checksums

```
86937D7605324ACDF43A8A4161C7F3C701C78C512AF8BD09CDC43BA4C6BC2AE8  Prompt-Engineer-Portable-v3.1.0.exe
F4CE844390F6BE79FD12F30CC6006899B5B27C6A050042DA909A4D0A42F3F701  Prompt-Engineer-Setup-v3.1.0.exe
D08BCDA7A4FC5E17230FC3667777E63D7D5D69F1C36BD9D569A9A54C957BA652  Prompt-Engineer-Setup-v3.1.0.msi
70F8B9D88C2EA6DF01A87808F6B22C6C14B027E8991384AD9DBD943FE0976D49  Prompt-Engineer-v3.1.0.apk
```

Android signing certificate (SHA-256):
`87:B5:17:BE:2E:15:0A:81:08:E2:FB:2F:16:C1:83:CD:67:17:52:31:99:4C:57:BE:8F:6E:80:98:F3:20:C8:50`

Check a download in PowerShell: `Get-FileHash .\Prompt-Engineer-Setup-v3.1.0.exe`

---

## 🛠 Build it yourself

```bash
git clone https://github.com/MooPuu/prompt-engineer.git
cd prompt-engineer
npm install
npm start          # run the desktop app
npm run sync       # copy the shared libraries into mobile/
npm run build      # build installers into dist/
npm run verify     # inspect the built package
npm run smoke      # launch the built app and check it
npm run golden     # check the prompt engine against the saved results
```

No framework, no build step for the web app — just open `index.html`.

## 📄 License

MIT — see [LICENSE](./LICENSE).
