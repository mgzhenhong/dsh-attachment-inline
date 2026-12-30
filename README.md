# 行内附件（dsh-attachment-inline）

**简体中文** | [English](https://github.com/mgzhenhong/dsh-attachment-inline/blob/main/README.en.md)

适用于 DeepSeek Harness Web 客户端的行内附件插件：在输入框的光标位置粘贴或拖入图片、文件和大段文本，以行内占位符的形式混排在文字中。图形界面中的名称为“行内附件”。

![输入框中的行内图片占位符](assets/composer-inline.png)

## 功能

- **按光标位置插入**：在输入框文字中间粘贴图片或拖入文件时，占位符会出现在光标/落点处，而不是输入框上方的附件栏，也不会被挪到消息末尾。
- **行内占位符**：图片显示图片图标与名称，普通文件显示文档图标与文件名，大段粘贴文本显示“粘贴文本-N”。占位符是原子节点，方向键整体跨过，退格整体删除。
- **顺序命名且不回退**：粘贴的剪贴板位图命名为“粘贴图片-N”，大段粘贴文本命名为“粘贴文本-N”。N 是本次输入内的累加序号，删除占位符不会回退，发送成功后重新从 1 开始。从资源管理器复制/拖入的真实图片文件保留原文件名。
- **悬停预览**：鼠标移到占位符上会显示固定尺寸的预览浮层，不挤动布局。图片显示缩略图，文本文件显示正文，普通文件显示文件名、类型和大小。
- **点击查看**：图片可在查看器中打开原图；文本类文件可查看正文；其他文件可打开或下载。粘贴文本占位符可预览不受长度限制的全文，右键可选择“展开为普通文本”。
- **已发送消息的紧凑显示**：发送后的用户气泡仍保持文字与附件的原始顺序，但图片和文件显示为“图片-N / 文件-N”行内占位符，不再撑高文字行。图片悬停显示缩略图并支持点击看原图，文件悬停显示原文件名、类型和大小。
- **可配置的图片/文本识别规则**：支持后缀、MIME、通配符和多行注释；默认规则包含 `ico` 图片与 `php` 文本预览。
- **可调的文本预览长度**：文本文件预览默认最多读取 220 KB，超出时显示截断提示并保留纵向滚动条；粘贴文本的全文预览不受此限制。
- **大段粘贴文本折叠**：默认开启，达到 100 字符的纯文本粘贴会折叠为“粘贴文本-N”占位符；发送时仍按原文发送。可在设置中关闭或调整阈值。
- **深色/浅色主题适配**：预览浮层、查看器和设置控件跟随 DSH 主题。

## 截图

### 1. 输入框内联占位符

![输入框中的行内图片占位符](assets/composer-inline.png)

### 2. 悬停缩略图

![悬停在行内图片占位符上显示缩略图](assets/hover-preview.png)

### 3. 已发送消息中的行内占位符

![已发送消息中的“图片-1”行内占位符](assets/sent-placeholder.png)

### 4. 点击占位符查看原图

![原图查看器](assets/original-preview.png)

### 5. 大段粘贴文本折叠与展开

![占位符右键菜单“展开为普通文本”](assets/text-fold-menu.png)

![展开后的普通文本](assets/text-fold-expanded.png)

## 安装

在 DeepSeek Harness 的插件页面安装 npm 包：

```text
@mgzhenhong/dsh-attachment-inline
```

也可以从 GitHub 仓库安装：

```text
https://github.com/mgzhenhong/dsh-attachment-inline
```

要求 DSH Web 客户端版本满足 `^0.4.0-rc.2`（见 `package.json` 的 `engines.dsh`）。插件只影响 Web 客户端的输入框和用户消息展示，不会改变助手消息或其他客户端。

## 使用

### 粘贴与拖入

- 在输入框中按 `Ctrl+V` / `Cmd+V`：剪贴板中的位图会成为“粘贴图片-N”行内占位符；从资源管理器复制的真实图片文件和其他文件保留原文件名。
- 在输入框中按 `Ctrl+V` / `Cmd+V` 粘贴纯文本：达到阈值时折叠为“粘贴文本-N”占位符，否则照常作为普通文本输入。
- 将一个或多个图片/文件从资源管理器拖到输入框中：占位符插入到鼠标落点所在的光标位置。
- 同时包含纯文本和文件的混合剪贴板内容会交给 DSH 内置输入框处理（进入其附件栏）；大段文本折叠只处理纯文本粘贴。

### 占位符交互

| 操作 | 效果 |
| --- | --- |
| 鼠标悬停 | 显示缩略图或文本/文件信息浮层，不改变输入框布局 |
| 单击图片占位符或悬停缩略图 | 等比例查看原图 |
| 单击文本类文件 | 尝试读取文件正文（受文本预览长度限制） |
| 单击“粘贴文本-N” | 查看完整粘贴文本（无长度限制） |
| 右键“粘贴文本-N” | “展开为普通文本” |
| 键盘聚焦占位符后按 `Enter` / `Space` | 打开对应预览 |
| `Esc` 或点击遮罩 | 关闭查看器 |

发送消息后，图片和文件在对话气泡中仍按原始顺序显示，但使用紧凑的“图片-N / 文件-N”占位符；图片悬停显示缩略图，点击可查看原图；文件悬停显示原文件名、扩展名和大小，点击查看文件信息。

## 设置

打开 DSH **设置 → 行内附件**，可以调整以下选项。设置由 DSH 配置系统保存。

- **图片预览规则**
- **文本预览规则**
- **文本预览长度**（KB，默认 220，范围 1–102400）
- **大段粘贴文本折叠开关**（默认开启）
- **长度阈值**（字符，默认 100）

规则文本框支持：

- 一行一个或多个规则，也支持用换行、半角逗号或分号分隔多个规则；空行忽略。
- 后缀写法：`png`、`.png`、`*.png`、`ext:png`
- MIME 写法：`image/*`、`text/plain`、`mime:text/plain`
- 注释：以 `#` 或 `//` 开头的整行不生效，行尾的 `# ...` 也是注释。
- 同一后缀或 MIME 同时配置在图片和文本规则中时，**优先按图片预览**。
- 标题右侧在内容与默认值不同时显示 `* 用户已自定义`；旁边的“恢复默认”只恢复当前文本框为默认内容，点击“保存”后生效。
- 页面底部“全部恢复默认”会清空已保存的配置并立即恢复默认值（操作前会确认）。

默认规则：

```text
# 图片文件后缀
png, jpg, jpeg, gif, webp, bmp, svg, ico

# 图片 MIME
image/*

# 文本文件后缀
txt, text, log
md, markdown
json, jsonl, xml, yml, yaml, toml, ini, cfg, conf, config
js, ts, tsx, jsx, css, html, htm, vue, xaml
py, java, cs, c, h, cpp, hpp, go, rs, lua, sh, ps1, bat, cmd, sql, php, inc
csproj, sln, slnx
csv, tsv

# 文本 MIME
text/*
application/json
application/xml
application/x-yaml
application/x-httpd-php
application/x-javascript
application/x-php
```

如果旧版本保存的是未被用户修改过的旧版默认规则，插件会自动迁移到新版默认规则，不会显示为“用户已自定义”。

## 权限与数据处理

- 插件在浏览器本地处理剪贴板、拖放、文件读取和预览；不会主动向外发起网络请求。
- 发送消息时，图片和文件附件会随消息交给 DSH 的会话/上传流程，之后由 DSH 按当前模型配置发送给所选模型；文件是否上传以及如何呈现由 DSH 决定。
- 输入框中保留的是对当前草稿附件的引用；关闭或刷新页面后，草稿中旧的占位符可能失效，需要删除后重新粘贴。
- 已发送消息里的普通文件附件受 DSH 客户端接口限制，浏览器无法再次读取其正文，只能显示占位符、文件信息和信息弹层；已发送图片仍可悬停预览缩略图并查看原图。

## 已知限制

- 同时包含纯文本和文件的混合剪贴板内容走 DSH 内置附件栏，不做行内拆分。
- 浏览器粘贴事件不会暴露 Windows 原生剪贴板格式（文件列表还是位图）。插件区分“复制的图片文件”和“复制的位图”时，仅在单个图片不带 `text/uri-list`、文件名是浏览器生成的通用名（如 `image.png`、`blob.png`）且 `lastModified` 不是旧时间时，才按剪贴板位图处理。恰好名为 `image.png` 且在最近 10 秒内修改过的磁盘文件仍可能被误判为剪贴板位图。
- 等待发送队列（Agent 处理中再次发送）里的消息由 DSH 原生界面管理；带图片或文件的消息只能删除、不能编辑，这是 DSH 当前仅支持编辑纯文本队列消息的限制，不是本插件添加的限制。
- 普通文件预览长度可配置，但粘贴文本全量预览不受 KB 限制。

## 开发

仓库内是运行所需的纯 JavaScript 产物，不需要构建：

```text
index.js                 Host 端配置 schema
client.js                Web 客户端模块（输入框、渲染、设置页、预览）
cordis.patch.yml         DSH 插件注册补丁
locale/                  界面文案（en / zh）
docs/                    设计、开发与发布文档，以及插件详情（DESIGN.md / DEVELOPMENT-AND-RELEASE.md / DETAIL*.md）
assets/                  README 与市场展示截图（已脱敏），以及市场用 PNG 图标 icon-180.png
screenshots.json         插件市场截图清单
icon.svg                 插件源图标（市场条目请使用 assets/icon-180.png）
```

本地检查：

```powershell
node --check index.js
node --check client.js
npm pack --dry-run
```

## 发布（GitHub Actions）

仓库配置了 [`.github/workflows/publish.yml`](.github/workflows/publish.yml)：推送形如 `vX.Y.Z` 的版本 tag 时，GitHub Actions 会校验 tag 与 `package.json` 的 `version` 完全一致，执行语法与打包检查，然后通过 npm Trusted Publishing（OIDC，无需 `NPM_TOKEN`）发布到 npm。普通分支 push 不会发布；同一版本若已存在于 npm，工作流会跳过发布。

首次使用前，请在 npmjs.com 的 `@mgzhenhong/dsh-attachment-inline` 页面进入 **Settings → Trusted publishing**，添加 GitHub Actions：

- Organization or user：`mgzhenhong`
- Repository：`dsh-attachment-inline`
- Workflow filename：`publish.yml`
- Environment name：留空
- Allowed actions：勾选 `Allow npm publish`

发布新版本（以 `1.3.5` 为例）：

```powershell
npm version patch -m "Release v%s"
git push origin main
git push origin v1.3.5
```

按改动范围把 `patch` 换成 `minor` 或 `major`。tag（去掉前缀 `v`）必须与 `package.json` 的 `version` 一致；不要手动执行 `npm publish`。

## 许可证

[MIT](LICENSE) © mgzhenhong

## English

Read the full English documentation in [README.en.md](https://github.com/mgzhenhong/dsh-attachment-inline/blob/main/README.en.md).
