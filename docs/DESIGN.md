# 行内附件（dsh-attachment-inline）设计文档

本文档说明插件的目标、整体架构、关键数据结构、消息协议与实现取舍。它面向需要修改或审查 `client.js`、`index.js` 及预览/设置页的开发者。

> 适用版本：1.3.4+。实现细节以仓库中的 `client.js`、`index.js` 为准；用户向说明见 [README](../README.md)、[README.en.md](../README.en.md) 以及插件详情 [DETAIL.zh.md](DETAIL.zh.md)、[DETAIL.md](DETAIL.md)。

## 1. 背景与目标

DSH Web 客户的输入框默认把粘贴或拖入的附件放在输入框上方的附件栏中，附件不会跟随文字出现。插件希望在**不改动 DSH 源码**的前提下，让用户像使用 WorkBuddy 一样，在光标处引用附件。

插件提供：

1. 在输入框光标位置粘贴/拖入图片、普通文件，显示为可随文字换行的原子占位符（chip）。
2. 拖动、粘贴多文件时按顺序插入多个占位符。
3. 大段纯文本粘贴可选折叠为“粘贴文本-N”占位符，避免草稿被长文本淹没；发送时仍发送全文。
4. 占位符悬停预览（图片缩略图、文本全文、文件信息）、点击查看原图或文本预览。
5. 已发送用户消息按原始顺序展示文字与行内附件，已发送图片显示为 `图片-N` / `Image-N` 占位符，仍可悬停、点击看原图。
6. 可配置的图片/文本预览规则、文本预览长度 KB、长文本折叠开关与阈值，支持恢复默认值。

### 非目标

- 不改变助手消息的渲染。
- 不支持在输入框内拆分同时包含纯文本与文件的混合剪贴板内容；这类内容交给 DSH 内置附件栏。
- 不改变 DSH 上传、模型供应商对附件内容的理解方式；插件只负责在正确位置引用附件并构造有序消息内容。
- 不尝试编辑处于“等待发送队列”的带附件消息。该队列由 DSH 原生 UI 管理，当前仅支持编辑纯文本消息。

## 2. 总体架构

插件有两个入口，均为纯 JavaScript，无构建步骤：

| 文件 | 运行位置 | 职责 |
| --- | --- | --- |
| `index.js` | DSH Host（Node） | 导出 `Config` schema，向 DSH 暴露配置命名空间及默认值；`apply()` 为空实现 |
| `client.js` | DSH Web 客户端 | 全部交互行为：输入触发器、粘贴/拖拽、占位符预览、设置页 UI、发送包装、已发送消息渲染 |
| `cordis.patch.yml` | DSH 插件注册 | 以 `dsh-attachment-inline` 为 id 注册 npm 包名 |
| `locale/*.json` | DSH 插件展示 | 中英文插件名、简介与详情 |
| `docs/DETAIL*.md` | 插件详情/市场 | 用户文档 |
| `assets/` + `screenshots.json` | README/市场 | 展示截图清单 |

```text
DSH Host
  └─ index.js  -> Config schema -> DSH settings / configForms 命名空间
                                     │
DSH Web 客户端                        ▼
  ├─ slots: input.reference.icon, settings.section(+icon)
  ├─ sessions / conversation / conversation.input
  ├─ inputTriggers.registerSource('attachment-inline')
  ├─ document 捕获阶段事件: paste, dragover, drop, contextmenu, keydown, mouse*
  ├─ ConversationController.prototype.sendSession 包装
  ├─ conversation.chat.user.content slot factory 包装
  └─ 自建 DOM：悬停卡片、图片/文本/文件预览、右键菜单
```

### 2.1 为什么采用这种结构

- DSH Web 输入框的编辑器节点和 `InputTriggerSource` 机制允许外部插入带 `ref` 的引用节点，但不提供“在光标处插入自定义附件卡片”的公开 API。
- 因此图片/文件仍通过 DSH 的 `createDrafts` 创建草稿附件，借助 `shell.addFiles` 插入 `ReferenceChipNode` 占位符，再移除原生附件栏卡片；文本折叠则用合成引用节点实现。
- 发送时解析占位符 token，将文字、图片、文件按原顺序组装为 `PromptContentPart[]`，交给 `session.prompt`。
- 已发送消息通过 DSH 的 slot factory 包装，根据隐藏标记把正文拆回文字段与附件占位符。

