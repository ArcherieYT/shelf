<div align="center">

# Shelf

**A local ebook library and reader for Windows. EPUB, PDF, CBZ and CBR in one place, with no account and no cloud.**

<a href="https://github.com/ArcherieYT/shelf/releases/latest/download/Shelf-Setup.exe">
  <img src="https://img.shields.io/badge/Download%20for%20Windows-2ea44f?style=for-the-badge&logo=windows&logoColor=white" alt="Download Shelf for Windows">
</a>

![Release](https://img.shields.io/github/v/release/ArcherieYT/shelf?style=flat-square&label=release&color=5865F2)
![Platform](https://img.shields.io/badge/platform-Windows%2010%20%2F%2011-0078D4?style=flat-square&logo=windows)
![Built with](https://img.shields.io/badge/built%20with-Rust%20%2B%20Tauri%202-dea584?style=flat-square&logo=rust&logoColor=white)

</div>

## Install

Click the button above, or download `Shelf-Setup.exe` from the [latest release](https://github.com/ArcherieYT/shelf/releases/latest).

- Installs per user to `%LOCALAPPDATA%\Shelf`, no admin rights needed
- Nothing is written to Program Files
- Uninstall from Windows Settings, or run `uninstall.exe` in that folder

## What it does

- **EPUB and PDF** reading, plus **CBZ and CBR** comics
- A library view with covers you can replace, sort and search
- EPUB metadata (title, author, series, publisher, description) read straight out of the file
- Comics unpacked on import, with `ComicInfo.xml` metadata and natural page ordering
- Tabs, so several books stay open at once
- Reading position and progress saved per book
- Two-page spread mode for PDFs and comics, with automatic single-page fallback for landscape pages
- Touchpad pinch to zoom
- Light and dark themes
- Drag and drop files onto the window, or import a whole folder recursively
- Export the library index

## Where your files live

Everything sits in `%APPDATA%\app.shelf.reader`:

```
books\        a copy of every book you imported
covers\       extracted or custom covers
comics\       unpacked comic pages
library.json  the index: titles, progress, last position
```

Books are copied into the library on import, so removing a book from Shelf also deletes that copy.

## Build from source

Needs [Rust](https://rustup.rs) (MSVC toolchain) and Node.js.

```bash
npm install
npm run build
```

The installer lands in `src-tauri/target/release/bundle/nsis/`.

For development:

```bash
npm run tauri dev
```

## Project layout

- `src/` - the frontend. Plain JS, no framework: `app.js`, `tauri.js`, `style.css`, and the vendored epub.js / pdf.js / JSZip readers
- `src-tauri/` - the Rust side. File dialogs, the library index, cover extraction, and unpacking ZIP/RAR comic archives
- `build/icon.png` - the app icon
