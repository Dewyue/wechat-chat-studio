# WeChat Chat Studio

[简体中文](README.md) | **English**

A minimal, zero-dependency, local WeChat-style chat layout editor: compose messages, fine-tune typography, preview in real time, export crisp PNGs, and save/reload JSON project files. Built for clearly labeled original dialogue illustrations and UI prototypes.

Chat layout and Canvas rendering are implemented independently; UI icons are sourced from [WeUI Icon](https://github.com/weui/weui-icon) (MIT). **This repository does not include, download, embed, or distribute any font files.** This project is not an official WeChat product and is not affiliated with Tencent, WeChat, or Apple.

## Preview

> All sample messages, avatars, and illustrations below are fictional desensitized assets rendered with the local macOS **PingFang SC Regular** system font. No font files are bundled in this repository.

### Desktop Workbench Overview (Settings · Message Editor · Live Preview)

![WeChat Chat Studio Desktop Workbench Overview](docs/assets/workbench-overview.png)

### Independent Annotation Layers & Exported PNG

| Annotation Layer Controls, Red Highlight & Image Messages | Exported Full-Screen PNG (3× Source Ratio, Local PingFang SC) |
| :---: | :---: |
| <img src="docs/assets/workbench-annotations.png" width="560" alt="Independent annotation layer controls"> | <img src="docs/assets/chat-export-demo.png" width="240" alt="Exported PNG rendered with local PingFang SC"> |

Modules demonstrated above: top-bar JSON save/import & PNG export, canvas mode & scale selector, custom left/right avatars, Chinese punctuation-aware multiline wrapping & Emoji, timestamp dividers, width-configurable image messages, red highlight boxes, independent annotation layers (red wave underlines, single-line & freely positioned multiline yellow-brush blue-text callouts with stars), WeUI vector icons, local PingFang font verification status bar, and mandatory original-content disclosure.

## Features

- Text messages, width-configurable image messages, and timestamp dividers; side switching, reordering, deletion, and red-box highlights.
- Independent annotation layers: blue-text white-outline callouts (single-line or multiline with free placement), yellow brush strokes, stars, and red wave underlines — stored separately from chat text in JSON so imported projects can edit captions or remove layers without altering messages.
- Minimal monochrome workbench UI with default neutral avatars and custom avatar uploads.
- Adjustable font size, line height, max bubble width, and message spacing.
- Two canvas modes — **Phone Full-Screen** and **Adaptive Long Image** — with 1×–4× PNG export.
- JSON project import/export and automatic browser `localStorage` draft recovery.
- Mandatory disclosure footer (`情景演绎 · 原创对话示意，非真实学员反馈`) for original illustrative dialogues.

## Running Locally

Requires Python 3. Running npm scripts and checks also requires Node.js 20+. There are zero runtime npm dependencies — no `npm install` needed.

```sh
npm start
```

Open http://localhost:4173 . Or run without Node:

```sh
python3 -m http.server 4173
```

## Fonts: Local-Only, Never Bundled

Chat copy prefers **PingFang SC Regular**, referencing [WeUI Design's iOS typography notes](https://github.com/weui/weui-design). PingFang is an Apple platform font; it is not part of WeUI Icon and is not covered by the icon library's MIT license.

- The editor probes locally installed PingFang via `FontFace` and `local()`.
- PNG export is enabled only when local PingFang is verified; otherwise the UI clearly warns that a fallback preview font is shown while still allowing editing and JSON export.
- Browser restrictions on local font access may also cause detection to fail; naming a font in CSS does not guarantee availability.
- This repository provides no font download links, webfont services, or download scripts, and contains no TTF, OTF, TTC, WOFF, WOFF2, font archives, or Base64 font data.
- Please verify the applicable license for any local font you use. Third-party icon licenses do not grant usage or redistribution rights for Apple fonts.

Keep any personal fonts or archives outside the repository. `.gitignore` excludes font files and common archives; `npm run check:assets` scans all git-tracked files and runs in CI. These checks help prevent accidental commits and do not constitute legal advice.

## Aspect Ratio & Current Limitations

The logical design width is `393px`, with full-screen proportions derived from a `941×2048px` mobile screenshot measurement baseline (**1179×2566px** at 3× export). This is a measured reference rather than an official WeChat component specification. In phone mode, sparse conversations keep natural whitespace and overflowing content prompts switching to long-image mode rather than stretching or silently clipping.

- Multiline line height, font size, and bubble width remain open to further calibration.
- The iOS status bar is approximated and does not replicate a specific iOS release.
- Font rendering and Emoji glyphs may vary across devices and browsers.
- Image messages preserve aspect ratio within a configurable `72–220px` width and `500px` design-height bound.
- Currently supports 1-on-1 chats only; does not connect to WeChat accounts, send messages, or process real payments.

## Data Storage

Drafts and uploaded images stay exclusively in your current browser. Exported JSON project files embed conversation text and uploaded images — review them before sharing. Clearing browser storage removes local drafts, so save project files regularly. This repository never stores real private chats, raw screenshots, accounts, or personal fonts.

## Development & Checks

```sh
npm test
npm run check
npm run check:assets
node scripts/build-preview.mjs /tmp/chat-studio-preview.html
```

The last command builds a standalone single-file HTML editor without bundling any fonts. Automated tests cover core layout math, Chinese punctuation wrapping, font-loading branches, independent annotations, and WeUI SVG path consistency; visual browser calibration remains ongoing.

## Project Structure

| Path | Purpose |
|---|---|
| `src/layout.js` | Data normalization, wrapping, and layout calculation |
| `src/render.js` | Canvas preview and PNG rendering |
| `src/annotations.js` | Independent caption, brush, and wave-underline layer rendering |
| `src/fonts.js` | Local-only font detection and font stack |
| `src/icons.js`, `assets/weui/` | WeUI SVGs and embedded vector paths |
| `src/app.js` | Editor interactions, local drafts, and project import/export |
| `scripts/` | Single-file HTML builder and repository asset checker |
| `test/` | Automated test suite |
| `docs/` | [Global Design Spec (ZH)](docs/DESIGN.md), [Phone Layout Baseline (ZH)](docs/phone-layout.md), [Roadmap (ZH)](docs/ROADMAP.md), and preview assets |

## Icon Attribution & License Boundaries

Navigation and composer icons (`back`, `more`, `voice`, `sticker`, `add2`, `keyboard`) come from **[weui/weui-icon](https://github.com/weui/weui-icon)** with original SVG paths, upstream revision, and MIT license notice preserved in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Using these icons does not imply official WeChat endorsement or license to any other WeChat assets, trademarks, or fonts.