这种方案依赖少量 DSH 内部接口，升级 DSH 时需要重点回归（见 [DEVELOPMENT-AND-RELEASE.md](DEVELOPMENT-AND-RELEASE.md)）。

## 3. 关键数据结构

### 3.1 草稿侧：引用与占位符

DSH 的引用节点（`ReferenceChipNode`）保存一个引用对象，插件使用：

```js
{
  source: 'attachment-inline',
  ref: '<attachmentId 或 pasted-N-session>',
  label: '粘贴图片-N' | 'Pasted image-N' | '原文件名' | '粘贴文本-N',
  appearance: 'file',
  clipboardText: '[[inline-attachment:<ref>]]',
}
```

- `ref` 有两种命名空间：
  - **DSH 附件 ID**：图片与普通文件由 `conversation.createDrafts(...)` 生成并管理。
  - **粘贴文本 ID**：形如 `pasted-N-<sessionId>`，仅存在于客户端 `inlineInfo`，不是 DSH 附件。
- 输入框的可编辑文本里以 token 形式存在：

```text
[[inline-attachment:<ref>]]
```

- token 正则：`/\[\[inline-attachment:([0-9a-zA-Z_-]+)\]\]/g`。
- `ReferenceChipNode` 是原子节点：方向键整个跨过，Backspace 整体删除。

### 3.2 客户端运行时状态

| 名称 | 作用 |
| --- | --- |
| `inlineInfo: Map<id, info>` | 当前草稿内占位符的显示/预览信息：名称、原名、大小、类型、预览 URL、是否贴图、`File` 对象、粘贴文本全文等 |
| `tracked: Map<id, {sessionId, pasted}>` | 占位符归属的会话及类型，用于发送清理与对象 URL 回收 |
| `watched: Map<shell, {sessionId, unsub, timer, ...}>` | 监听每个已发现的 DSH shell.state，做占位符对账 |
| `orphanTimers` | chip 从 DOM 暂时消失后的 400ms 宽限计时器，避免焦点/重绘瞬间误删信息 |
| `imageCounters / textCounters: Map<sessionId, number>` | 每个会话内粘图、折叠文本的递增序号 |
| `sentInfo / sentSeq` | 已发送消息占位符对应的 image/file 元数据及稳定 key |
| `settings / compiledRules` | 解析后的实时设置和编译规则 |
| `preview / hover / menu` | 当前预览弹层、悬停卡片、右键菜单 DOM 状态 |

### 3.3 已发送消息协议：隐藏标记

为了在发送后还原行内顺序，`sendInline` 在发给 DSH 的文本中插入两个不可见分隔符：

- `START_MARK = U+2064`：仅当消息中存在**至少一个非粘贴文本的行内附件**时，附加在第一个正文文本段开头。
- `ATTACH_MARK = U+2063`：每个非粘贴文本行内附件紧前的文本段末尾附加一个。

发送成功前所有正文来源都会经过：

```js
text.split(START_MARK).join('').split(ATTACH_MARK).join('')
```

因此用户可见内容、模型收到的文本不应包含这两个控制字符。

若消息只有行内图片/文件，正文结构是：

```text
START_MARK + 段0 + ATTACH_MARK, 附件0, 段1 + ATTACH_MARK, 附件1, 段2
```

若消息同时有 DSH 原生附件栏附件（如混合剪贴板 / 发送时仍留在附件栏的文件），它们始终排在 `content.attachments` 前面；`InlineUserContent` 用 `railCount = attachments.length - inlineCount` 区分前 `railCount` 个为原生附件，其余为行内占位符。

如果消息只包含“粘贴文本”折叠占位符而没有行内图片/文件，则不会添加 `START_MARK`，已发送消息按原生文本气泡全文显示（发送内容中粘贴文本已展开为完整文本）。

## 4. 核心流程

### 4.1 粘贴与拖放

