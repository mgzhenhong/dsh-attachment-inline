window.__ModuleLoader__.load({
  id: '@mgzhenhong/dsh-attachment-inline',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const Fragment = React.Fragment;

    const SOURCE = 'attachment-inline';
    const TOKEN_PREFIX = '[[inline-attachment:';
    const TOKEN_RE = /\[\[inline-attachment:([0-9a-zA-Z_-]+)\]\]/g;
    const START_MARK = '\u2064';
    const ATTACH_MARK = '\u2063';
    const PREVIEW_ID = 'dsh-attachment-inline-preview';
    const DEFAULT_TEXT_LIMIT_KB = 220;
    const DEFAULT_LONG_PASTE_ENABLED = true;
    const DEFAULT_LONG_PASTE_THRESHOLD = 100;
    const MAX_TEXT_PREVIEW_KB = 102400;
    const MAX_LONG_PASTE_THRESHOLD = 10000000;
    const DEFAULT_IMAGE_RULES = [
      '# Image File suffixes / 图片文件后缀',
      'png, jpg, jpeg, gif, webp, bmp, svg, ico',
      '',
      '# Image MIME types / 图片 MIME',
      'image/*',
    ].join('\n');
    const DEFAULT_TEXT_RULES = [
      '# Text File suffixes / 文本文件后缀',
      'txt, text, log',
      'md, markdown',
      'json, jsonl, xml, yml, yaml, toml, ini, cfg, conf, config',
      'js, ts, tsx, jsx, css, html, htm, vue, xaml',
      'py, java, cs, c, h, cpp, hpp, go, rs, lua, sh, ps1, bat, cmd, sql, php, inc',
      'csproj, sln, slnx',
      'csv, tsv',
      '',
      '# Text MIME types / 文本 MIME',
      'text/*',
      'application/json',
      'application/xml',
      'application/x-yaml',
      'application/x-httpd-php',
      'application/x-javascript',
      'application/x-php',
    ].join('\n');
    // v1.2.0 shipped with a different default rule layout. Profiles that saved
    // those untouched defaults should move onto the new defaults instead of
    // being shown as user-customized rules forever.
    const LEGACY_DEFAULT_IMAGE_RULES = {
      suffixes: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg', 'ico'],
      mimes: ['image/*'],
    };
    const LEGACY_DEFAULT_TEXT_RULES = {
      suffixes: ['txt', 'md', 'markdown', 'json', 'jsonl', 'js', 'ts', 'tsx', 'jsx', 'css', 'html', 'htm', 'xml', 'yaml', 'yml', 'toml', 'ini', 'cfg', 'conf', 'log', 'csv', 'tsv', 'py', 'java', 'c', 'h', 'cpp', 'hpp', 'go', 'rs', 'sh', 'ps1', 'bat', 'sql', 'php'],
      mimes: ['text/*', 'application/json', 'application/xml', 'application/x-yaml', 'application/x-httpd-php', 'application/x-php', 'text/x-php'],
    };

    const inlineInfo = new Map();
    const sentInfo = new Map();
    let sentInstanceSeq = 0;
    let sentInfoChangedHook = null;
    let sentInfoRemovedHook = null;
    let sentOpenPreviewHook = null;
    const tracked = new Map();
    const watched = new Map();
    const orphanTimers = new Map();
    const HOOK_LABEL = 'dsh-attachment-inline';

    const USER_STACK_STYLE = {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '8px',
      maxWidth: 'min(var(--dsh-chat-bubble-max-width, calc(748px * 0.702)), 82%)',
    };
    const ATTACHMENT_ROW_STYLE = {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: '8px',
    };
    const BUBBLE_STYLE = {
      maxWidth: '100%',
      background: 'var(--dsw-specific-bubble, rgba(255,255,255,0.08))',
      borderRadius: 'var(--dsw-radius-xl, 18px)',
      padding: '10px 16px',
      fontSize: 'var(--dsh-content-font-size, 14px)',
      lineHeight: 'calc(22px + var(--dsh-content-font-delta, 0px))',
      color: 'var(--dsw-alias-label-primary, inherit)',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
    };
    const IMAGE_WRAP_STYLE = {
      display: 'inline-flex',
      verticalAlign: 'middle',
      margin: '0 2px',
      lineHeight: 0,
      maxWidth: '100%',
    };
    const SENT_CHIP_STYLE = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      verticalAlign: 'middle',
      margin: '0 3px',
      padding: '0 6px',
      height: '22px',
      maxWidth: '220px',
      borderRadius: '6px',
      background: 'var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.16))',
      color: 'var(--dsw-alias-label-secondary, inherit)',
      fontSize: '12px',
      lineHeight: '22px',
      whiteSpace: 'nowrap',
      cursor: 'pointer',
      userSelect: 'none',
    };
    const RAIL_FILE_CARD_STYLE = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      width: '240px',
      maxWidth: '100%',
      minHeight: '64px',
      padding: '8px 12px',
      border: '0.5px solid var(--dsw-alias-border-l2, rgba(255,255,255,0.16))',
      borderRadius: 'var(--dsw-radius-lg, 12px)',
      background: 'var(--dsw-specific-input-major, rgba(255,255,255,0.06))',
      boxSizing: 'border-box',
      textAlign: 'left',
      lineHeight: '1.3',
      verticalAlign: 'middle',
    };
    const INLINE_FILE_CARD_STYLE = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      verticalAlign: 'middle',
      margin: '0 3px',
      padding: '4px 8px',
      maxWidth: '240px',
      border: '0.5px solid var(--dsw-alias-border-l2, rgba(255,255,255,0.16))',
      borderRadius: '8px',
      background: 'var(--dsw-specific-input-major, rgba(255,255,255,0.06))',
      whiteSpace: 'normal',
      textAlign: 'left',
      lineHeight: '1.25',
    };
    const SETTINGS_PAGE_STYLE = {
      display: 'flex',
      flexDirection: 'column',
      gap: '18px',
      maxWidth: '780px',
      padding: '4px 2px 24px',
      boxSizing: 'border-box',
      color: 'var(--dsw-alias-label-primary, inherit)',
      fontSize: '13px',
      lineHeight: '20px',
    };
    const SETTINGS_FIELD_STYLE = {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      minWidth: 0,
    };
    const SETTINGS_TEXTAREA_STYLE = {
      width: '100%',
      minHeight: '168px',
      resize: 'vertical',
      boxSizing: 'border-box',
      padding: '9px 11px',
      borderRadius: '8px',
      border: '1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.16))',
      background: 'var(--dsw-specific-input-major, rgba(255,255,255,.06))',
      color: 'var(--dsw-alias-label-primary, inherit)',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      fontSize: '12px',
      lineHeight: '18px',
      outline: 'none',
    };
    const SETTINGS_INPUT_STYLE = {
      width: '140px',
      boxSizing: 'border-box',
      padding: '7px 9px',
      borderRadius: '8px',
      border: '1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.16))',
      background: 'var(--dsw-specific-input-major, rgba(255,255,255,.06))',
      color: 'var(--dsw-alias-label-primary, inherit)',
      fontSize: '13px',
      outline: 'none',
    };
    const SETTINGS_LABEL_STYLE = {
      fontSize: '13px',
      fontWeight: 600,
      color: 'var(--dsw-alias-label-primary, inherit)',
    };
    const SETTINGS_HELP_STYLE = {
      margin: 0,
      fontSize: '12px',
      lineHeight: '18px',
      color: 'var(--dsw-alias-label-tertiary, #9ca3af)',
    };

    function settingsFromValue(value) {
      const source = value && typeof value === 'object' ? value : {};
      const limit = Number(source.textPreviewLimitKb);
      const threshold = Number(source.longPasteThreshold);
      const imageRules = Array.isArray(source.imagePreviewRules) ? source.imagePreviewRules.join('\n') : source.imagePreviewRules;
      const textRules = Array.isArray(source.textPreviewRules) ? source.textPreviewRules.join('\n') : source.textPreviewRules;
      // Treat any rule list whose effective rules equal the current defaults
      // (or the untouched v1.2.0 defaults) as the canonical default text. This
      // also removes obsolete default comments from previously saved values.
      const currentImageDefaults = parsePreviewRules(DEFAULT_IMAGE_RULES);
      const currentTextDefaults = parsePreviewRules(DEFAULT_TEXT_RULES);
      const currentImageRules = typeof imageRules === 'string' && sameRuleSet(imageRules, currentImageDefaults)
        ? DEFAULT_IMAGE_RULES : imageRules;
      const currentTextRules = typeof textRules === 'string' && sameRuleSet(textRules, currentTextDefaults)
        ? DEFAULT_TEXT_RULES : textRules;
      const migratedImageRules = typeof currentImageRules === 'string' && sameRuleSet(currentImageRules, LEGACY_DEFAULT_IMAGE_RULES)
        ? DEFAULT_IMAGE_RULES : currentImageRules;
      const migratedTextRules = typeof currentTextRules === 'string' && sameRuleSet(currentTextRules, LEGACY_DEFAULT_TEXT_RULES)
        ? DEFAULT_TEXT_RULES : currentTextRules;
      return {
        imagePreviewRules: typeof migratedImageRules === 'string' ? migratedImageRules : DEFAULT_IMAGE_RULES,
        textPreviewRules: typeof migratedTextRules === 'string' ? migratedTextRules : DEFAULT_TEXT_RULES,
        textPreviewLimitKb: Number.isFinite(limit) && limit >= 1 ? Math.min(MAX_TEXT_PREVIEW_KB, Math.round(limit)) : DEFAULT_TEXT_LIMIT_KB,
        longPasteEnabled: typeof source.longPasteEnabled === 'boolean' ? source.longPasteEnabled : DEFAULT_LONG_PASTE_ENABLED,
        longPasteThreshold: Number.isFinite(threshold) && threshold >= 1 ? Math.min(MAX_LONG_PASTE_THRESHOLD, Math.round(threshold)) : DEFAULT_LONG_PASTE_THRESHOLD,
      };
    }

    function sameRuleSet(text, legacy) {
      const parsed = parsePreviewRules(text);
      if (parsed.suffixes.length !== legacy.suffixes.length || parsed.mimes.length !== legacy.mimes.length) return false;
      const suffixes = parsed.suffixes.slice().sort().join('|');
      const mimes = parsed.mimes.slice().sort().join('|');
      return suffixes === legacy.suffixes.slice().sort().join('|')
        && mimes === legacy.mimes.slice().sort().join('|');
    }

    function draftFromSettings(value) {
      const settings = settingsFromValue(value);
      return {
        imagePreviewRules: settings.imagePreviewRules,
        textPreviewRules: settings.textPreviewRules,
        textPreviewLimitKb: String(settings.textPreviewLimitKb),
        longPasteEnabled: settings.longPasteEnabled,
        longPasteThreshold: String(settings.longPasteThreshold),
      };
    }

    function parsePreviewRules(text) {
      const suffixes = new Set();
      const mimes = new Set();
      const lines = String(text || '').split(/\r?\n/);
      for (const raw of lines) {
        const line = raw.trim();
        if (line === '' || line.startsWith('#') || line.startsWith('//')) continue;
        const content = line.split('#')[0].trim();
        if (content === '') continue;
        for (const rawToken of content.split(/[\s,;]+/)) {
          const token = rawToken.trim().toLowerCase();
          if (token === '') continue;
          if (token.startsWith('mime:')) {
            const value = token.slice(5).trim();
            if (value.includes('/')) mimes.add(value);
            continue;
          }
          if (token.startsWith('ext:')) {
            const suffix = token.slice(4).replace(/^\*?\.+/, '').replace(/^\.+/, '');
            if (suffix !== '') suffixes.add(suffix);
            continue;
          }
          if (token.includes('/')) {
            mimes.add(token);
            continue;
          }
          const suffix = token.replace(/^\*\./, '').replace(/^\.+/, '');
          if (suffix !== '') suffixes.add(suffix);
        }
      }
      return { suffixes: Array.from(suffixes), mimes: Array.from(mimes) };
    }

    function compilePreviewRules(settings) {
      const image = parsePreviewRules(settings.imagePreviewRules);
      const text = parsePreviewRules(settings.textPreviewRules);
      const overlapSuffixes = image.suffixes.filter((suffix) => text.suffixes.indexOf(suffix) >= 0);
      const overlapMimes = image.mimes.filter((mime) => text.mimes.indexOf(mime) >= 0);
      return { image, text, overlapSuffixes, overlapMimes };
    }

    function matchesPreviewRules(file, name, rules) {
      const type = String((file && file.type) || '').toLowerCase().split(';')[0].trim();
      if (type !== '') {
        for (const mime of rules.mimes) {
          if (mime.endsWith('/*')) {
            if (type.startsWith(mime.slice(0, -1))) return true;
          } else if (type === mime) {
            return true;
          }
        }
      }
      const lower = String(name || '').toLowerCase();
      if (lower !== '') {
        for (const suffix of rules.suffixes) {
          if (lower.endsWith('.' + suffix)) return true;
        }
      }
      return false;
    }

    function previewKindFor(file, name, compiled) {
      if (matchesPreviewRules(file, name, compiled.image)) return 'image';
      if (matchesPreviewRules(file, name, compiled.text)) return 'text';
      return 'file';
    }

    function tokenFor(id) {
      return TOKEN_PREFIX + String(id) + ']]';
    }

    function fileExtension(name) {
      const base = String(name || '');
      const dot = base.lastIndexOf('.');
      return dot > 0 && dot < base.length - 1 ? base.slice(dot + 1) : '';
    }

    function formatBytes(bytes) {
      if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) return '';
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(bytes < 10240 ? 1 : 0) + ' KB';
      if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
      return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
    }

    function isZh() {
      try {
        const lang = (document.documentElement.getAttribute('lang') || navigator.language || '').toLowerCase();
        return lang.indexOf('zh') === 0 || lang.indexOf('zh-') >= 0;
      } catch {
        return true;
      }
    }

    function msg(zh, en) {
      return isZh() ? zh : en;
    }

    function createFileGlyphDom(size) {
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('width', String(size));
      svg.setAttribute('height', String(size));
      svg.setAttribute('aria-hidden', 'true');
      svg.style.cssText = 'display:block;flex:none;color:var(--dsw-alias-label-secondary,#a1a1aa);';
      const add = (tag, attrs) => {
        const node = document.createElementNS(NS, tag);
        for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
        svg.appendChild(node);
      };
      add('path', { d: 'M6.5 2.75h7.2L18.5 7.5v12.25a1.5 1.5 0 0 1-1.5 1.5H6.5a1.5 1.5 0 0 1-1.5-1.5V4.25a1.5 1.5 0 0 1 1.5-1.5Z', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round' });
      add('path', { d: 'M13.5 2.8V7.8h5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round' });
      add('path', { d: 'M8.2 12.2h7.6M8.2 15.1h7.6M8.2 18h4.8', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' });
      return svg;
    }

    function FileGlyph({ size = 24 }) {
      return h('svg', {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        'aria-hidden': true,
        style: { display: 'block', flex: 'none', color: 'var(--dsw-alias-label-secondary, #a1a1aa)' },
      },
      h('path', {
        d: 'M6.5 2.75h7.2L18.5 7.5v12.25a1.5 1.5 0 0 1-1.5 1.5H6.5a1.5 1.5 0 0 1-1.5-1.5V4.25a1.5 1.5 0 0 1 1.5-1.5Z',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.5,
        strokeLinejoin: 'round',
      }),
      h('path', { d: 'M13.5 2.8V7.8h5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round' }),
      h('path', { d: 'M8.2 12.2h7.6M8.2 15.1h7.6M8.2 18h4.8', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }));
    }

    function FileCard({ file, inline = false }) {
      const name = (file && file.name) || 'file';
      const bytes = file && typeof file.bytes === 'number' ? file.bytes : (file && typeof file.size === 'number' ? file.size : undefined);
      const meta = [fileExtension(name).toUpperCase().slice(0, 8), formatBytes(bytes)].filter(Boolean).join(' ');
      const nameStyle = {
        display: 'block',
        fontSize: inline ? '13px' : '14px',
        fontWeight: 500,
        lineHeight: inline ? '18px' : '22px',
        color: 'var(--dsw-alias-label-primary, inherit)',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        maxWidth: inline ? '150px' : '172px',
      };
      const metaStyle = {
        display: 'block',
        fontSize: inline ? '11px' : '12px',
        lineHeight: inline ? '15px' : '15px',
        color: 'var(--dsw-alias-label-tertiary, #9ca3af)',
        whiteSpace: 'nowrap',
      };
      return h('span', {
        style: inline ? INLINE_FILE_CARD_STYLE : RAIL_FILE_CARD_STYLE,
        title: name,
        'data-attachment-file': '',
      },
      h(FileGlyph, { size: inline ? 20 : 28 }),
      h('span', { style: { display: 'flex', flexDirection: 'column', minWidth: 0 } },
        h('span', { style: nameStyle }, name),
        meta ? h('span', { style: metaStyle }, meta) : null));
    }

    function safeT(t, key, fallback, params) {
      if (typeof t !== 'function') return fallback;
      try {
        const value = t(key, params);
        return typeof value === 'string' && value !== '' ? value : fallback;
      } catch {
        return fallback;
      }
    }

    function InlineUserContent(props) {
      const { content, Original, loadImage, facts, interactive, ellipsis, renderSlot, renderFactorySlot, t } = props;
      if (!content || typeof content.text !== 'string') return h(Original, props);
      const text = content.text;
      const start = text.indexOf(START_MARK);
      if (start !== 0) return h(Original, props);
      const rest = text.slice(start + 1);
      const segments = rest.split(ATTACH_MARK);
      const attachments = Array.isArray(content.attachments) ? content.attachments : [];
      const inlineCount = segments.length - 1;
      if (inlineCount < 1 || inlineCount > attachments.length || typeof renderSlot !== 'function' || typeof renderFactorySlot !== 'function') {
        return h(Original, props);
      }
      const railCount = attachments.length - inlineCount;
      const railAttachments = attachments.slice(0, railCount);
      const inlineAttachments = attachments.slice(railCount);
      const compactImages = attachments.length > 1;

      const renderImage = (image, compact, key) => {
        const slotNode = renderSlot('conversation.chat.user.images', {
          images: [image],
          loadImage,
          align: 'end',
          compact,
        });
        return h(Fragment, { key }, slotNode);
      };

      const renderRail = (attachment, index) => {
        if (attachment && attachment.type === 'image') {
          return renderImage(attachment.image, railAttachments.length > 1, 'rail:' + index);
        }
        return h(FileCard, { key: 'rail-file:' + index, file: attachment && attachment.file });
      };

      const renderInline = (attachment, index) => {
        return h(SentInlineAttachment, {
          key: 'inline:' + index,
          attachment,
          sequence: index + 1,
          loadImage,
        });
      };

      const bubbleChildren = [];
      for (let index = 0; index < segments.length; index += 1) {
        const segment = segments[index];
        if (segment !== '') {
          bubbleChildren.push(h('span', { key: 'text:' + index, style: { display: 'inline' } },
            renderFactorySlot('conversation.user.text', { text: segment, facts, interactive, ellipsis })));
        }
        if (index < inlineCount) bubbleChildren.push(renderInline(inlineAttachments[index], index));
      }
      const extraBlocks = Array.isArray(content.extraBlocks) ? content.extraBlocks : [];
      extraBlocks.forEach((block, index) => {
        let payload = '';
        try { payload = JSON.stringify(block, null, 2); } catch { payload = String(block); }
        bubbleChildren.push(h('details', { key: 'extra:' + index, style: { marginTop: '8px', whiteSpace: 'normal' } },
          h('summary', { style: { cursor: 'pointer', fontSize: '12px', opacity: 0.8 } },
            safeT(t, 'message.extraBlock', 'Extra content')),
          h('pre', { style: { fontSize: '12px', margin: '6px 0 0', whiteSpace: 'pre-wrap', wordBreak: 'break-word' } }, payload)));
      });

      const referenceLabels = Array.isArray(content.referenceLabels) ? content.referenceLabels : [];
      return h('div', { style: USER_STACK_STYLE },
        railAttachments.length > 0
          ? h('div', { style: ATTACHMENT_ROW_STYLE, 'data-message-attachments': '' },
            railAttachments.map((attachment, index) => renderRail(attachment, index)))
          : null,
        h('div', { style: BUBBLE_STYLE, 'data-message-bubble': '' }, bubbleChildren),
        referenceLabels.length > 0
          ? h('div', {
            style: {
              fontSize: '12px',
              lineHeight: '16px',
              color: 'var(--dsw-alias-label-tertiary, #9ca3af)',
              textAlign: 'right',
            },
          }, safeT(t, 'message.referenceSummary', 'References: ' + referenceLabels.join(', '), {
            labels: referenceLabels.join(safeT(t, 'message.referenceSeparator', ', ')),
          }))
          : null);
    }

    function SentInlineAttachment({ attachment, sequence, loadImage }) {
      const isImage = !!(attachment && attachment.type === 'image' && attachment.image);
      const image = isImage ? attachment.image : undefined;
      const imageRef = image && image.attachment ? image.attachment : undefined;
      const imagePreview = image && image.preview ? image.preview : undefined;
      const file = !isImage && attachment ? attachment.file : undefined;
      const label = msg('图片', 'Image') + '-' + sequence;
      const fileLabel = msg('文件', 'File') + '-' + sequence;
      const keyRef = React.useRef(null);
      if (keyRef.current === null) {
        sentInstanceSeq += 1;
        keyRef.current = 'sent:' + sentInstanceSeq;
      }
      const key = keyRef.current;

      React.useEffect(() => {
        let cancelled = false;
        const name = isImage ? label : fileLabel;
        const info = {
          id: key,
          name,
          rawName: (imageRef && imageRef.name) || (imagePreview && imagePreview.name) || (file && file.name) || '',
          bytes: imageRef && typeof imageRef.bytes === 'number' ? imageRef.bytes : (file && typeof file.bytes === 'number' ? file.bytes : undefined),
          isImage,
          previewKind: isImage ? 'image' : 'file',
          pasted: false,
          text: '',
          file: undefined,
          url: imagePreview && imagePreview.url ? imagePreview.url : undefined,
          ownedUrl: undefined,
          sent: true,
          failed: false,
        };
        sentInfo.set(key, info);
        if (isImage && imageRef && typeof loadImage === 'function') {
          Promise.resolve()
            .then(() => loadImage(imageRef))
            .then((url) => {
              if (cancelled || typeof url !== 'string' || url === '') return;
              info.url = url;
              if (typeof sentInfoChangedHook === 'function') sentInfoChangedHook(key);
            })
            .catch(() => {
              if (cancelled) return;
              info.failed = true;
              if (typeof sentInfoChangedHook === 'function') sentInfoChangedHook(key);
            });
        }
        return () => {
          cancelled = true;
          sentInfo.delete(key);
          if (typeof sentInfoRemovedHook === 'function') sentInfoRemovedHook(key);
        };
      }, [key, isImage, imageRef && imageRef.attachmentId, imagePreview && imagePreview.url, file && file.attachmentId, loadImage, label, fileLabel]);

      const onClick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (typeof sentOpenPreviewHook === 'function') sentOpenPreviewHook(key);
      };
      return h('span', {
        'data-sent-inline-attachment': key,
        'data-attachment-inline': key,
        'data-attachment-inline-id': key,
        role: 'button',
        tabIndex: 0,
        title: msg('预览附件', 'Preview attachment') + ' ' + (isImage ? label : fileLabel),
        onClick,
        style: SENT_CHIP_STYLE,
      },
      h(AttachmentGlyph, { reference: key, size: 14, decorative: true, kind: isImage ? 'image' : 'file' }),
      h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, isImage ? label : fileLabel));
    }

    function AttachmentGlyph({ reference, size, className, decorative = false, kind: kindOverride }) {
      const info = inlineInfo.get(String(reference)) || sentInfo.get(String(reference));
      const kind = kindOverride || (info ? info.previewKind : 'image');
      const isImage = kind === 'image';
      const label = msg('预览附件', 'Preview attachment') + (info && info.name ? ' ' + info.name : '');
      return h('svg', {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        className,
        ...(decorative ? {
          'aria-hidden': true,
          focusable: 'false',
        } : {
          'data-attachment-inline-id': String(reference),
          'data-attachment-inline-kind': kind,
          'aria-label': label,
          'aria-haspopup': 'dialog',
          role: 'button',
          tabIndex: 0,
          focusable: 'true',
        }),
        style: { display: 'block', flex: 'none', pointerEvents: 'none', borderRadius: '4px', outlineOffset: '2px' },
      },
      isImage
        ? [
          h('rect', { key: 'frame', x: 3, y: 4.5, width: 18, height: 15, rx: 3, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 }),
          h('circle', { key: 'sun', cx: 8.6, cy: 9.2, r: 1.55, fill: 'currentColor' }),
          h('path', { key: 'mount', d: 'M5.2 17l4.4-4.4 3 3 2.1-2.1 4.1 4.1', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        ]
        : [
          h('path', { key: 'doc', d: 'M6.5 3.2h7L18 7.7V20a1 1 0 0 1-1 1H6.5a1 1 0 0 1-1-1V4.2a1 1 0 0 1 1-1Z', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinejoin: 'round' }),
          h('path', { key: 'fold', d: 'M13.3 3.3v4.5h4.5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinejoin: 'round' }),
          h('path', { key: 'lines', d: 'M8.2 12.2h7.2M8.2 15.2h7.2M8.2 18.2h4.5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }),
        ]);
    }

    function ConfigIcon({ size = 18, className }) {
      return h('svg', {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        className,
        'aria-hidden': 'true',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        style: { display: 'block', flex: 'none' },
      }, [
        h('path', { key: 'paper', d: 'M7.2 12.8l6.4-6.4a3 3 0 1 1 4.2 4.2l-7.8 7.8a4.5 4.5 0 0 1-6.4-6.4l7.5-7.5' }),
        h('path', { key: 'plus', d: 'M5 19.2h4.2M7.1 17.1v4.2' }),
      ]);
    }

    return {
      inject: ['slots', 'conversation', 'sessions', 'inputTriggers'],
      apply(ctx) {
        if (typeof document === 'undefined') return;
        const slots = ctx.get('slots');
        const conversation = ctx.get('conversation');
        const sessions = ctx.get('sessions');
        const inputTriggers = ctx.get('inputTriggers');
        if (!slots || !conversation || !inputTriggers) return;

        let hover = null;
        let preview = null;
        let inlineMenu = null;
        let hoverSeq = 0;
        let hoverHideTimer = null;
        let settings = settingsFromValue(undefined);
        let compiledRules = compilePreviewRules(settings);
        let activeForm = null;
        let activeNamespace = null;
        let formStatus = 'unavailable';
        let formWritable = false;
        let formUnsubscribe = null;
        const configListeners = new Set();
        const imageCounters = new Map();
        const textCounters = new Map();
        function getService(name) {
          try { return ctx.get(name); } catch { return undefined; }
        }

        function notifyConfig() {
          for (const listener of Array.from(configListeners)) {
            try { listener(); } catch {}
          }
        }

        function applyConfigSnapshot(snapshot) {
          if (!snapshot) return;
          const status = snapshot.status;
          formStatus = status === 'ready' ? 'ready' : status === 'unavailable' ? 'unavailable' : 'loading';
          formWritable = snapshot.writable === true;
          if (status === 'ready') {
            settings = settingsFromValue(snapshot.value);
            compiledRules = compilePreviewRules(settings);
          }
          notifyConfig();
        }

        function bindConfigForm() {
          const forms = getService('configForms');
          if (!forms || typeof forms.get !== 'function') return false;
          try {
            // ConfigForms.get() is keyed by the namespace in the Host settings
            // view. Wait for the describe snapshot before choosing a namespace;
            // binding to a not-yet-loaded id would leave the form unavailable.
            let namespaces = [];
            let candidates = [];
            try {
              const describe = forms.describe && forms.describe();
              const snapshot = describe && describe.getSnapshot && describe.getSnapshot();
              namespaces = snapshot && snapshot.view && Array.isArray(snapshot.view.namespaces)
                ? snapshot.view.namespaces.map((item) => item && item.ns).filter(Boolean)
                : [];
              candidates = namespaces.filter((ns) => ns === 'dsh-attachment-inline'
                || ns.endsWith(':dsh-attachment-inline')
                || ns.endsWith('/dsh-attachment-inline'));
            } catch {}
            if (candidates.length === 0) return false;
            const namespace = candidates[0];
            if (activeForm && activeNamespace === namespace) return true;
            if (activeForm) {
              try { if (typeof formUnsubscribe === 'function') formUnsubscribe(); } catch {}
              formUnsubscribe = null;
              activeForm = null;
              activeNamespace = null;
            }
            const form = forms.get(namespace);
            if (!form) return false;
            activeForm = form;
            activeNamespace = namespace;
            applyConfigSnapshot(form.getSnapshot());
            if (typeof form.subscribe === 'function') {
              formUnsubscribe = form.subscribe(() => {
                try { applyConfigSnapshot(form.getSnapshot()); } catch {}
              });
            }
            return true;
          } catch (error) {
            console.warn('[dsh-attachment-inline] cannot bind config form', error);
            activeForm = null;
            activeNamespace = null;
            return false;
          }
        }

        function disconnectConfigForm() {
          try { if (typeof formUnsubscribe === 'function') formUnsubscribe(); } catch {}
          formUnsubscribe = null;
          activeForm = null;
          activeNamespace = null;
          formStatus = 'unavailable';
          formWritable = false;
        }

        function textByteLength(value) {
          try { return new Blob([String(value || '')]).size; } catch { return String(value || '').length * 2; }
        }

        function makePreviewUrl(file) {
          if (!file) return undefined;
          try {
            if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') return URL.createObjectURL(file);
          } catch {}
          return undefined;
        }

        function revokeOwned(info) {
          if (info && info.ownedUrl) {
            try { URL.revokeObjectURL(info.ownedUrl); } catch {}
            info.ownedUrl = undefined;
          }
        }

        function infoFromDraft(id, desc, labelOverride) {
          const file = desc && desc.file ? desc.file : {};
          const previewKind = previewKindFor(file, file.name, compiledRules);
          const isImage = previewKind === 'image';
          let url = desc && typeof desc.previewUrl === 'string' ? desc.previewUrl : undefined;
          let ownedUrl;
          if (isImage && !url && desc && desc.file) {
            url = makePreviewUrl(desc.file);
            ownedUrl = url;
          }
          return {
            id: String(id),
            name: labelOverride || file.name || (isImage ? 'image' : 'file'),
            rawName: file.name || '',
            bytes: typeof file.size === 'number' ? file.size : undefined,
            isImage,
            previewKind,
            pasted: false,
            file: desc && desc.file ? desc.file : undefined,
            url,
            ownedUrl,
          };
        }

        function rememberDraft(id, desc, sessionId, labelOverride) {
          const key = String(id);
          const previous = inlineInfo.get(key);
          if (previous && previous.ownedUrl) revokeOwned(previous);
          const info = infoFromDraft(key, desc, labelOverride);
          inlineInfo.set(info.id, info);
          if (sessionId) tracked.set(info.id, { sessionId, pasted: false });
          return info;
        }

        function infoFromOccurrence(occurrence, sessionId) {
          const id = String(occurrence.ref);
          const label = typeof occurrence.label === 'string' && occurrence.label !== '' ? occurrence.label : undefined;
          if (id.startsWith('pasted-')) {
            const text = typeof occurrence.clipboardText === 'string' ? occurrence.clipboardText : '';
            const info = {
              id,
              name: label || msg('粘贴文本', 'Pasted text'),
              rawName: '',
              bytes: textByteLength(text),
              isImage: false,
              previewKind: 'text',
              pasted: true,
              text,
              file: undefined,
              url: undefined,
              ownedUrl: undefined,
            };
            inlineInfo.set(id, info);
            tracked.set(id, { sessionId, pasted: true });
            return info;
          }
          try {
            const list = conversation.resolveDraftAttachments([id]);
            const desc = Array.isArray(list) ? list[0] : undefined;
            if (desc) {
              const info = rememberDraft(id, desc, sessionId, label);
              if (label) info.name = label;
              return info;
            }
          } catch {}
          if (label) {
            const existing = inlineInfo.get(id);
            if (existing) existing.name = label;
          }
          return undefined;
        }

        function occurrenceInfo(id) {
          const key = String(id);
          for (const entry of watched.values()) {
            try {
              const snapshot = entry.shell.state.getSnapshot();
              const occurrences = Array.isArray(snapshot && snapshot.occurrences) ? snapshot.occurrences : [];
              for (const occurrence of occurrences) {
                if (!occurrence || occurrence.source !== SOURCE || String(occurrence.ref) !== key) continue;
                const info = infoFromOccurrence(occurrence, entry.sessionId);
                if (info) return info;
              }
            } catch {}
          }
          return undefined;
        }

        function ensureInfo(id) {
          const key = String(id);
          const existing = inlineInfo.get(key);
          if (existing) return existing;
          const fromSent = sentInfo.get(key);
          if (fromSent) return fromSent;
          const fromOccurrence = occurrenceInfo(key);
          if (fromOccurrence) return fromOccurrence;
          try {
            const list = conversation.resolveDraftAttachments([key]);
            const desc = Array.isArray(list) ? list[0] : undefined;
            if (desc) return rememberDraft(key, desc);
          } catch (error) {
            console.warn('[dsh-attachment-inline] cannot resolve draft attachment', key, error);
          }
          return undefined;
        }

        function forgetInline(id) {
          const key = String(id);
          const existing = inlineInfo.get(key);
          revokeOwned(existing);
          inlineInfo.delete(key);
          tracked.delete(key);
          if (hover && hover.id === key) hideHover();
          if (preview && preview.id === key) closePreview();
        }

        function hideHover() {
          cancelHoverHide();
          hoverSeq += 1;
          if (hover && hover.el && hover.el.parentNode) hover.el.parentNode.removeChild(hover.el);
          hover = null;
        }

        function cancelHoverHide() {
          if (hoverHideTimer) {
            clearTimeout(hoverHideTimer);
            hoverHideTimer = null;
          }
        }

        function scheduleHoverHide() {
          cancelHoverHide();
          hoverHideTimer = setTimeout(() => {
            hoverHideTimer = null;
            hideHover();
          }, 240);
        }

        function positionHover() {
          if (!hover) return;
          const rect = hover.chip.getBoundingClientRect();
          const width = 220;
          const height = 150;
          const gap = 8;
          const left = Math.max(gap, Math.min(rect.left, window.innerWidth - width - gap));
          let top = rect.bottom + gap;
          if (top + height > window.innerHeight - gap) top = Math.max(gap, rect.top - height - gap);
          hover.el.style.left = Math.round(left) + 'px';
          hover.el.style.top = Math.round(top) + 'px';
        }

        function createFileHoverContent(card, info) {
          const wrap = document.createElement('div');
          wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;width:100%;height:100%;padding:14px;box-sizing:border-box;text-align:center;';
          const glyph = createFileGlyphDom(34);
          const name = document.createElement('div');
          name.style.cssText = 'font-size:13px;font-weight:600;line-height:18px;color:var(--dsw-alias-label-primary,#f4f4f5);max-width:100%;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-all;';
          name.textContent = info.rawName || info.name || msg('文件', 'File');
          const meta = document.createElement('div');
          meta.style.cssText = 'font-size:11px;line-height:15px;color:var(--dsw-alias-label-tertiary,#9ca3af);';
          meta.textContent = [fileExtension(info.rawName || info.name).toUpperCase().slice(0, 8), formatBytes(info.bytes)].filter(Boolean).join(' ') || msg('文件', 'File');
          wrap.append(glyph, name, meta);
          card.appendChild(wrap);
        }

        function createPastedHoverContent(card, info) {
          const text = document.createElement('div');
          text.setAttribute('data-inline-pasted-hover', '');
          text.style.cssText = 'width:100%;height:100%;box-sizing:border-box;padding:9px 10px;overflow:auto;white-space:pre-wrap;word-break:break-word;text-align:left;font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary,#f4f4f5);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;';
          text.textContent = info.text || msg('（空文本）', '(empty text)');
          card.appendChild(text);
        }

        function showHoverForChip(chip) {
          if (!(chip instanceof Element)) return;
          const id = chip.getAttribute('data-attachment-inline');
          const icon = chip.querySelector('[data-attachment-inline-id]');
          const key = String(id || (icon && icon.getAttribute('data-attachment-inline-id')) || '');
          if (!key) { hideHover(); return; }
          if (hover && hover.chip === chip && hover.id === key) { positionHover(); return; }
          const info = ensureInfo(key);
          if (!info) { hideHover(); return; }
          hideHover();
          cancelHoverHide();
          const seq = hoverSeq;
          const card = document.createElement('div');
          card.setAttribute('data-inline-hover-card', '');
          card.setAttribute('data-attachment-inline', key);
          card.style.cssText = 'position:fixed;z-index:2147483000;width:220px;height:150px;box-sizing:border-box;border-radius:10px;padding:4px;background:var(--dsw-alias-bg-layer-2,#24262b);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.16));box-shadow:0 10px 30px rgba(0,0,0,.38);overflow:hidden;cursor:pointer;pointer-events:auto;';
          if (info.previewKind === 'image' && info.url) {
            const img = document.createElement('img');
            img.src = info.url;
            img.alt = info.name || 'image';
            img.title = info.name || '';
            img.draggable = false;
            img.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain;border-radius:7px;background:rgba(0,0,0,.16);';
            img.addEventListener('error', () => {
              card.textContent = msg('图片预览加载失败', 'Image preview failed to load');
              card.style.cssText += ';display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;text-align:center;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary,#9ca3af);';
            });
            card.appendChild(img);
          } else if (info.pasted) {
            createPastedHoverContent(card, info);
          } else {
            createFileHoverContent(card, info);
          }
          card.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            hideHover();
            openPreview(key);
          });
          card.addEventListener('mouseenter', cancelHoverHide);
          card.addEventListener('mouseleave', scheduleHoverHide);
          document.body.appendChild(card);
          hover = { id: key, chip, el: card };
          positionHover();
          if (seq !== hoverSeq) return;
        }

        function closePreview() {
          if (!preview) return;
          const current = preview;
          preview = null;
          document.removeEventListener('keydown', current.onKey, true);
          if (typeof current.cleanup === 'function') {
            try { current.cleanup(); } catch {}
          }
          if (current.overlay.parentNode) current.overlay.parentNode.removeChild(current.overlay);
          if (current.previousFocus && typeof current.previousFocus.focus === 'function') {
            try { current.previousFocus.focus(); } catch {}
          }
        }

        function openPreview(id) {
          const key = String(id);
          const info = ensureInfo(key);
          if (!info) return;
          hideHover();
          closePreview();
          const previousFocus = document.activeElement;
          const cleanupUrls = [];
          const overlay = document.createElement('div');
          overlay.id = PREVIEW_ID;
          overlay.setAttribute('role', 'dialog');
          overlay.setAttribute('aria-modal', 'true');
          overlay.setAttribute('aria-label', info.name || msg('附件预览', 'Attachment preview'));
          overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:rgba(0,0,0,.74);';

          const textLimitBytes = Math.max(1, Math.round(Number(settings.textPreviewLimitKb) || DEFAULT_TEXT_LIMIT_KB)) * 1024;
          const textLimitKb = Math.max(1, Math.round(textLimitBytes / 1024));
          const textTruncated = info.previewKind === 'text' && info.file && typeof info.file.size === 'number' && info.file.size > textLimitBytes;
          const panel = document.createElement('div');
          panel.style.cssText = 'display:flex;flex-direction:column;max-width:92vw;max-height:90vh;min-width:min(420px,86vw);border-radius:14px;overflow:hidden;background:var(--dsw-alias-bg-layer-2,#24262b);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.16));box-shadow:0 18px 60px rgba(0,0,0,.5);';
          const header = document.createElement('div');
          header.style.cssText = 'display:flex;align-items:center;gap:12px;padding:10px 14px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.1));';
          const title = document.createElement('div');
          title.style.cssText = 'flex:1;min-width:0;font-size:13px;font-weight:600;line-height:18px;color:var(--dsw-alias-label-primary,#f4f4f5);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
          title.textContent = info.name || msg('附件', 'Attachment');
          title.title = [info.name, info.rawName && info.rawName !== info.name ? info.rawName : ''].filter(Boolean).join(' · ');
          const meta = document.createElement('div');
          meta.style.cssText = 'font-size:12px;color:var(--dsw-alias-label-tertiary,#9ca3af);white-space:nowrap;';
          meta.textContent = [
            info.rawName && info.rawName !== info.name ? info.rawName : '',
            info.pasted ? msg('文本', 'Text') : (info.sent ? '' : fileExtension(info.name).toUpperCase().slice(0, 8)),
            formatBytes(info.bytes),
          ].filter(Boolean).join(' ');
          if (textTruncated) {
            meta.textContent += ' · ' + msg('仅显示前 ' + textLimitKb + ' KB', 'first ' + textLimitKb + ' KB only');
          }
          const close = document.createElement('button');
          close.type = 'button';
          close.setAttribute('aria-label', msg('关闭', 'Close'));
          close.title = msg('关闭 (Esc)', 'Close (Esc)');
          close.textContent = '×';
          close.style.cssText = 'appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary,#d4d4d8);font-size:24px;line-height:24px;width:32px;height:32px;padding:0;border-radius:8px;cursor:pointer;';
          close.addEventListener('mouseover', () => { close.style.background = 'var(--dsw-alias-interactive-bg-hover, rgba(255,255,255,.1))'; });
          close.addEventListener('mouseout', () => { close.style.background = 'transparent'; });
          close.addEventListener('click', (event) => { event.stopPropagation(); closePreview(); });
          header.append(title, meta, close);
          panel.appendChild(header);

          if (info.previewKind === 'image' && info.url) {
            const body = document.createElement('div');
            body.style.cssText = 'display:flex;align-items:center;justify-content:center;padding:12px;overflow:auto;min-height:0;';
            const img = document.createElement('img');
            img.src = info.url;
            img.alt = info.name || 'image';
            img.draggable = false;
            img.style.cssText = 'display:block;max-width:86vw;max-height:76vh;width:auto;height:auto;object-fit:contain;border-radius:8px;';
            img.addEventListener('error', () => {
              body.textContent = msg('图片加载失败，无法预览。', 'The image could not be loaded.');
              body.style.cssText += ';padding:40px;color:var(--dsw-alias-label-tertiary,#9ca3af);font-size:13px;';
            });
            body.appendChild(img);
            panel.appendChild(body);
          } else if (info.previewKind === 'image' && info.sent) {
            const body = document.createElement('div');
            body.setAttribute('data-inline-preview-loading', '');
            body.style.cssText = 'display:flex;align-items:center;justify-content:center;min-height:160px;padding:32px;color:var(--dsw-alias-label-tertiary,#9ca3af);font-size:13px;line-height:20px;text-align:center;';
            body.textContent = info.failed
              ? msg('图片预览加载失败。', 'The image preview could not be loaded.')
              : msg('正在加载图片预览…', 'Loading image preview…');
            panel.appendChild(body);
          } else if (info.pasted) {
            const body = document.createElement('div');
            body.setAttribute('data-inline-preview-scroll', '');
            body.style.cssText = 'min-height:0;max-height:72vh;overflow:auto;padding:14px 16px;box-sizing:border-box;';
            const pre = document.createElement('pre');
            pre.setAttribute('tabindex', '0');
            pre.style.cssText = 'margin:0;padding:0;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary,#f4f4f5);';
            pre.textContent = info.text || msg('（空文本）', '(empty text)');
            body.appendChild(pre);
            panel.appendChild(body);
          } else if (info.previewKind === 'text' && info.file) {
            const body = document.createElement('div');
            body.setAttribute('data-inline-preview-scroll', '');
            body.style.cssText = 'min-height:0;max-height:72vh;overflow:auto;padding:14px 16px;box-sizing:border-box;';
            const pre = document.createElement('pre');
            pre.setAttribute('tabindex', '0');
            pre.style.cssText = 'margin:0;padding:0;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary,#f4f4f5);';
            pre.textContent = msg('正在读取文本…', 'Loading text…');
            body.appendChild(pre);
            if (typeof info.file.size === 'number' && info.file.size > textLimitBytes) {
              const truncated = document.createElement('div');
              truncated.style.cssText = 'margin-top:10px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary,#9ca3af);';
              truncated.textContent = msg('仅显示前 ' + textLimitKb + ' KB 内容。', 'Showing the first ' + textLimitKb + ' KB only.');
              body.appendChild(truncated);
            }
            panel.appendChild(body);
            info.file.slice(0, textLimitBytes).text().then((text) => {
              if (!overlay.isConnected) return;
              pre.textContent = text || msg('（空文件）', '(empty file)');
            }).catch(() => {
              if (!overlay.isConnected) return;
              pre.textContent = msg('无法读取文本内容。', 'Could not read the text content.');
            });
          } else {
            const body = document.createElement('div');
            body.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:34px 28px;min-height:200px;text-align:center;color:var(--dsw-alias-label-secondary,#d4d4d8);';
            const glyph = createFileGlyphDom(44);
            glyph.style.color = 'var(--dsw-alias-label-secondary,#d4d4d8)';
            const name = document.createElement('div');
            name.style.cssText = 'font-size:14px;font-weight:600;line-height:20px;color:var(--dsw-alias-label-primary,#f4f4f5);word-break:break-all;';
            name.textContent = info.rawName || info.name || msg('文件', 'File');
            const note = document.createElement('div');
            note.style.cssText = 'font-size:12px;line-height:18px;';
            note.textContent = info.sent
              ? msg('已发送的附件不再读取文件内容，这里仅显示文件信息。', 'Sent attachments no longer read file contents; only file information is available here.')
              : msg('此文件类型不支持内嵌预览，可以打开或下载查看。', 'This file type cannot be previewed here. Open or download it instead.');
            body.append(glyph, name, note);
            if (info.file) {
              const url = URL.createObjectURL(info.file);
              cleanupUrls.push(url);
              const link = document.createElement('a');
              link.href = url;
              link.download = info.name || 'download';
              link.target = '_blank';
              link.rel = 'noopener';
              link.textContent = msg('打开文件', 'Open file');
              link.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;margin-top:6px;padding:7px 14px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.16));background:var(--dsw-specific-input-major,rgba(255,255,255,.06));color:var(--dsw-alias-label-primary,#f4f4f5);font-size:13px;line-height:18px;text-decoration:none;cursor:pointer;';
              body.appendChild(link);
            }
            panel.appendChild(body);
          }

          overlay.appendChild(panel);
          overlay.addEventListener('mousedown', (event) => {
            if (event.target === overlay) closePreview();
          });
          const onKey = (event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              closePreview();
              return;
            }
            if (event.key === 'Tab') {
              const items = Array.from(panel.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])'))
                .filter((element) => !element.disabled && element.getAttribute('aria-hidden') !== 'true');
              if (items.length === 0) {
                event.preventDefault();
                try { close.focus(); } catch {}
                return;
              }
              const active = document.activeElement;
              const index = items.indexOf(active);
              if (event.shiftKey) {
                if (index <= 0) {
                  event.preventDefault();
                  try { items[items.length - 1].focus(); } catch {}
                }
              } else if (index === -1 || index === items.length - 1) {
                event.preventDefault();
                try { items[0].focus(); } catch {}
              }
            }
          };
          document.addEventListener('keydown', onKey, true);
          document.body.appendChild(overlay);
          preview = {
            id: key,
            overlay,
            onKey,
            previousFocus,
            cleanup: () => {
              for (const url of cleanupUrls) {
                try { URL.revokeObjectURL(url); } catch {}
              }
            },
          };
          try { close.focus(); } catch {}
        }

        function closeInlineMenu() {
          if (!inlineMenu) return;
          const current = inlineMenu;
          inlineMenu = null;
          try { document.removeEventListener('mousedown', current.onDocDown, true); } catch {}
          try { document.removeEventListener('keydown', current.onDocKey, true); } catch {}
          try { window.removeEventListener('scroll', current.onScroll, true); } catch {}
          try { window.removeEventListener('resize', current.onScroll, true); } catch {}
          if (current.el && current.el.parentNode) current.el.parentNode.removeChild(current.el);
        }

        function inlineChipId(chip) {
          if (!(chip instanceof Element)) return '';
          const attr = chip.getAttribute('data-attachment-inline');
          const icon = chip.querySelector('[data-attachment-inline-id]');
          return String(attr || (icon && icon.getAttribute('data-attachment-inline-id')) || '');
        }

        function showInlineMenu(x, y, id, chip) {
          closeInlineMenu();
          hideHover();
          const el = document.createElement('div');
          el.setAttribute('role', 'menu');
          el.setAttribute('data-inline-context-menu', id);
          el.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483550;min-width:176px;padding:4px;box-sizing:border-box;border-radius:10px;background:var(--dsw-alias-bg-layer-2,#24262b);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.16));box-shadow:0 10px 30px rgba(0,0,0,.38);';
          const button = document.createElement('button');
          button.type = 'button';
          button.setAttribute('role', 'menuitem');
          button.setAttribute('data-inline-context-expand', id);
          button.textContent = msg('展开为普通文本', 'Expand to plain text');
          button.style.cssText = 'display:flex;align-items:center;width:100%;min-height:32px;padding:6px 10px;box-sizing:border-box;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary,#f4f4f5);font-size:13px;line-height:18px;text-align:left;cursor:pointer;';
          button.addEventListener('mouseenter', () => { button.style.background = 'var(--dsw-alias-interactive-bg-hover, rgba(255,255,255,.1))'; });
          button.addEventListener('mouseleave', () => { button.style.background = 'transparent'; });
          button.addEventListener('click', (event) => {
            stop(event);
            closeInlineMenu();
            expandPastedText(id, chip);
          });
          button.addEventListener('keydown', (event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            stop(event);
            closeInlineMenu();
            expandPastedText(id, chip);
          });
          el.addEventListener('mousedown', (event) => {
            event.preventDefault();
            event.stopPropagation();
          });
          el.appendChild(button);
          const onDocDown = (event) => {
            if (!inlineMenu) return;
            if (inlineMenu.el && inlineMenu.el.contains(event.target)) return;
            closeInlineMenu();
          };
          const onDocKey = (event) => {
            if (event.key !== 'Escape') return;
            stop(event);
            closeInlineMenu();
          };
          const onDocScroll = () => closeInlineMenu();
          document.body.appendChild(el);
          const rect = el.getBoundingClientRect();
          const left = Math.max(8, Math.min(x, window.innerWidth - rect.width - 8));
          let top = y;
          if (top + rect.height > window.innerHeight - 8) top = Math.max(8, y - rect.height);
          el.style.left = Math.round(left) + 'px';
          el.style.top = Math.round(top) + 'px';
          inlineMenu = { el, onDocDown, onDocKey, onScroll: onDocScroll };
          document.addEventListener('mousedown', onDocDown, true);
          document.addEventListener('keydown', onDocKey, true);
          window.addEventListener('scroll', onDocScroll, true);
          window.addEventListener('resize', onDocScroll, true);
        }

        function chipOffsetInShell(shell, id) {
          const editor = shell && shell.editor;
          if (!editor || typeof editor.getEditorState !== 'function') return -1;
          const state = editor.getEditorState();
          if (!state || !state._nodeMap || typeof state._nodeMap.get !== 'function') return -1;
          const target = String(id);
          let offset = 0;
          let found = -1;
          const visit = (node) => {
            if (!node || found >= 0) return;
            const type = typeof node.getType === 'function' ? node.getType() : '';
            if (type === 'text') {
              const value = typeof node.getTextContent === 'function' ? String(node.getTextContent()) : '';
              offset += value.length;
              return;
            }
            if (type === 'linebreak') {
              offset += 1;
              return;
            }
            if (typeof node.getSource === 'function' && typeof node.getReference === 'function') {
              if (node.getSource() === SOURCE && String(node.getReference()) === target) {
                found = offset;
                return;
              }
              offset += 1;
              return;
            }
            const children = typeof node.getChildren === 'function' ? node.getChildren() : null;
            if (children) {
              for (const child of children) {
                visit(child);
                if (found >= 0) return;
              }
              return;
            }
            offset += 1;
          };
          const readRoot = () => {
            const root = state._nodeMap.get('root');
            if (!root || typeof root.getChildren !== 'function') return;
            const blocks = root.getChildren();
            for (let index = 0; index < blocks.length; index += 1) {
              if (index > 0) offset += 1;
              visit(blocks[index]);
              if (found >= 0) return;
            }
          };
          try {
            if (typeof state.read === 'function') state.read(readRoot);
            else readRoot();
          } catch (error) {
            console.warn('[dsh-attachment-inline] cannot locate chip in editor state', error);
            return -1;
          }
          return found;
        }

        function expandPastedText(id, chip) {
          const key = String(id);
          const info = ensureInfo(key);
          if (!info || !info.pasted || typeof info.text !== 'string') return false;
          const card = chip && typeof chip.closest === 'function' ? chip.closest('[data-composer-card]') : null;
          let found = card ? shellForCard(card) : null;
          if (!found) {
            const meta = tracked.get(key);
            if (meta && meta.sessionId && sessions && typeof sessions.binding === 'function' && conversation && conversation.input
              && typeof conversation.input.shellFor === 'function') {
              try {
                const binding = sessions.binding(meta.sessionId);
                const shell = binding ? conversation.input.shellFor(binding) : undefined;
                if (shell) found = { sessionId: meta.sessionId, shell };
              } catch {}
            }
          }
          if (!found) return false;
          const { shell } = found;
          const offset = chipOffsetInShell(shell, key);
          if (offset < 0) return false;
          const runtime = shell.draftEditor;
          if (!runtime || typeof runtime.replaceText !== 'function') return false;
          let replaced = false;
          try {
            replaced = runtime.replaceText({ start: offset, end: offset + 1 }, info.text);
          } catch (error) {
            console.warn('[dsh-attachment-inline] cannot expand pasted text', error);
            return false;
          }
          if (!replaced) return false;
          forgetInline(key);
          hideHover();
          closeInlineMenu();
          try { shell.editor.focus(); } catch {}
          return true;
        }

        function onContextMenu(event) {
          const target = event.target;
          if (!(target instanceof Element)) return;
          if (inlineMenu && inlineMenu.el && inlineMenu.el.contains(target)) return;
          const chip = target.closest('[data-composer-chip="' + SOURCE + '"]');
          if (!chip) return;
          const id = inlineChipId(chip);
          if (!id) return;
          const info = ensureInfo(id);
          if (!info || !info.pasted || typeof info.text !== 'string') return;
          stop(event);
          closePreview();
          showInlineMenu(event.clientX, event.clientY, id, chip);
        }

        function nextPaint() {
          return new Promise((resolve) => {
            let settled = false;
            const finish = () => {
              if (settled) return;
              settled = true;
              resolve();
            };
            // A hidden or throttled tab may not deliver animation frames.
            // Keep the drop usable there by falling back to a short timer.
            const timer = setTimeout(finish, 60);
            if (typeof requestAnimationFrame !== 'function') return;
            requestAnimationFrame(() => requestAnimationFrame(() => {
              clearTimeout(timer);
              finish();
            }));
          });
        }

        function collectFiles(dt) {
          const files = [];
          if (!dt) return files;
          try {
            if (dt.files && dt.files.length) {
              for (let index = 0; index < dt.files.length; index += 1) {
                const file = dt.files[index];
                if (file) files.push(file);
              }
            }
          } catch {}
          if (files.length === 0 && dt.items) {
            try {
              for (let index = 0; index < dt.items.length; index += 1) {
                const item = dt.items[index];
                if (item && item.kind === 'file') {
                  const file = item.getAsFile();
                  if (file) files.push(file);
                }
              }
            } catch {}
          }
          return files;
        }

        function findCard(element) {
          if (!(element instanceof Element)) return null;
          return element.closest('[data-composer-card]');
        }

        function findCardForDrop(event) {
          let card = findCard(event.target);
          if (!card && typeof event.clientX === 'number') {
            const element = document.elementFromPoint(event.clientX, event.clientY);
            card = findCard(element);
          }
          return card;
        }

        function placeCaretAtPoint(card, x, y) {
          const root = card.querySelector('[data-lexical-editor="true"]')
            || card.querySelector('[contenteditable="true"]')
            || card.querySelector('[role="textbox"]');
          if (!root) return false;
          try { root.focus({ preventScroll: false }); } catch { try { root.focus(); } catch {} }
          const doc = root.ownerDocument;
          let range = null;
          if (typeof x === 'number' && typeof y === 'number') {
            try {
              if (typeof doc.caretPositionFromPoint === 'function') {
                const position = doc.caretPositionFromPoint(x, y);
                if (position) {
                  range = doc.createRange();
                  range.setStart(position.offsetNode, position.offset);
                  range.collapse(true);
                }
              } else if (typeof doc.caretRangeFromPoint === 'function') {
                range = doc.caretRangeFromPoint(x, y);
              }
            } catch {}
          }
          if (range && root.contains(range.startContainer)) {
            try {
              const selection = window.getSelection();
              selection.removeAllRanges();
              selection.addRange(range);
              document.dispatchEvent(new Event('selectionchange'));
              return true;
            } catch {}
          }
          try {
            range = doc.createRange();
            range.selectNodeContents(root);
            range.collapse(false);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            document.dispatchEvent(new Event('selectionchange'));
            return true;
          } catch {
            return false;
          }
        }

        function reconcileShell(sessionId, shell) {
          let snapshot;
          try { snapshot = shell.state.getSnapshot(); } catch { return; }
          const occurrences = Array.isArray(snapshot && snapshot.occurrences) ? snapshot.occurrences : [];
          const live = new Set();
          for (const occurrence of occurrences) {
            if (!occurrence || occurrence.source !== SOURCE) continue;
            const id = String(occurrence.ref);
            live.add(id);
            if (!tracked.has(id) || !inlineInfo.has(id)) {
              infoFromOccurrence(occurrence, sessionId);
            }
          }
          for (const [id, meta] of Array.from(tracked.entries())) {
            if (meta.sessionId !== sessionId) continue;
            if (live.has(id)) {
              const timer = orphanTimers.get(id);
              if (timer) { clearTimeout(timer); orphanTimers.delete(id); }
              continue;
            }
            // The projection can trail the editor update that added the chip.
            // Only release after the occurrence has stayed missing for a while.
            if (orphanTimers.has(id)) continue;
            const timer = setTimeout(() => {
              orphanTimers.delete(id);
              const current = tracked.get(id);
              if (!current || current.sessionId !== sessionId) return;
              try {
                const latest = shell.state.getSnapshot();
                const stillMissing = !(Array.isArray(latest && latest.occurrences) ? latest.occurrences : [])
                  .some((occurrence) => occurrence && occurrence.source === SOURCE && String(occurrence.ref) === id);
                if (stillMissing) {
                  forgetInline(id);
                  if (!current.pasted) {
                    try { conversation.releaseDraftAttachment(id); } catch {}
                  }
                }
              } catch {}
            }, 400);
            orphanTimers.set(id, timer);
          }
        }

        function ensureShellWatch(sessionId, shell) {
          const existing = watched.get(sessionId);
          if (existing && existing.shell === shell) return;
          if (existing) {
            try { existing.dispose(); } catch {}
            watched.delete(sessionId);
          }
          if (typeof shell.state.subscribe !== 'function') return;
          try {
            const unsubscribe = shell.state.subscribe(() => {
              try { reconcileShell(sessionId, shell); } catch (error) {
                console.warn('[dsh-attachment-inline] reconcile failed', error);
              }
            });
            watched.set(sessionId, {
              sessionId,
              shell,
              dispose: () => { try { if (typeof unsubscribe === 'function') unsubscribe(); } catch {} },
            });
            reconcileShell(sessionId, shell);
          } catch (error) {
            console.warn('[dsh-attachment-inline] watch failed', error);
          }
        }

        function shellForCard(card) {
          const sessionId = card.getAttribute('data-composer-session');
          if (!sessionId || !sessions || typeof sessions.binding !== 'function') return null;
          let binding;
          try { binding = sessions.binding(sessionId); } catch { binding = undefined; }
          if (!binding) return null;
          const input = conversation && conversation.input;
          if (!input || typeof input.shellFor !== 'function') return null;
          let shell;
          try { shell = input.shellFor(binding); } catch { shell = undefined; }
          if (!shell) return null;
          return { sessionId, shell };
        }

        function recoverFromDom() {
          const cards = document.querySelectorAll('[data-composer-card]');
          for (const card of cards) {
            if (!(card instanceof Element)) continue;
            const found = shellForCard(card);
            if (found) ensureShellWatch(found.sessionId, found.shell);
          }
        }

        function nextPastedImageNumber(sessionId) {
          const previous = Number(imageCounters.get(sessionId)) || 0;
          const next = previous + 1;
          imageCounters.set(sessionId, next);
          return next;
        }

        function nextPastedTextNumber(sessionId) {
          const previous = Number(textCounters.get(sessionId)) || 0;
          const next = previous + 1;
          textCounters.set(sessionId, next);
          return next;
        }

        // DSH's addFiles/addReferences insert after the retained selection instead
        // of replacing it. Match a normal paste by clearing a non-collapsed
        // selection first, while leaving an ordinary caret untouched.
        function clearSelectedDraftRange(shell) {
          const runtime = shell && shell.draftEditor;
          if (!runtime || typeof runtime.caretSpan !== 'function') return true;
          let span;
          try {
            span = runtime.caretSpan();
          } catch (error) {
            console.warn('[dsh-attachment-inline] cannot read draft selection', error);
            return false;
          }
          if (!span || !Number.isFinite(span.start) || !Number.isFinite(span.end) || span.end <= span.start) return true;
          if (typeof runtime.replaceText !== 'function') return false;
          try {
            return !!runtime.replaceText({ start: span.start, end: span.end }, '');
          } catch (error) {
            console.warn('[dsh-attachment-inline] cannot replace selected draft text', error);
            return false;
          }
        }

        async function insertFiles(card, files, origin, renameClipboardImage) {
          if (!conversation || !files || files.length === 0) return false;
          const found = shellForCard(card);
          if (!found) return false;
          const { sessionId, shell } = found;
          if (typeof shell.addFiles !== 'function' || typeof shell.removeAttachment !== 'function') return false;
          if (typeof shell.canInsertReferences === 'function' && !shell.canInsertReferences()) return false;
          let drafts;
          try {
            drafts = conversation.createDrafts(sessionId, files, true);
          } catch (error) {
            console.warn('[dsh-attachment-inline] cannot create drafts', error);
            return false;
          }
          if (!Array.isArray(drafts) || drafts.length === 0) return false;
          const refs = [];
          const ids = [];
          let imageNumberBefore = null;
          let usedImageNumber = 0;
          for (const draft of drafts) {
            if (!draft || draft.id === undefined) continue;
            const id = String(draft.id);
            const file = draft.file || {};
            const previewKind = previewKindFor(file, file.name, compiledRules);
            const looksImage = String(file.type || '').toLowerCase().startsWith('image/');
            const isImage = previewKind === 'image' || looksImage || draft.kind === 'image';
            let name = file.name || (isImage ? 'image' : 'file');
            if (origin === 'paste' && renameClipboardImage && isImage) {
              const number = nextPastedImageNumber(sessionId);
              imageNumberBefore = number - 1;
              usedImageNumber = number;
              name = msg('粘贴图片-' + number, 'Pasted image-' + number);
            }
            rememberDraft(id, { kind: draft.kind, file: draft.file, previewUrl: draft.previewUrl }, sessionId, name);
            ids.push(draft.id);
            refs.push({
              source: SOURCE,
              ref: id,
              label: name,
              appearance: 'file',
              clipboardText: tokenFor(id),
            });
          }
          if (ids.length === 0) return false;
          let inserted = false;
          if (clearSelectedDraftRange(shell)) {
            try {
              inserted = shell.addFiles(refs, ids);
            } catch (error) {
              console.warn('[dsh-attachment-inline] cannot insert references', error);
            }
          }
          if (!inserted) {
            if (imageNumberBefore !== null && Number(imageCounters.get(sessionId)) === usedImageNumber) {
              imageCounters.set(sessionId, imageNumberBefore);
            }
            for (const id of ids) {
              const key = String(id);
              forgetInline(key);
              try { conversation.releaseDraftAttachment(id); } catch {}
            }
            return false;
          }
          for (const id of ids) {
            try { shell.removeAttachment(id); } catch {}
          }
          ensureShellWatch(sessionId, shell);
          return true;
        }

        function insertPastedText(card, text) {
          const found = shellForCard(card);
          if (!found) return false;
          const { sessionId, shell } = found;
          if (typeof shell.addReferences !== 'function') return false;
          if (typeof shell.canInsertReferences === 'function' && !shell.canInsertReferences()) return false;
          const number = nextPastedTextNumber(sessionId);
          const sessionPart = String(sessionId).replace(/[^0-9a-zA-Z_-]/g, '_').slice(0, 64);
          const id = 'pasted-' + number + '-' + (sessionPart || 'session');
          const label = msg('粘贴文本-' + number, 'Pasted text-' + number);
          const info = {
            id,
            name: label,
            rawName: '',
            bytes: textByteLength(text),
            isImage: false,
            previewKind: 'text',
            pasted: true,
            text,
            file: undefined,
            url: undefined,
            ownedUrl: undefined,
          };
          inlineInfo.set(id, info);
          tracked.set(id, { sessionId, pasted: true });
          let inserted = false;
          if (clearSelectedDraftRange(shell)) {
            try {
              inserted = shell.addReferences([{
                source: SOURCE,
                ref: id,
                label,
                appearance: 'file',
                clipboardText: tokenFor(id),
              }]);
            } catch (error) {
              console.warn('[dsh-attachment-inline] cannot insert pasted text', error);
            }
          }
          if (!inserted) {
            if (Number(textCounters.get(sessionId)) === number) {
              textCounters.set(sessionId, number - 1);
            }
            forgetInline(id);
            return false;
          }
          ensureShellWatch(sessionId, shell);
          return true;
        }

        function stop(event) {
          event.preventDefault();
          event.stopPropagation();
          if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
        }

        const CLIPBOARD_IMAGE_PLACEHOLDER_NAME = /^(?:image|blob)(?:\.(?:png|jpe?g|gif|webp|bmp|ico|svg))?$/i;

        function isClipboardImagePaste(dt, files) {
          if (!dt || !Array.isArray(files) || files.length !== 1) return false;
          const file = files[0];
          if (!file) return false;
          const type = String(file.type || '').toLowerCase();
          if (!type.startsWith('image/')) return false;
          let uriList = '';
          try { uriList = dt.getData('text/uri-list') || ''; } catch {}
          // A copied file is accompanied by a path/URI; refuse to rename it.
          // Other single-image clipboards (screenshots, browser "Copy image")
          // may also carry text/plain or a site-provided file name, but they
          // are still clipboard images and should use the sequential name.
          try {
            const uris = String(uriList || '').split(/\r?\n/).map((line) => line.trim()).filter((line) => line !== '' && !line.startsWith('#'));
            if (uris.length > 0) return false;
          } catch {}
          try {
            if (dt.items) {
              for (let index = 0; index < dt.items.length; index += 1) {
                const item = dt.items[index];
                if (item && item.kind === 'file') {
                  const itemType = String(item.type || '').toLowerCase();
                  if (itemType !== '' && !itemType.startsWith('image/')) return false;
                }
              }
            }
          } catch {}
          // On Windows, copying an image file in Explorer usually does not provide
          // a text/uri-list entry. Chromium creates a synthetic file for clipboard
          // bitmaps (for example "image.png"); real files keep their own name and
          // filesystem modification time. A real file named "image.png" is still
          // recognized as a file when its lastModified is not brand new.
          const name = String(file.name || '').trim();
          if (name && !CLIPBOARD_IMAGE_PLACEHOLDER_NAME.test(name)) return false;
          if (name) {
            const modified = Number(file.lastModified);
            if (Number.isFinite(modified) && modified > 0 && Date.now() - modified > 10000) return false;
          }
          return true;
        }

        function onPaste(event) {
          const card = findCard(event.target) || findCard(document.activeElement);
          if (!card) return;
          const dt = event.clipboardData;
          if (!dt) return;
          const files = collectFiles(dt);
          let text = '';
          try {
            if (dt.types && Array.from(dt.types).indexOf('text/plain') >= 0) text = dt.getData('text/plain') || '';
          } catch {}
          if (files.length === 0) {
            if (!settings.longPasteEnabled) return;
            const threshold = Math.max(1, Number(settings.longPasteThreshold) || DEFAULT_LONG_PASTE_THRESHOLD);
            if (Array.from(text).length < threshold) return;
            stop(event);
            try { insertPastedText(card, text); } catch (error) { console.warn('[dsh-attachment-inline] pasted text failed', error); }
            return;
          }
          if (text.trim() !== '') return;
          stop(event);
          insertFiles(card, files, 'paste', isClipboardImagePaste(dt, files)).catch((error) => console.warn('[dsh-attachment-inline] paste failed', error));
        }

        function onDragOver(event) {
          const dt = event.dataTransfer;
          if (!dt || !dt.types || Array.from(dt.types).indexOf('Files') < 0) return;
          const card = findCardForDrop(event);
          if (!card) return;
          stop(event);
          try { dt.dropEffect = 'copy'; } catch {}
        }

        function onDrop(event) {
          const dt = event.dataTransfer;
          if (!dt) return;
          const files = collectFiles(dt);
          if (files.length === 0) return;
          const card = findCardForDrop(event);
          if (!card) return;
          stop(event);
          const x = event.clientX;
          const y = event.clientY;
          (async () => {
            const placed = placeCaretAtPoint(card, x, y);
            if (!placed) return;
            await nextPaint();
            await insertFiles(card, files, 'drop', false);
          })().catch((error) => console.warn('[dsh-attachment-inline] drop failed', error));
        }

        function onMouseOver(event) {
          const target = event.target;
          if (!(target instanceof Element)) { if (hover) scheduleHoverHide(); return; }
          if (target.closest('[data-inline-hover-card]')) { cancelHoverHide(); return; }
          const chip = target.closest('[data-composer-chip="' + SOURCE + '"], [data-sent-inline-attachment]');
          if (chip) { cancelHoverHide(); showHoverForChip(chip); return; }
          if (hover) scheduleHoverHide();
        }

        function onMouseOut(event) {
          if (!hover) return;
          const related = event.relatedTarget;
          if (related && hover.el && hover.el.contains(related)) { cancelHoverHide(); return; }
          if (related && hover.chip && hover.chip.contains(related)) { cancelHoverHide(); return; }
          scheduleHoverHide();
        }

        function onScroll(event) {
          if (event && event.target instanceof Element && event.target.closest('[data-inline-hover-card]')) return;
          hideHover();
          closeInlineMenu();
        }
        function onResize() { hideHover(); closeInlineMenu(); positionHover(); }

        function onChipKeyDown(event) {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          const target = event.target;
          if (!(target instanceof Element)) return;
          const icon = target.closest('[data-attachment-inline-id]');
          if (!icon) return;
          const id = icon.getAttribute('data-attachment-inline-id');
          if (!id || !ensureInfo(id)) return;
          event.preventDefault();
          stop(event);
          openPreview(id);
        }

        function patchFactory() {
          const core = slots && slots._core;
          const record = core && core.factories && typeof core.factories.get === 'function'
            ? core.factories.get('conversation.chat.user.content')
            : undefined;
          if (!record || !record.definition || typeof record.definition.component !== 'function') {
            console.warn('[dsh-attachment-inline] user content factory not ready');
            return () => {};
          }
          const previous = record.definition;
          const previousComponent = previous.component;
          function InlineWrappedUserContent(props) {
            return h(InlineUserContent, Object.assign({}, props, { Original: previousComponent }));
          }
          const next = Object.assign({}, previous, { component: InlineWrappedUserContent });
          record.definition = next;
          const refresh = () => {
            try {
              if (typeof core.markFactoryDirty === 'function') core.markFactoryDirty(record);
              else {
                record.version = (record.version || 0) + 1;
                const notify = () => {
                  const listeners = record.listeners;
                  if (listeners && typeof listeners.forEach === 'function') {
                    listeners.forEach((listener) => { try { listener(); } catch {} });
                  }
                };
                if (typeof queueMicrotask === 'function') queueMicrotask(notify);
                else setTimeout(notify, 0);
              }
            } catch (error) {
              console.warn('[dsh-attachment-inline] cannot refresh render factory', error);
            }
          };
          refresh();
          return () => {
            if (record.definition !== next) return;
            record.definition = previous;
            refresh();
          };
        }

        function patchSend() {
          if (!conversation || typeof conversation.sendSession !== 'function') return () => {};
          let target = null;
          try {
            const proto = Object.getPrototypeOf(conversation);
            if (proto && typeof proto.sendSession === 'function') target = proto;
          } catch {}
          if (!target) target = conversation;
          const original = target.sendSession;
          if (typeof original !== 'function') return () => {};

          async function partFor(id, descriptor, isInline) {
            const uploads = conversation.fileUploads && typeof conversation.fileUploads.getSnapshot === 'function'
              ? conversation.fileUploads.getSnapshot()
              : {};
            const upload = uploads ? uploads[id] : undefined;
            if (!isInline && upload && upload.status === 'ready' && upload.receiptId) {
              return { type: 'file', receiptId: upload.receiptId };
            }
            if (descriptor && descriptor.kind === 'image') {
              const serialized = await conversation.serializeDraftAttachments([id]);
              const part = serialized && Array.isArray(serialized.attachments) ? serialized.attachments[0] : undefined;
              if (!part) throw new Error(msg('无法序列化行内图片：' + id, 'Cannot serialize inline image: ' + id));
              return part;
            }
            if (upload && upload.status === 'uploading') throw new Error(msg('文件仍在上传，请稍候再发送', 'The file is still uploading. Try again in a moment.'));
            if (upload && upload.status === 'error') throw new Error(msg('文件上传失败，请移除后重试', 'The file upload failed. Remove it and try again.'));
            if (upload && upload.status === 'ready' && upload.receiptId) return { type: 'file', receiptId: upload.receiptId };
            throw new Error(msg('附件尚未准备好，无法发送', 'The attachment is not ready to send yet.'));
          }

          async function sendInline(session, text, attachmentIds, mode, signal, accept) {
            const re = new RegExp(TOKEN_RE.source, 'g');
            const segments = [];
            const inlineIds = [];
            let cursor = 0;
            let match;
            while ((match = re.exec(text)) !== null) {
              segments.push(text.slice(cursor, match.index));
              inlineIds.push(match[1]);
              cursor = re.lastIndex;
            }
            segments.push(text.slice(cursor));
            if (inlineIds.length === 0) return original.apply(conversation, [session, text, attachmentIds, mode, signal, accept]);
            const pastedIds = new Set(inlineIds.filter((id) => id.startsWith('pasted-')));
            for (const id of pastedIds) {
              if (!inlineInfo.has(id)) ensureInfo(id);
              const info = inlineInfo.get(id);
              if (!info || !info.pasted || typeof info.text !== 'string') {
                throw new Error(msg('粘贴文本已失效，请删除后重新粘贴', 'The pasted text is no longer valid. Remove it and paste it again.'));
              }
            }
            const inlineAttachmentIds = inlineIds.filter((id) => !pastedIds.has(id));
            const railIds = Array.isArray(attachmentIds) ? attachmentIds.map(String) : [];
            const uniqueIds = Array.from(new Set(railIds.concat(inlineAttachmentIds)));
            const resolved = uniqueIds.length > 0 ? conversation.resolveDraftAttachments(uniqueIds) : [];
            const descriptors = new Map();
            for (const desc of Array.isArray(resolved) ? resolved : []) {
              if (desc && desc.id !== undefined) descriptors.set(String(desc.id), desc);
            }
            for (const id of uniqueIds) {
              if (!descriptors.has(id)) {
                throw new Error(msg('行内附件已失效，请删除后重新粘贴', 'An inline attachment is no longer valid. Remove it and paste it again.'));
              }
              if (!inlineInfo.has(id)) rememberDraft(id, descriptors.get(id));
            }
            const railSet = new Set(railIds);
            const partEntries = await Promise.all(uniqueIds.map(async (id) => {
              return [id, await partFor(id, descriptors.get(id), !railSet.has(id))];
            }));
            const parts = new Map(partEntries);
            const content = [];
            for (const id of railIds) content.push(parts.get(id));
            const hasInlineAttachment = inlineIds.some((id) => !pastedIds.has(id));
            const clean = (value) => value.split(START_MARK).join('').split(ATTACH_MARK).join('');
            for (let index = 0; index < inlineIds.length; index += 1) {
              const prefix = index === 0 && hasInlineAttachment ? START_MARK : '';
              const id = inlineIds[index];
              if (pastedIds.has(id)) {
                content.push({ type: 'text', text: prefix + clean(segments[index]) });
                const info = inlineInfo.get(id);
                content.push({ type: 'text', text: info && typeof info.text === 'string' ? info.text : '' });
              } else {
                content.push({ type: 'text', text: prefix + clean(segments[index]) + ATTACH_MARK });
                content.push(parts.get(id));
              }
            }
            const tail = clean(segments[segments.length - 1]);
            if (tail !== '') content.push({ type: 'text', text: tail });
            const result = await session.prompt(content, mode, signal);
            if (!result || result.ok !== true) {
              return { kind: 'error' };
            }
            if (typeof accept === 'function') {
              try { accept(); } catch (error) { console.warn('[dsh-attachment-inline] accept callback failed', error); }
            }
            for (const id of new Set(inlineIds)) {
              forgetInline(id);
            }
            for (const id of uniqueIds) {
              try { conversation.releaseDraftAttachment(id); } catch {}
            }
            const sessionId = session && session.sessionId !== undefined ? String(session.sessionId) : undefined;
            if (sessionId) {
              imageCounters.delete(sessionId);
              textCounters.delete(sessionId);
            }
            return { kind: 'success' };
          }

          function wrappedSendSession(session, text, attachmentIds, mode, signal, accept) {
            const sessionId = session && session.sessionId !== undefined ? String(session.sessionId) : undefined;
            if (typeof text !== 'string' || text.indexOf(TOKEN_PREFIX) < 0) {
              const result = original.apply(this || conversation, arguments);
              if (sessionId && result && typeof result.then === 'function') {
                return result.then((outcome) => {
                  if (outcome && outcome.kind === 'success') {
                    imageCounters.delete(sessionId);
                    textCounters.delete(sessionId);
                  }
                  return outcome;
                });
              }
              return result;
            }
            const pending = sendInline.call(this || conversation, session, text, attachmentIds, mode, signal, accept);
            return pending.catch((error) => {
              console.error('[dsh-attachment-inline] send failed', error);
              throw error;
            });
          }

          try {
            target.sendSession = wrappedSendSession;
          } catch (error) {
            console.warn('[dsh-attachment-inline] cannot patch sendSession', error);
            return () => {};
          }
          return () => {
            if (target.sendSession === wrappedSendSession) target.sendSession = original;
          };
        }

        const onSentOpenPreview = (id) => { openPreview(id); };
        const onSentInfoChanged = (id) => {
          const key = String(id);
          if (hover && hover.id === key && hover.chip && hover.chip.isConnected) {
            const chip = hover.chip;
            hideHover();
            showHoverForChip(chip);
          }
          if (preview && preview.id === key) openPreview(key);
        };
        const onSentInfoRemoved = (id) => {
          const key = String(id);
          if (hover && hover.id === key) hideHover();
          if (preview && preview.id === key) closePreview();
        };
        sentOpenPreviewHook = onSentOpenPreview;
        sentInfoChangedHook = onSentInfoChanged;
        sentInfoRemovedHook = onSentInfoRemoved;

        function normalizeRulesText(text) {
          return String(text || '').replace(/\r\n?/g, '\n').split('\n').map((line) => line.replace(/[ \t]+$/g, '')).join('\n').replace(/\n+$/g, '');
        }

        function findInvalidRuleToken(text) {
          const extRe = /^[a-z0-9][a-z0-9._+-]*$/;
          const mimeRe = /^[a-z0-9][a-z0-9!#$&^_.+-]*\/(?:[a-z0-9!#$&^_.+-]+|\*)$/;
          for (const raw of String(text || '').split(/\r?\n/)) {
            const line = raw.trim();
            if (line === '' || line.startsWith('#') || line.startsWith('//')) continue;
            const content = line.split('#')[0].trim();
            if (content === '') continue;
            for (const rawToken of content.split(/[\s,;]+/)) {
              const token = rawToken.trim().toLowerCase();
              if (token === '') continue;
              if (token.startsWith('mime:')) {
                if (!mimeRe.test(token.slice(5))) return rawToken;
                continue;
              }
              if (token.startsWith('ext:')) {
                const suffix = token.slice(4).replace(/^\*?\.+/, '').replace(/^\.+/, '');
                if (!extRe.test(suffix)) return rawToken;
                continue;
              }
              if (token.includes('/')) {
                if (!mimeRe.test(token)) return rawToken;
                continue;
              }
              const suffix = token.replace(/^\*\./, '').replace(/^\.+/, '');
              if (!extRe.test(suffix)) return rawToken;
            }
          }
          return '';
        }

        function ConfigPage() {
          const [draft, setDraft] = React.useState(() => draftFromSettings(settings));
          const [dirty, setDirty] = React.useState(false);
          const [saving, setSaving] = React.useState(false);
          const [statusText, setStatusText] = React.useState('');
          const [errorText, setErrorText] = React.useState('');
          const [, setFormRevision] = React.useState(0);
          const dirtyRef = React.useRef(false);
          dirtyRef.current = dirty;
          const canEdit = formWritable && formStatus === 'ready';

          React.useEffect(() => {
            if (bindConfigForm()) {
              setDraft(draftFromSettings(settings));
              setDirty(false);
              return undefined;
            }
            let cancelled = false;
            const timers = [0, 250, 900, 2500, 5000].map((delay) => setTimeout(() => {
              if (cancelled) return;
              if (bindConfigForm()) {
                setDraft(draftFromSettings(settings));
                setDirty(false);
              }
            }, delay));
            return () => {
              cancelled = true;
              for (const timer of timers) clearTimeout(timer);
            };
          }, []);

          React.useEffect(() => {
            const listener = () => {
              setFormRevision((value) => value + 1);
              if (!dirtyRef.current) {
                setDraft(draftFromSettings(settings));
              }
            };
            configListeners.add(listener);
            return () => { configListeners.delete(listener); };
          }, []);

          React.useEffect(() => {
            if (!dirty) return undefined;
            const onBeforeUnload = (event) => {
              event.preventDefault();
              event.returnValue = '';
            };
            window.addEventListener('beforeunload', onBeforeUnload);
            return () => window.removeEventListener('beforeunload', onBeforeUnload);
          }, [dirty]);

          function update(field, value) {
            setDraft((previous) => ({ ...previous, [field]: value }));
            setDirty(true);
            setStatusText('');
            setErrorText('');
          }

          function validateDraft() {
            const limit = Number(draft.textPreviewLimitKb);
            if (!Number.isInteger(limit) || limit < 1 || limit > MAX_TEXT_PREVIEW_KB) {
              return msg('文本预览长度需为 1–102400 之间的整数（KB）。', 'Text preview length must be a whole number of KB between 1 and 102400.');
            }
            const threshold = Number(draft.longPasteThreshold);
            if (!Number.isInteger(threshold) || threshold < 1 || threshold > MAX_LONG_PASTE_THRESHOLD) {
              return msg('粘贴文本阈值需为 1–10000000 之间的整数（字符）。', 'The pasted-text threshold must be a whole number of characters between 1 and 10000000.');
            }
            const badImage = findInvalidRuleToken(draft.imagePreviewRules);
            if (badImage !== '') {
              return msg('图片预览规则中有无法识别的条目：' + badImage, 'Unrecognized entry in the image preview rules: ' + badImage);
            }
            const badText = findInvalidRuleToken(draft.textPreviewRules);
            if (badText !== '') {
              return msg('文本预览规则中有无法识别的条目：' + badText, 'Unrecognized entry in the text preview rules: ' + badText);
            }
            return '';
          }

          async function handleSave() {
            if (!activeForm) {
              setErrorText(msg('配置服务暂不可用，无法保存。', 'The configuration service is unavailable, so the changes cannot be saved.'));
              return;
            }
            const error = validateDraft();
            if (error !== '') {
              setErrorText(error);
              return;
            }
            setSaving(true);
            setStatusText('');
            setErrorText('');
            try {
              const values = {
                imagePreviewRules: normalizeRulesText(draft.imagePreviewRules),
                textPreviewRules: normalizeRulesText(draft.textPreviewRules),
                textPreviewLimitKb: Number(draft.textPreviewLimitKb),
                longPasteEnabled: draft.longPasteEnabled === true,
                longPasteThreshold: Number(draft.longPasteThreshold),
              };
              let accepted;
              if (typeof activeForm.mutate === 'function') {
                const ops = Object.entries(values).map(([field, value]) => ({
                  op: 'set', path: [field], value,
                }));
                accepted = await activeForm.mutate(ops);
              } else {
                accepted = true;
                for (const [field, value] of Object.entries(values)) {
                  const result = await activeForm.set(field, value);
                  if (result === false) accepted = false;
                }
              }
              if (!accepted) {
                setErrorText(msg('保存被拒绝，请检查配置或稍后重试。', 'The save was rejected. Check the values and try again.'));
                return;
              }
              setDirty(false);
              setStatusText(msg('已保存。', 'Saved.'));
            } catch (error) {
              setErrorText(msg('保存失败：', 'Save failed: ') + (error && error.message ? error.message : String(error)));
            } finally {
              setSaving(false);
            }
          }

          async function handleResetDefaults() {
            if (!activeForm) {
              setErrorText(msg('配置服务暂不可用，无法恢复默认。', 'The configuration service is unavailable, so defaults cannot be restored.'));
              return;
            }
            if (typeof window !== 'undefined' && typeof window.confirm === 'function' && !window.confirm(msg('确定立即恢复全部默认设置吗？已保存的配置会被清除，未保存的修改也会丢弃。', 'Restore all default settings now? Saved settings will be cleared and unsaved changes will be discarded.'))) {
              return;
            }
            setSaving(true);
            setStatusText('');
            setErrorText('');
            try {
              const fields = ['imagePreviewRules', 'textPreviewRules', 'textPreviewLimitKb', 'longPasteEnabled', 'longPasteThreshold'];
              let accepted;
              if (typeof activeForm.mutate === 'function') {
                accepted = await activeForm.mutate(fields.map((field) => ({ op: 'unset', path: [field] })));
              } else {
                accepted = true;
                for (const field of fields) {
                  const result = await activeForm.unset(field);
                  if (result === false) accepted = false;
                }
              }
              if (!accepted) {
                setErrorText(msg('恢复默认失败，请稍后重试。', 'Restoring defaults failed. Try again in a moment.'));
                return;
              }
              setDraft(draftFromSettings(undefined));
              setDirty(false);
              setStatusText(msg('已恢复默认设置。', 'Defaults restored.'));
            } catch (error) {
              setErrorText(msg('恢复默认失败：', 'Restoring defaults failed: ') + (error && error.message ? error.message : String(error)));
            } finally {
              setSaving(false);
            }
          }

          const buttonBase = {
            minHeight: '32px',
            padding: '7px 14px',
            borderRadius: '8px',
            border: '1px solid transparent',
            fontSize: '13px',
            lineHeight: '18px',
            fontWeight: 500,
            cursor: canEdit && !saving ? 'pointer' : 'not-allowed',
            opacity: canEdit && !saving ? 1 : 0.5,
            boxSizing: 'border-box',
          };
        const primaryButton = { ...buttonBase, background: '#2563eb', color: '#ffffff' };
          const secondaryButton = { ...buttonBase, border: '0.5px solid var(--dsw-alias-border-l2, rgba(255,255,255,.16))', background: 'var(--dsw-specific-input-major, rgba(255,255,255,.06))', color: 'inherit' };
          const linkButton = {
            border: 'none',
            background: 'transparent',
            padding: '2px 0',
            color: canEdit ? 'var(--dsw-alias-brand-primary, #4d6bfe)' : 'var(--dsw-alias-label-tertiary, #9ca3af)',
            cursor: canEdit && !saving ? 'pointer' : 'not-allowed',
            fontSize: '12px',
            lineHeight: '18px',
          };

          const rulesField = (field, title, help, defaultText, id) => {
            const customized = normalizeRulesText(draft[field]) !== normalizeRulesText(defaultText);
            return h('div', { style: SETTINGS_FIELD_STYLE }, [
            h('div', { key: 'head', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' } }, [
              h('label', { key: 'label', htmlFor: id, style: SETTINGS_LABEL_STYLE }, title),
              h('div', { key: 'actions', style: { display: 'flex', alignItems: 'baseline', gap: '12px' } }, [
                customized ? h('span', {
                  key: 'customized',
                  'data-attachment-inline-customized': '',
                  style: { fontSize: '12px', lineHeight: '18px', color: 'var(--dsw-alias-state-warn-primary, #f59e0b)', whiteSpace: 'nowrap' },
                }, msg('* 用户已自定义', '* User customized')) : null,
                h('button', {
                  key: 'default',
                  type: 'button',
                  disabled: !canEdit || saving,
                  style: linkButton,
                  onClick: () => update(field, defaultText),
                }, msg('恢复默认', 'Restore defaults')),
              ]),
            ]),
            h('p', { key: 'help', style: SETTINGS_HELP_STYLE }, help),
            h('textarea', {
              key: 'input',
              id,
              rows: 12,
              spellCheck: false,
              autoCapitalize: 'off',
              autoCorrect: 'off',
              disabled: !canEdit || saving,
              value: draft[field],
              onChange: (event) => update(field, event.target.value),
              style: { ...SETTINGS_TEXTAREA_STYLE, opacity: canEdit && !saving ? 1 : 0.65 },
            }),
          ]);
          };

          let formNote = '';
          if (formStatus === 'loading') formNote = msg('正在读取配置…', 'Loading configuration…');
          else if (formStatus === 'unavailable') formNote = msg('当前配置服务不可用，展示的是默认值；配置服务可用后会自动读取。', 'The configuration service is currently unavailable. Default values are shown and will be replaced when the service becomes available.');
          else if (!formWritable) formNote = msg('当前配置为只读，暂时无法保存或恢复默认。', 'The configuration is read-only, so it cannot be saved or reset right now.');

          return h('div', { 'data-attachment-inline-settings': '', style: SETTINGS_PAGE_STYLE }, [
            h('div', { key: 'intro', style: { display: 'flex', flexDirection: 'column', gap: '4px' } }, [
              h('div', { style: { fontSize: '15px', fontWeight: 600, lineHeight: '22px', color: 'var(--dsw-alias-label-primary, inherit)' } }, msg('行内附件', 'Inline attachments')),
              h('p', { style: SETTINGS_HELP_STYLE }, msg('预览类别优先按图片规则判断，未命中图片规则时再按文本规则判断，否则按普通文件处理。规则支持后缀（如 .png、*.png、png）和 MIME（如 image/*、text/plain），支持换行、半角逗号或分号分割，以 # 或 // 开头的整行为注释，也可用 # 注释行尾内容。图片规则与文本规则同时命中时按图片预览。', 'Preview categories are resolved in this order: image rules, then text rules, otherwise plain file. Rules accept suffixes (such as .png, *.png, png) and MIME types (such as image/*, text/plain), separated by newlines, commas, or semicolons. Lines beginning with # or // are comments, and a trailing # starts an inline comment. Image rules take precedence when both match.')),
            ]),
            rulesField(
              'imagePreviewRules',
              msg('图片预览规则', 'Image preview rules'),
              msg('定义识别为图片文件的文件名后缀和IMEI类型, 支持换行分割, 或半角逗号/分号分割. IMEI可输入精确类型或 [type]/* 格式', 'Defines filename suffixes and MIME types recognized as image files. Entries can be separated by newlines, commas, or semicolons. MIME accepts an exact type or [type]/* format.'),
              DEFAULT_IMAGE_RULES,
              'dsh-attachment-inline-image-rules',
            ),
            rulesField(
              'textPreviewRules',
              msg('文本预览规则', 'Text preview rules'),
              msg('定义识别为文本文件的文件名后缀和IMEI类型. 支持换行分割, 或半角逗号/分号分割. IMEI可输入精确类型或 [type]/* 格式', 'Defines filename suffixes and MIME types recognized as text files. Entries can be separated by newlines, commas, or semicolons. MIME accepts an exact type or [type]/* format.'),
              DEFAULT_TEXT_RULES,
              'dsh-attachment-inline-text-rules',
            ),
            h('div', { key: 'length', style: SETTINGS_FIELD_STYLE }, [
              h('label', { key: 'label', htmlFor: 'dsh-attachment-inline-text-limit', style: SETTINGS_LABEL_STYLE }, msg('文本预览长度', 'Text preview length')),
              h('div', { key: 'row', style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
                h('input', {
                  key: 'input',
                  id: 'dsh-attachment-inline-text-limit',
                  type: 'number',
                  min: 1,
                  max: MAX_TEXT_PREVIEW_KB,
                  step: 1,
                  disabled: !canEdit || saving,
                  value: draft.textPreviewLimitKb,
                  onChange: (event) => update('textPreviewLimitKb', event.target.value),
                  style: { ...SETTINGS_INPUT_STYLE, width: '150px', opacity: canEdit && !saving ? 1 : 0.65 },
                }),
                h('span', { key: 'unit', style: { color: 'var(--dsw-alias-label-tertiary, #9ca3af)' } }, 'KB'),
              ]),
              h('p', { key: 'help', style: SETTINGS_HELP_STYLE }, msg('文本文件预览最多读取的 KB 数，默认 220；超出时保留滚动条并显示截断提示。大段粘贴文本的全文预览不受此限制。', 'Maximum KB read for a text file preview, default 220. Larger files keep a scrollbar and show a truncation notice. The full preview of pasted text is not limited by this value.')),
            ]),
            h('div', { key: 'paste', style: SETTINGS_FIELD_STYLE }, [
              h('label', { key: 'toggle', style: { display: 'flex', alignItems: 'center', gap: '8px', cursor: canEdit ? 'pointer' : 'not-allowed', fontWeight: 600 } }, [
                h('input', {
                  key: 'check',
                  type: 'checkbox',
                  checked: draft.longPasteEnabled === true,
                  disabled: !canEdit || saving,
                  onChange: (event) => update('longPasteEnabled', event.target.checked),
                  style: { accentColor: 'var(--dsw-alias-brand-primary, #4d6bfe)' },
                }),
                h('span', { key: 'text' }, msg('把大段纯文本粘贴折叠为“粘贴文本”占位符', 'Collapse large plain-text pastes into a “Pasted text” placeholder')),
              ]),
              h('div', { key: 'thresholdRow', style: { display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '22px' } }, [
                h('label', { key: 'label', htmlFor: 'dsh-attachment-inline-paste-threshold', style: { color: 'var(--dsw-alias-label-secondary, inherit)' } }, msg('长度阈值', 'Length threshold')),
                h('input', {
                  key: 'input',
                  id: 'dsh-attachment-inline-paste-threshold',
                  type: 'number',
                  min: 1,
                  max: MAX_LONG_PASTE_THRESHOLD,
                  step: 1,
                  disabled: !canEdit || saving || draft.longPasteEnabled !== true,
                  value: draft.longPasteThreshold,
                  onChange: (event) => update('longPasteThreshold', event.target.value),
                  style: { ...SETTINGS_INPUT_STYLE, width: '150px', opacity: canEdit && !saving && draft.longPasteEnabled === true ? 1 : 0.5 },
                }),
                h('span', { key: 'unit', style: { color: 'var(--dsw-alias-label-tertiary, #9ca3af)' } }, msg('字符', 'characters')),
              ]),
              h('p', { key: 'help', style: SETTINGS_HELP_STYLE }, msg('仅对纯文本粘贴生效；达到阈值后整段文本收进“粘贴文本-N”占位符，悬停或点击可查看全文，右键可展开为普通文本。默认开启，阈值默认 100 个字符。', 'Applies only to plain-text pastes. At or above this length the whole text is kept behind a “Pasted text-N” placeholder; hover or click to read all of it, or right-click to expand it into plain text. On by default, threshold 100 characters.')),
            ]),
            h('div', { key: 'buttons', style: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px' } }, [
              h('button', { key: 'save', type: 'button', disabled: !canEdit || saving || !dirty, style: primaryButton, onClick: handleSave }, saving ? msg('保存中…', 'Saving…') : msg('保存', 'Save')),
              h('button', { key: 'undo', type: 'button', disabled: !dirty || saving, style: secondaryButton, onClick: () => { setDraft(draftFromSettings(settings)); setDirty(false); setErrorText(''); setStatusText(''); } }, msg('撤销修改', 'Discard changes')),
              h('button', { key: 'reset', type: 'button', disabled: !canEdit || saving, style: secondaryButton, title: msg('立即清除已保存的配置并恢复默认（会先确认）', 'Immediately clear saved settings and restore defaults (asks for confirmation)'), onClick: handleResetDefaults }, msg('全部恢复默认', 'Restore all defaults')),
            ]),
            h('p', { key: 'actions-help', style: SETTINGS_HELP_STYLE }, msg('“保存”提交当前修改；“全部恢复默认”会立即清除已保存的配置（操作前会确认）。', '“Save” applies your changes; “Restore all defaults” clears saved settings immediately (with confirmation).')),
            h('div', { key: 'status', 'aria-live': 'polite', style: { minHeight: '18px', fontSize: '12px', lineHeight: '18px' } }, [
              formNote ? h('span', { key: 'note', style: { color: 'var(--dsw-alias-label-tertiary, #9ca3af)' } }, formNote) : null,
              errorText ? h('span', { key: 'error', role: 'alert', style: { color: 'var(--dsw-alias-state-error-primary, #f87171)' } }, errorText) : null,
              !errorText && statusText ? h('span', { key: 'ok', style: { color: 'var(--dsw-alias-state-success-primary, #4ade80)' } }, statusText) : null,
              !errorText && !statusText && dirty ? h('span', { key: 'dirty', style: { color: 'var(--dsw-alias-state-warn-primary, #f59e0b)' } }, msg('有未保存的修改。', 'You have unsaved changes.')) : null,
            ]),
          ]);
        }

        const source = {
          trigger: '@',
          name: SOURCE,
          order: 1000,
          showGroupTitle: false,
          async candidates() { return []; },
          onPick() { return undefined; },
          openReference(_session, reference) {
            const id = String(reference && reference.ref !== undefined ? reference.ref : '');
            if (!id) return false;
            if (!ensureInfo(id)) return false;
            openPreview(id);
            return true;
          },
          codec: {
            clipboardText(ref) { return tokenFor(ref); },
            serialize(ref) { return Promise.resolve(tokenFor(ref)); },
          },
        };

        ctx.slots.inject('conversation.input.reference.icon', () => ctx.slots.register({
          name: 'conversation.input.reference.icon',
          key: SOURCE,
          priority: 100,
        }, AttachmentGlyph));

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'dsh-attachment-inline',
          order: 80,
          label: () => msg('行内附件', 'Inline attachments'),
        }, ConfigPage));

        ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
          name: 'settings.section.icon',
          id: 'dsh-attachment-inline',
          order: 80,
        }, ConfigIcon));

        ctx.effect(() => {
          let disposeSource = null;
          let restoreSend = () => {};
          let restoreFactory = () => {};
          const timers = [];
          const cleanups = [];
          try {
            disposeSource = inputTriggers.registerSource(source);
          } catch (error) {
            console.warn('[dsh-attachment-inline] cannot register source', error);
          }
          bindConfigForm();
          for (const delay of [250, 900, 2500, 5000]) {
            timers.push(setTimeout(() => { try { bindConfigForm(); } catch {} }, delay));
          }
          try { restoreSend = patchSend(); } catch (error) { console.warn('[dsh-attachment-inline] patch send failed', error); }
          try { restoreFactory = patchFactory(); } catch (error) { console.warn('[dsh-attachment-inline] patch factory failed', error); }

          document.addEventListener('paste', onPaste, true);
          document.addEventListener('dragover', onDragOver, true);
          document.addEventListener('drop', onDrop, true);
          document.addEventListener('contextmenu', onContextMenu, true);
          document.addEventListener('keydown', onChipKeyDown, true);
          document.addEventListener('mouseover', onMouseOver, true);
          document.addEventListener('mouseout', onMouseOut, true);
          document.addEventListener('mouseleave', hideHover, true);
          window.addEventListener('scroll', onScroll, true);
          window.addEventListener('resize', onResize, true);
          const focusStyle = document.createElement('style');
          focusStyle.textContent = '[data-composer-chip="attachment-inline"] [data-attachment-inline-id]:focus-visible{outline:2px solid var(--dsw-alias-brand-primary, #4d6bfe);outline-offset:2px;border-radius:4px}[data-attachment-inline-settings] textarea:focus-visible,[data-attachment-inline-settings] input:focus-visible,[data-attachment-inline-settings] button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary, #4d6bfe) !important;outline-offset:2px !important}';
          document.head.appendChild(focusStyle);
          cleanups.push(() => document.removeEventListener('paste', onPaste, true));
          cleanups.push(() => document.removeEventListener('dragover', onDragOver, true));
          cleanups.push(() => document.removeEventListener('drop', onDrop, true));
          cleanups.push(() => document.removeEventListener('contextmenu', onContextMenu, true));
          cleanups.push(() => document.removeEventListener('keydown', onChipKeyDown, true));
          cleanups.push(() => document.removeEventListener('mouseover', onMouseOver, true));
          cleanups.push(() => document.removeEventListener('mouseout', onMouseOut, true));
          cleanups.push(() => document.removeEventListener('mouseleave', hideHover, true));
          cleanups.push(() => window.removeEventListener('scroll', onScroll, true));
          cleanups.push(() => window.removeEventListener('resize', onResize, true));
          cleanups.push(() => { if (focusStyle.parentNode) focusStyle.parentNode.removeChild(focusStyle); });

          timers.push(setTimeout(recoverFromDom, 0));
          timers.push(setTimeout(recoverFromDom, 500));

          return () => {
            for (const timer of timers) clearTimeout(timer);
            for (const cleanup of cleanups) { try { cleanup(); } catch {} }
            for (const entry of Array.from(watched.values())) { try { entry.dispose(); } catch {} }
            watched.clear();
            hideHover();
            closeInlineMenu();
            closePreview();
            if (typeof disposeSource === 'function') { try { disposeSource(); } catch {} }
            try { restoreSend(); } catch {}
            try { restoreFactory(); } catch {}
            if (sentOpenPreviewHook === onSentOpenPreview) sentOpenPreviewHook = null;
            if (sentInfoChangedHook === onSentInfoChanged) sentInfoChangedHook = null;
            if (sentInfoRemovedHook === onSentInfoRemoved) sentInfoRemovedHook = null;
            disconnectConfigForm();
            tracked.clear();
            inlineInfo.clear();
            sentInfo.clear();
          };
        }, HOOK_LABEL + ': client');
      },
    };
  },
});
