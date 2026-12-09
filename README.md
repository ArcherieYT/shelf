# Shelf

A local ebook library and reader for EPUB and PDF, built as a Tauri 2 app (Rust + WebView2).

## Build

```
npm install
npm run build
```

The installer is written to `src-tauri/target/release/bundle/nsis/`.

## Layout

- `src/` — the frontend (plain JS, no framework): `app.js`, `tauri.js`, `style.css`, and the vendored epub.js / pdf.js / JSZip readers
- `src-tauri/` — the Rust side: file dialogs, library storage, cover extraction, unpacking EPUB/ZIP/RAR
- `build/icon.png` — the app icon