1. 在 `document` 捕获阶段处理 `paste` / `dragover` / `drop`。
2. `findCard(target)` 通过 `[data-composer-card]` 找到输入框；`shellForCard` 用 `data-composer-session` → `sessions.binding(sessionId)` → `conversation.input.shellFor(binding)` 获得会话与 shell。
3. **粘贴**：
   - `collectFiles(dt)` 汇总 `dt.files` 或 `dt.items` 中的文件。
   - 没有文件：若开启长文本折叠且文本按 Unicode 码点计数达到阈值，调用 `preventDefault` 并 `insertPastedText`。
   - 同时有文件和可见文本：**不拦截**，交给 DSH 原生附件栏处理。
   - 只有文件：调用 `preventDefault` 后 `insertFiles(card, files, 'paste', isClipboardImagePaste(dt, files))`。
4. **拖放**：
   - `dragover` 阻止默认行为；
   - `drop` 根据鼠标坐标用 `elementFromPoint` 定位输入框，`placeCaretAtPoint` 把光标放到落点，经过下一次绘制（双 `requestAnimationFrame` + 60ms 定时器兜底，兼容无 rAF 的重绘节流或后台测试环境）后调用 `insertFiles(..., 'drop', false)`。
5. `insertFiles` 调用 `conversation.createDrafts(sessionId, files, true)`；
   - 根据规则判定 `previewKind`（图片/文本/普通文件）；
   - 只有**粘贴且被识别为剪贴板位图**的图片重命名为 `粘贴图片-N` / `Pasted image-N`；Explorer 复制的文件、拖入文件保留原名；
   - 记录 `inlineInfo`、构建引用，先 `shell.addFiles(refs, ids)` 成功后再 `shell.removeAttachment(id)` 移除原生附件栏卡片；失败时回滚本次序号并释放草稿附件。
6. `insertPastedText` 不创建 DSH 附件，只生成 `pasted-N-<session>` 合成 ID 并调用 `shell.addReferences([ref])`；失败回滚文本计数器。
7. **选区替换**：DSH 的 `shell.addFiles` / `shell.addReferences` 只会把引用插入到当前选区之后，不会替换选区。因此二者在插入前都先经过 `clearSelectedDraftRange(shell)`：用 `shell.draftEditor.caretSpan()` 读取当前选区，若 `span.end > span.start` 则调用 `shell.draftEditor.replaceText({ start: span.start, end: span.end }, '')` 清空选中内容；折叠光标或没有 `caretSpan` 时保持原行为。shell 明确不可插入（`canInsertReferences() === false`）、选区读取/替换失败时不插入，并沿用原有的序号回退与草稿附件释放逻辑。这样全选后粘贴会清空整个草稿再插入，普通光标位置仍是在光标处插入。

#### 置灰/布局说明

- 插入占位符后输入框高度由文本行自然撑开，chip 随文字换行。
- 悬停卡片、预览弹层、右键菜单均为 `document.body` 下的 `position: fixed` 自建 DOM，不占用编辑器布局空间。

### 4.2 位图与图片文件的识别

浏览器 `paste` 事件无法直接区分 Windows 剪贴板里是位图还是文件列表。插件采用启发式 `isClipboardImagePaste(dt, files)`：

- 必须是单个图片文件；
- 不含 `text/uri-list` 条目（Explorer 复制文件通常带该类型）；
- `dt.items` 中不能出现非图片类型的文件项；
- 文件名为空，或匹配浏览器生成的占位名 `image` / `blob`（可带常见图片扩展名）；
- 若存在文件名，其 `lastModified` 距当前不超过 10 秒。

仍存在的误判：真实磁盘图片恰好名为 `image.png` / `blob.png` 且最近 10 秒内修改过时，可能被识别为剪贴板位图，显示为“粘贴图片-N”而非原文件名。该限制已记录在 README 与详情文档。

### 4.3 序号规则

- 图片：`imageCounters`，每个会话独立；成功插入一个 `粘贴图片-N` 后递增。
- 折叠文本：`textCounters`，每个会话独立；成功插入一个 `粘贴文本-N` 后递增。
- 插入失败（如 `createDrafts`/`addFiles`/`addReferences` 异常）时才回滚候选序号。
- **删除占位符不回退计数器**：`reconcileShell` 的 400ms 孤儿检测只 `forgetInline` / `releaseDraftAttachment`，不修改计数器。因此删掉 `粘贴图片-2` 后下次粘贴仍为 `粘贴图片-3`。
- **发送成功才重置**：`sendInline` 收到 `result.ok === true` 后删除该 session 的两个计数器；发送失败/被拒绝时保留。
- 已发送消息中的 `图片-N` / `文件-N` 是消息内展示序号，从 1 开始，与草稿里的 `粘贴图片-N` 无关。

