import Schema from '@deepseek-ai/schemastery';

/**
 * Host half of the dsh-attachment-inline bundle.
 * The Web client module owns the editor integration, rendering and the
 * settings section. This schema exposes the live settings namespace and its
 * defaults; the client reads the resolved values through configForms.
 */
export const DEFAULT_IMAGE_PREVIEW_RULES = [
  '# Image File suffixes / 图片文件后缀',
  'png, jpg, jpeg, gif, webp, bmp, svg, ico',
  '',
  '# Image MIME types / 图片 MIME',
  'image/*',
].join('\n');

export const DEFAULT_TEXT_PREVIEW_RULES = [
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

export const Config = Schema.object({
  imagePreviewRules: Schema.string()
    .default(DEFAULT_IMAGE_PREVIEW_RULES)
    .description('定义识别为图片文件的文件名后缀和 MIME 类型。支持换行、半角逗号或分号分割；空行和以 #、// 开头的注释行会被忽略。')
    .volatile(),
  textPreviewRules: Schema.string()
    .default(DEFAULT_TEXT_PREVIEW_RULES)
    .description('定义识别为文本文件的文件名后缀和 MIME 类型。支持换行、半角逗号或分号分割；空行和以 #、// 开头的注释行会被忽略；同一后缀同时配置为图片和文本时按图片预览。')
    .volatile(),
  textPreviewLimitKb: Schema.number()
    .default(220)
    .min(1)
    .max(102400)
    .description('文本预览最多读取的 KB 数，默认 220。大段粘贴文本的占位预览不受此限制。')
    .volatile(),
  longPasteEnabled: Schema.boolean()
    .default(true)
    .description('是否把达到阈值的大段纯文本粘贴折叠为按序命名的“粘贴文本-N”行内占位符，默认开启。')
    .volatile(),
  longPasteThreshold: Schema.number()
    .default(100)
    .min(1)
    .max(10000000)
    .description('大段粘贴文本的折叠阈值（字符数），默认 100。')
    .volatile(),
});

export function apply() {}
