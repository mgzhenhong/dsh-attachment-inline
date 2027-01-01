# Inline attachments

This plugin adds caret-positioned images, ordinary files and long pasted text to the DSH composer.

## What it does

- Paste a copied bitmap (`Ctrl+V` / `Cmd+V`) while the caret is inside a composer. The image becomes an inline chip at the caret instead of a card above the text, and is labelled “Pasted image-N” in cumulative order within the current input; deleting a chip does not roll the number back, and a successful send resets the next input to 1. Images and other files pasted as files from Explorer, or dropped from Explorer, keep their original file name. If text or chips are selected when you paste, the pasted content replaces the selection; selecting all and pasting replaces the whole draft instead of appending to it.
- Drag one or more images or ordinary files from Explorer and drop them onto a composer. The chips are inserted at the drop position.
- Images use a picture icon; ordinary files use a document icon with the file name.
- Hover an inline chip to show a fixed-size preview beside it without changing the composer layout. Images show a thumbnail; files show their name and size; pasted text shows its full contents. The preview stays open briefly while the pointer moves from the chip onto it.
- Click an image chip (or its hover thumbnail) to open the original image in a viewer. Press `Esc` or click the backdrop to close it. Click a text-like file chip or a “Pasted text-N” chip to preview its contents. Right-click a pasted-text chip and choose “Expand to plain text” to replace the chip with the complete text in the draft.
- Move keyboard focus to an inline chip and press `Enter` or `Space` to open the same preview.
- The draft placeholder is an atomic node: arrow keys move across it as one character and Backspace removes the whole reference.
- The message is sent as ordered content parts, so the user bubble keeps text and attachments in the same order. After a successful send, inline images and files in the user bubble are shown as “Image-N / File-N” placeholders numbered per message instead of stretching the text line with thumbnails; images show a hover thumbnail and open the original on click, while files show the original name, extension and size on hover and file information on click.

## Settings

The “Inline attachments” page in Settings offers these options, plus a button to restore all defaults (with confirmation; saved settings are cleared immediately). Values are stored by DSH.

- **Image preview rules** and **Text preview rules**: multi-line text boxes with one or more rules per line, or separated by newlines, half-width commas or semicolons; blank lines are ignored. When the content differs from the default, the heading shows `* User customized`; the adjacent “Restore defaults” only resets this text box to the default content (saved on Save).
  - Suffix forms: `png`, `.png`, `*.png`, `ext:png`.
  - MIME forms: `image/*`, `text/plain`, `mime:text/plain`.
  - Comment lines are supported: a whole line starting with `#` or `//` is ignored, and a trailing `# ...` starts an inline comment. Use comment lines to group rules.
  - Classification order is fixed: image rules first, then text rules, otherwise plain file. If the same suffix or MIME appears in both lists, it previews as an image. Unrecognized rule entries are reported before saving.
- **Text preview length**: maximum KB read for a text file preview, default **220**, allowed range 1–102400. When the file is longer, a vertical scrollbar is kept and a truncation notice is shown. Pasted-text full previews are not limited by this value.
- **Fold long pasted text**: on by default. When enabled, a plain-text paste of at least the configured **character threshold** (default **100**) is wrapped in one “Pasted text-N” placeholder, numbered cumulatively within the current input. Deleting a chip does not roll the number back, and a successful send resets the numbering. On send the original text is emitted in full, never truncated. Hover or click the chip to read the full, unlimited preview; right-click it to expand it into plain text; the placeholder persists in the draft and can be removed as one unit.

The default rules already include `ico` image previews and `php` text previews (including common PHP MIME types), plus common image formats, `image/*`, `text/*`, JSON, XML, YAML and source-code suffixes. Additional suffixes or MIME types can be added on the Settings page. If a profile saved the untouched v1.2.0 default rules, the plugin migrates them to the new defaults automatically instead of showing them as user-customized.

## Limits

- Clipboard payloads that contain both plain text and files are left to the built-in composer, including its attachment rail. Long-paste folding applies only to plain-text pastes.
- Images are sent inline as image parts in their original position. Ordinary files still use DSH's upload receipt flow and must finish uploading before sending.
- Text file previews in the composer are limited by the configurable KB setting; other files open or download instead. For file attachments in already-sent messages, DSH's client API no longer exposes their contents to the browser: they show a placeholder, file information and an information dialog; sent images can still be hovered for a thumbnail and clicked for the original.
- The browser paste event does not expose the native Windows clipboard formats (file drop list versus bitmap). To tell a copied image file from a copied bitmap, the plugin treats a single image without `text/uri-list` as a clipboard bitmap only when its name is a browser-generated placeholder such as `image.png` or `blob.png` and its `lastModified` is not old. A real file literally named `image.png` that was modified within the last 10 seconds can still be mistaken for a clipboard bitmap.
- Messages in the waiting-to-send queue (sent while the agent is processing) are managed by DSH's native UI. Attachment-bearing queue messages can only be deleted, not edited; this is DSH's current limitation of editing plain-text queue messages only, not a restriction added by this plugin.
- This plugin affects the Web client composer and user-message presentation. It does not change assistant messages or other clients.