### 4.4 删除、切换与对账

- `ensureShellWatch` 订阅 shell.state；`reconcileShell` 比较 snapshot.occurrences 与 `inlineInfo`。
- 占位符消失不会立刻清理，而是等 400ms 再确认，避免输入框重渲染、失焦或设置保存引发的短暂误删。
- 真正移除后回收 `ownedUrl`，并关闭对应 hover/preview。
- 草稿附件对应的原生 `attachmentId` 仍属于 DSH 草稿；窗口关闭/刷新后旧的 token 可能失效，此时需删除占位符重新粘贴（README 已说明）。

### 4.5 发送链路

入口是对 `ConversationController.prototype.sendSession` 的包装（若原型上找不到再退回实例方法）：

```text
wrappedSendSession(session, text, attachmentIds, mode, signal, accept)
```

1. 若 `text` 不含 `[[inline-attachment:`，直接调用原方法；成功后清理该会话计数器。
2. 含 token 时走 `sendInline`：
   - 解析所有 token 得到 `segments` 与 `inlineIds`；
   - `pasted-*` 的 ID 在 `inlineInfo` 中必须存在全文，否则提示用户删除后重贴；
   - `uniqueIds = rail attachmentIds + 非粘贴 inlineIds`，通过 `conversation.resolveDraftAttachments(uniqueIds)` 解析附件描述符；缺失则抛出失效错误；
3. **构造内容**：
   - 先推入原生 rail 附件的 parts（顺序与 `attachmentIds` 一致）；
   - 再按 `inlineIds` 顺序逐段拼装：
     - 纯“粘贴文本”占位符：先推清理后的正文段（`type:'text'`），随后推**完整原文**（`type:'text'`），不截断、不附加隐藏标记；
     - 图片/普通文件占位符：推清理后正文段（可能带 `START_MARK` 与 `ATTACH_MARK`），随后推附件 part。
   - 图片 part 由 `conversation.serializeDraftAttachments([id])` 生成；普通文件/已上传文件由 DSH 上传 receipt 生成 `{type:'file', receiptId}`；
   - 行内普通文件必须已上传完成；仍在上传时抛“文件仍在上传，请稍候再发送”，上传失败抛“文件上传失败，请移除后重试”。
4. `await session.prompt(content, mode, signal)`；
5. 若 `result.ok === true`：
   - 执行 `accept()`（try/catch 仅告警）；
   - `forgetInline` 所有行内 ID；
   - `releaseDraftAttachment` 所有 `uniqueIds`（避免重复上传）；
   - 删除该 session 的图片/文本计数器；
   - 返回 `{kind:'success'}`。
6. 否则返回 `{kind:'error'}`，不释放、不重置。
7. 包装函数捕获异常记录 `[dsh-attachment-inline] send failed` 后重抛，让 DSH 按原有逻辑提示失败。

**关键约束**：`content` 中图片/文件与文字的相对顺序必须与草稿一致；隐藏标记只用于已发送消息渲染，绝不能进入模型文本。

### 4.6 已发送消息渲染

`patchFactory` 包装 DSH slot factory `conversation.chat.user.content`，用 `InlineWrappedUserContent` 调原组件 `Original`：

- 只处理 `content.text` 以 `START_MARK` 开头且能解析出至少一个行内附件的消息；否则直接渲染 `Original`。
- 解析：`segments = rest.split(ATTACH_MARK)`，`inlineCount = segments.length - 1`；要求 `1 <= inlineCount <= attachments.length`。
- 前 `railCount` 个附件仍按 DSH 原样渲染在气泡上方；行内附件的顺序对应后续附件数组。
- 正文段通过 `renderFactorySlot('conversation.user.text', ...)` 渲染；段间插入 `SentInlineAttachment`：
  - 图片：占位符显示 `图片-N` / `Image-N`，悬停从 `loadImage(imageRef)` 懒加载缩略图，点击打开原图预览；
  - 普通文件：显示 `文件-N` / `File-N`，仅保留名称、扩展名、大小等元数据；DSH 客户端公开 API 在发送后不再提供普通文件内容，因此仅显示信息弹层，不能再读取正文。
