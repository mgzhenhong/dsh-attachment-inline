# Inline Attachments (dsh-attachment-inline)

[简体中文](https://github.com/mgzhenhong/dsh-attachment-inline/blob/main/README.md) | **English**

An inline attachment plugin for the DeepSeek Harness Web client: paste or drop images, files, and long text snippets at the caret in the composer, and keep them inline with your text as placeholder chips. The UI name is **Inline attachments**.

![Inline image placeholder in the composer](assets/composer-inline.png)

## Features

- **Insert at the caret**: when you paste an image or drop a file in the middle of the composer text, the placeholder appears at the caret or drop point instead of in the attachment rail above the composer, and it is never moved to the end of the message.
- **Inline placeholders**: images show an image icon and name, ordinary files show a document icon and filename, and long pasted text shows `Pasted text-N`. Placeholders are atomic: arrow keys move across them as a whole, and Backspace deletes a whole placeholder.
- **Sequential naming that never goes backwards**: clipboard bitmaps are named `Pasted image-N`, and long pasted text is named `Pasted text-N`. `N` accumulates within the current draft; deleting a placeholder does not roll the sequence back, and it starts again from 1 after a successful send. Real image files copied or dragged from Explorer keep their original filename.
- **Hover preview**: hovering a placeholder shows a fixed-size preview overlay without reflowing the layout. Images show a thumbnail, text files show their contents, and ordinary files show their filename, type, and size.
- **Click to view**: images can be opened in the viewer at full size; text-like files can show their contents; other files can be opened or downloaded. A pasted-text placeholder previews the complete text without a length limit, and right-clicking it offers **Expand to plain text**.
- **Compact rendering of sent messages**: after sending, the user bubble keeps the original order of text and attachments, but images and files are shown as inline `Image-N` / `File-N` placeholders instead of stretching text lines with thumbnails. Hovering an image shows its thumbnail and clicking opens the original; hovering a file shows its original filename, type, and size.
- **Configurable image/text detection rules**: supports filename suffixes, MIME types, wildcards, and comments; the defaults include `ico` for images and `php` for text previews.
- **Configurable text preview length**: text file previews read up to 220 KB by default; larger files show a truncation notice and keep a vertical scrollbar. The full preview of pasted text is not limited by this setting.
- **Long pasted text folding**: enabled by default, plain-text pastes of 100 characters or more are folded into a `Pasted text-N` placeholder; the original text is still sent unchanged. You can disable this or change the threshold in Settings.
- **Dark/light theme support**: preview overlays, viewers, and settings controls follow the DSH theme.

## Screenshots

### 1. Inline placeholder in the composer

![Inline image placeholder in the composer](assets/composer-inline.png)

### 2. Hover thumbnail

![Hovering an inline image placeholder shows a thumbnail](assets/hover-preview.png)

### 3. Inline placeholder in a sent message

![Inline "Image-1" placeholder in a sent message](assets/sent-placeholder.png)

### 4. Click a placeholder to view the original image

![Original image viewer](assets/original-preview.png)

### 5. Folding and expanding long pasted text

![Right-click menu "Expand to plain text" on a placeholder](assets/text-fold-menu.png)

![Expanded plain text](assets/text-fold-expanded.png)

## Installation

Install the npm package from the DeepSeek Harness plugin page:

```text
@mgzhenhong/dsh-attachment-inline
```

You can also install it from the GitHub repository:

```text
https://github.com/mgzhenhong/dsh-attachment-inline
```

The DSH Web client must satisfy `^0.4.0-rc.2` (see `engines.dsh` in `package.json`). The plugin only affects the Web composer and user-message rendering; it does not change assistant messages or other clients.

## Usage

### Pasting and dropping

- Press `Ctrl+V` / `Cmd+V` in the composer: a clipboard bitmap becomes a `Pasted image-N` inline placeholder; real image files and other files copied from Explorer keep their original filenames.
- Paste plain text with `Ctrl+V` / `Cmd+V`: if it reaches the threshold it folds into a `Pasted text-N` placeholder; otherwise it is inserted as ordinary text.
- Drag one or more images/files from Explorer into the composer: placeholders are inserted at the caret position corresponding to the drop point.
- Mixed clipboard content containing both plain text and files is handed to the built-in DSH composer and goes into its attachment rail; long-paste folding only applies to plain-text pastes.

### Placeholder interactions

| Action | Result |
| --- | --- |
| Hover with the mouse | Shows a thumbnail or a text/file information overlay without changing the composer layout |
| Click an image placeholder or its hover thumbnail | Views the original image scaled to fit |
| Click a text-like file placeholder | Attempts to read the file body (subject to the text preview length limit) |
| Click `Pasted text-N` | Shows the complete pasted text (no length limit) |
| Right-click `Pasted text-N` | **Expand to plain text** |
| Focus a placeholder and press `Enter` / `Space` | Opens the corresponding preview |
| Press `Esc` or click the backdrop | Closes the viewer |

After a message is sent, images and files keep their original order in the conversation bubble but use compact `Image-N` / `File-N` placeholders. Hovering an image shows a thumbnail and clicking opens the original; hovering a file shows its original filename, extension, and size, and clicking shows file information.

## Settings

Open DSH **Settings → Inline attachments** to adjust these options. Settings are saved by the DSH configuration system.

- **Image preview rules**
- **Text preview rules**
- **Text preview length** (KB, default 220, range 1–102400)
- **Fold long pasted text switch** (on by default)
- **Length threshold** (characters, default 100)

The rules text boxes support:

- One or more rules per line; rules may also be separated by newlines, ASCII commas, or semicolons; blank lines are ignored.
- Suffix forms: `png`, `.png`, `*.png`, `ext:png`
- MIME forms: `image/*`, `text/plain`, `mime:text/plain`
- Comments: a whole line starting with `#` or `//` is ignored, and trailing `# ...` comments are also ignored.
- If the same suffix or MIME type is configured in both image and text rules, **image preview takes priority**.
- The title shows `* User customized` when its content differs from the default; the adjacent **Restore defaults** button only restores the current text box to its default content and takes effect after **Save**.
- **Restore all defaults** at the bottom of the page clears the saved configuration and immediately restores defaults (with confirmation first).

Default rules:

```text
# Image suffixes
png, jpg, jpeg, gif, webp, bmp, svg, ico

# Image MIME types
image/*

# Text suffixes
txt, text, log
md, markdown
json, jsonl, xml, yml, yaml, toml, ini, cfg, conf, config
js, ts, tsx, jsx, css, html, htm, vue, xaml
py, java, cs, c, h, cpp, hpp, go, rs, lua, sh, ps1, bat, cmd, sql, php, inc
csproj, sln, slnx
csv, tsv

# Text MIME types
text/*
application/json
application/xml
application/x-yaml
application/x-httpd-php
application/x-javascript
application/x-php
```

If an older version saved the old default rules without the user modifying them, the plugin migrates them automatically to the new defaults and does not mark them as user-customized.

## Permissions and data handling

- The plugin processes clipboard, drag-and-drop, file reads, and previews locally in the browser and makes no outbound network requests on its own.
- When a message is sent, image and file attachments are passed with the message to the DSH session/upload flow; DSH then sends them to the selected model according to the current model configuration. Whether a file is uploaded and how it is presented is determined by DSH.
- The composer keeps references to attachments in the current draft; after closing or refreshing the page, old placeholders in the draft may become invalid and need to be deleted and pasted again.
- Sent ordinary file attachments are limited by the DSH client API: the browser cannot read their contents again, so only the placeholder, file information, and an information popover are available. Sent images can still show a hover thumbnail and open the original.

## Known limitations

- Mixed clipboard content containing both plain text and files goes through the built-in DSH attachment rail and is not split inline.
- Browser paste events do not expose Windows native clipboard formats (whether the clipboard contains a file list or a bitmap). To distinguish a copied image file from a copied bitmap, the plugin treats an image as a clipboard bitmap only when: it is a single image without `text/uri-list`, its filename is a browser-generated generic name (such as `image.png` or `blob.png`), and its `lastModified` is not old. A real disk file that happens to be named `image.png` and was modified within the last 10 seconds may still be mistaken for a clipboard bitmap.
- Messages in the pending-send queue (sent again while the agent is processing) are managed by DSH's native UI; messages containing images or files can only be deleted, not edited. This is a DSH limitation — queued messages currently only support plain-text editing — and is not a restriction added by this plugin.
- Ordinary file preview length is configurable, but pasted-text full previews are not subject to the KB limit.

## Development

The repository contains the plain JavaScript artifacts needed at runtime; no build step is required:

```text
index.js                Host-side config schema
client.js               Web client module (composer, rendering, settings page, previews)
cordis.patch.yml        DSH plugin registration patch
locale/                 UI strings (en / zh)
docs/                   Design, development/release, and plugin detail documents (DESIGN.md / DEVELOPMENT-AND-RELEASE.md / DETAIL*.md)
assets/                 Sanitized README and marketplace screenshots, plus the PNG marketplace icon icon-180.png
screenshots.json        Marketplace screenshot manifest
icon.svg                Source plugin icon (use assets/icon-180.png for the marketplace entry)
```

Local checks:

```powershell
node --check index.js
node --check client.js
npm pack --dry-run
```

## Releasing (GitHub Actions)

The repository includes [`.github/workflows/publish.yml`](.github/workflows/publish.yml). Pushing a stable version tag in the form `vX.Y.Z` runs GitHub Actions, which verifies that the tag matches `package.json` `version` exactly, runs syntax and package checks, and publishes to npm using npm Trusted Publishing (OIDC, no `NPM_TOKEN` required). Ordinary branch pushes do not publish. If the version already exists on npm, the workflow skips publishing.

Before the first automated release, open `@mgzhenhong/dsh-attachment-inline` on npmjs.com, go to **Settings → Trusted publishing**, and add a GitHub Actions publisher:

- Organization or user: `mgzhenhong`
- Repository: `dsh-attachment-inline`
- Workflow filename: `publish.yml`
- Environment name: leave blank
- Allowed actions: enable `Allow npm publish`

To publish a new version (using `1.3.6` as an example):

```powershell
npm version patch -m "Release v%s"
git push origin main
git push origin v1.3.6
```

Use `minor` or `major` instead of `patch` as appropriate. The tag (without the leading `v`) must match `package.json` `version` exactly; do not run `npm publish` manually.

## License

[MIT](LICENSE) © mgzhenhong