- `extraBlocks`（details）与 `referenceLabels` 由 DSH 原逻辑或插件补充展示，保持兼容回退。
- 若工厂/插槽形状不符合预期，总是回退 `Original`，避免 UI 崩溃。

### 4.7 悬停与预览

- `showHoverForChip`：根据 chip 或内部 icon 的 `data-attachment-inline` / `data-attachment-inline-id` 找 `inlineInfo`。固定卡片 220×150 px，显示在 chip 下方（空间不足翻到上方）。
  - 图片：`object-fit: contain` 的缩略图；
  - 普通文件：文件图标、原名（最多两行截断）与“扩展名 大小”；
  - 粘贴文本：等宽字体 `pre-wrap` 全文，可滚动；不受 KB 限制。
- 鼠标离开 chip 后 240ms 隐藏，移入卡片会取消隐藏，方便点击；点击卡片或 chip 调 `openPreview(id)`。
- `openPreview` 创建 `#dsh-attachment-inline-preview`（`role=dialog`、`aria-modal=true`），挂载到 `body`，`z-index:2147483600`：
  - 图片/已发送原图：`max-width:86vw; max-height:76vh; object-fit:contain`；
  - 粘贴文本：`pre` 全文 + `overflow:auto; max-height:72vh`；
  - 文本文件：通过 `info.file.slice(0, limitKB * 1024).text()` 读取前 N KB，超出显示截断提示并保留纵向滚动条；
  - 普通文件：草稿内可下载/打开（`URL.createObjectURL`）；已发送文件只显示说明信息；
  - 支持 `Esc`、点击遮罩、关闭按钮；打开时记忆并恢复焦点，Tab 焦点循环；关闭时清理所有创建的对象 URL。
- 右键“展开为普通文本”（`expandPastedText`）：调用 `shell.draftEditor.replaceText({start,end}, info.text)` 将占位符原地替换为纯文本，使用 `chipOffsetInShell` 计算 Lexical offset；只作用于折叠文本占位符。

### 4.8 设置页与规则引擎

**Host schema**（`index.js`）：五个字段全部 `.volatile()`，以便运行中更新到客户端：

| 字段 | 默认 | 范围/说明 |
| --- | --- | --- |
| `imagePreviewRules` | 多行文本：`png, jpg, jpeg, gif, webp, bmp, svg, ico` + `image/*` | 图片后缀/MIME，支持注释与分组 |
| `textPreviewRules` | 多行文本：txt/md/源码/php 等 + `text/*`、JSON/XML/YAML/PHP 等 MIME | 文本后缀/MIME |
| `textPreviewLimitKb` | `220` | 1..102400，整数（运行时取整） |
| `longPasteEnabled` | `true` | 是否折叠长纯文本粘贴 |
| `longPasteThreshold` | `100` | 1..10000000，字符（按 Unicode 码点计数） |

**规则语法**（`parsePreviewRules`）：

- 按 `\r?\n` 拆行；空行、以 `#` 或 `//` 开头的整行忽略；行内 `#` 后视为注释。
- 每个非注释行按空白、`,`、`;` 分词，全部转小写。
- 后缀写法：`png`、`.png`、`*.png`、`ext:png`；统一存储为不带点的后缀。
- MIME 写法：`text/plain`、`image/*`（含 `/` 或 `mime:` 前缀）。
- 匹配顺序：`previewKindFor` 先匹配图片规则，再匹配文本规则，否则普通文件；同一后缀/MIME 同时配置时**图片优先**（`compilePreviewRules` 计算 overlap 供 UI 提示）。
- MIME 通配 `type/*` 以前缀匹配；实际文件 `file.type` 先去掉 `;` 参数再比较。
- 未识别 token 不进入规则，设置页保存前由 `validateDraft` 报告错误。

**设置 UI**（`ConfigPage`，注册于 `settings.section`）：

- 通过 `configForms.describe().getSnapshot().view.namespaces` **动态发现**命名空间：完全等于 `dsh-attachment-inline`，或以 `:dsh-attachment-inline` / `/dsh-attachment-inline` 结尾。不能硬编码带前缀的 key。
- 监听 snapshot 更新本地 settings；未保存时保留草稿，离开页面有 `beforeunload` 提示。
- 文本框修改后标题旁显示 `* 用户已自定义` / `* User customized`；每框“恢复默认”只重置草稿，仍需点“保存”。
- “全部恢复默认”需确认，并对五个字段执行 unset（不保留旧自定义值）。
- 服务不可用/只读时禁用编辑；保存/恢复默认通过表单变更 API 提交（优先 `set`/`unset` 或等价 `mutate` 操作）。
- 旧版默认迁移：`settingsFromValue` 把规则集合与当前默认（忽略注释差异）或 v1.2.0 旧默认比较；相等则规范成当前默认文本，避免被误判为自定义。

**客户端默认值与 Host schema 默认值必须保持一致**（两文件各自维护一份字符串）；新增默认后缀要同时改两处、`docs/DETAIL*.md`、`README*.md`。

## 5. 安全、隐私与数据处理

- 所有剪贴板、拖放、文本读取、图片预览都在浏览器本地完成；插件不发起网络请求。
- 附件只交给 DSH 既有会话/上传流程；模型是否能看到、以何种形式看到由 DSH 与模型配置决定。
- 存储的限制：插件不自行持久化附件内容；`inlineInfo` 随页面生命周期；草稿引用失效需重新粘贴。
- 设置数据由 DSH `configForms` 保存（五字段），不含用户文件内容。
- README/市场截图属于公开资产：必须使用脱敏后的截图（不要出现工作区名称、侧栏会话、用户名/头像、本地路径）。当前 `assets/*.png` 已脱敏：两张 750×451 的标签改为“示例工作区”，四张 1440×1000 的完整界面裁掉左侧栏并覆盖右上角“环境”卡。**不要用未脱敏截图覆盖。**

## 6. 限制与取舍

| 限制 | 原因/取舍 |
| --- | --- |
| 混合剪贴板（文本 + 文件）走原生附件栏 | 浏览器事件无法安全地把用户可见文本与附件拆分而不改变语义；保持 DSH 行为最稳妥 |
| 已发送普通文件不能预览正文 | DSH 客户端在发送后不向浏览器暴露普通文件内容，仅保留图片引用可加载 |
| 队列消息带附件不可编辑 | DSH 原生队列仅支持纯文本编辑；插件不接管队列 UI |
| Explorer `image.png` 10 秒内可能误判 | 浏览器 paste 不暴露原生格式，只能启发式；优先保证“复制位图/截图”体验 |
| 长粘贴折叠可关闭；折叠阈值仅纯文本 | 混合粘贴与文件不受阈值影响 |
| 依赖 DSH 内部接口（slot factory、shell、Lexical range 替换） | DSH 尚无完整公开插件 API；升级 DSH 后必须回归并保持回退路径 |
| 已发送图片/文件编号在消息内从 1 起 | 与草稿期 `粘贴图片-N` 的会话序号解耦，保证历史消息展示稳定 |

## 7. 实现索引（`client.js`）

| 关注点 | 关键函数/常量 |
| --- | --- |
| 常量与默认值 | `SOURCE`、`TOKEN_PREFIX/TOKEN_RE`、`START_MARK/ATTACH_MARK`、`DEFAULT_*`、`LEGACY_DEFAULT_*` |
| 规则 | `parsePreviewRules`、`compilePreviewRules`、`matchesPreviewRules`、`previewKindFor` |
| 设置 | `settingsFromValue`、`draftFromSettings`、`bindConfigForm`、`applyConfigSnapshot`、`ConfigPage` |
| 卡片与 shell | `findCard`、`shellForCard`、`ensureShellWatch`、`reconcileShell` |
| 插入 | `onPaste`、`onDrop`、`insertFiles`、`insertPastedText`、`isClipboardImagePaste`、`nextPastedImageNumber` |
| 悬停/预览 | `showHoverForChip`、`createFileHoverContent`、`createPastedHoverContent`、`openPreview`、`closePreview`、`expandPastedText` |
| 发送 | `patchSend`、`wrappedSendSession`、`sendInline`、`partFor`、`cleanText` |
| 已发送渲染 | `patchFactory`、`InlineWrappedUserContent`、`SentInlineAttachment`、`loadImage` |
| 生命周期 | `apply`、`restore`、`cleanup` |

> 修改前请先读 [DEVELOPMENT-AND-RELEASE.md](DEVELOPMENT-AND-RELEASE.md) 与根目录 [AGENTS.md](../AGENTS.md)。
