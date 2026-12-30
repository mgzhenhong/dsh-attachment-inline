# AGENTS.md — dsh-attachment-inline 后续 AI 接手说明

本文件写给后续接手开发、修 bug、发版或处理插件市场的 AI/维护者。先读本文件，再按需读 `docs/DESIGN.md` 与 `docs/DEVELOPMENT-AND-RELEASE.md`。**不要把本机绝对路径、账号凭据、原始未脱敏截图或本地测试脚本提交进仓库。**

## 项目速览

- 名称：行内附件 / Inline Attachments；中文显示名现在是 **“行内附件”**。
- 仓库：`https://github.com/mgzhenhong/dsh-attachment-inline`（public，默认分支 `main`）。
- npm：`@mgzhenhong/dsh-attachment-inline`（public，MIT，`repository`/`homepage`/`bugs` 已指向 GitHub）。
- 作用：DSH Web 输入框内，在光标处粘贴/拖入图片和文件时显示随文字换行的原子占位符；悬停/点击预览；可选折叠长纯文本；发送后保持文字与附件的行内顺序，并在已发送气泡显示 `图片-N` / `文件-N` 占位符；支持设置图片/文本预览规则、文本预览长度、长粘贴折叠阈值与恢复默认。
- 纯 JavaScript，**无构建**：`client.js` 约 2480 行，单文件；`index.js` 是 Host schema；`cordis.patch.yml` 注册；`locale/` 双语文案；`docs/DETAIL*.md` 插件详情、`docs/DESIGN.md` 设计文档、`docs/DEVELOPMENT-AND-RELEASE.md` 开发与发布文档；`assets/` 脱敏截图及市场用 PNG 图标 `assets/icon-180.png`；`screenshots.json`；`icon.svg` 源图标。
- 版本历史：1.3.0 六项体验增强；1.3.1 设置/文案修复；1.3.2 修复 Explorer 图片文件名识别；1.3.3 英文 README；1.3.4 截图隐私脱敏；1.3.5 补充设计/开发文档与市场用 PNG 图标；后续纯文档/功能按 SemVer 递增。
- 当前 npm 发布走 GitHub Actions + Trusted Publishing（OIDC），工作流 `.github/workflows/publish.yml`，tag `vX.Y.Z` 触发，普通分支 push 不发布。**不要再把 npm token 写入仓库、日志或回复。**

## 快速命令

```powershell
node --check index.js
node --check client.js
Get-ChildItem locale/*.json, screenshots.json | ForEach-Object {
  node -e "JSON.parse(require('fs').readFileSync(process.argv[1], 'utf8'))" $_.FullName
}
git diff --check
npm pack --dry-run
git status --short --branch
```

- 需要运行/回归时，在隔离 DSH profile 加载本包并显式测试（发布未满 24h 的版本，`dsh plugin add` 可能需要指定 `@版本号`）；测试完还原临时 profile 改动、停止临时进程、清理临时文件。
- 发版见 `docs/DEVELOPMENT-AND-RELEASE.md` 第 5 节：通常 `npm version patch -m "Release v%s"` → `git push origin main` → `git push origin v<version>`；tag 必须与 `package.json` 完全一致。
- 推送/发布遇到网络问题先重试并保留真实状态；不要为了“成功”强推或伪造版本。GitHub Actions 首次发布前需在 npmjs 包 Settings → Trusted publishing 配好 `mgzhenhong` / `dsh-attachment-inline` / `publish.yml`。

## 不可破坏的行为约定

1. **原子占位符**：`ReferenceChipNode` 中的 token 是 `[[inline-attachment:<id>]]`；方向键跨过、Backspace 整体删除。`pasted-N-<session>` 是客户端合成 ID，不属于 DSH 附件。
2. **序号语义**：`粘贴图片-N`、`粘贴文本-N` 按会话独立计数；**成功插入后递增，删除不回退，插入失败可回滚，发送成功才重置**。已发送的 `图片-N`/`文件-N` 是每条消息内从 1 开始的展示序号，与草稿计数器解耦。不要把图片序号“修正”为重排。
3. **图片文件命名**：剪贴板位图 → `粘贴图片-N` / `Pasted image-N`；Explorer 复制或拖入的真实图片文件 → 保留原文件名。`isClipboardImagePaste` 仅在 单张图片 + 无 `text/uri-list` + 非图片文件项不存在 + 通用占位名 `image`/`blob` + `lastModified` 距今 ≤10s 时判为位图。已知误判：近 10 秒修改、名为 `image.png` 的真实文件。改启发式需同时更新 README 与 `docs/DETAIL*.md`。
4. **规则解析**：多行、按空白/半角`,`/`;` 分词、`#`/`//` 注释；支持后缀（裸后缀、`.png`、`*.png`、`ext:png`）和 MIME（`text/plain`、`image/*`、`mime:...`）；分类顺序固定 **图片→文本→普通文件，重叠图片优先**。默认规则必须包含 `ico` 图片与 `php` 文本；`index.js` 与 `client.js` 的默认规则字符串需同步（并同步 legacy 迁移与中英文文档）。
5. **设置管线**：namespace 必须通过 `configForms.describe().getSnapshot().view.namespaces` 动态发现（`dsh-attachment-inline` / `*:dsh-attachment-inline` / `*/dsh-attachment-inline`）；Host schema 五字段均 `.volatile()`。设置页支持保存、撤销、单框恢复默认、确认后全部恢复默认；“全部恢复默认”要 unset 五字段。只读/不可用时要禁用编辑，不崩溃。
6. **文本粘贴折叠**：仅纯文本粘贴（无文件）；按 Unicode 码点长度 ≥ `longPasteThreshold`；默认开启、阈值 100。占位符 `粘贴文本-N`；悬停/点击预览为全文、**不受 `textPreviewLimitKb` 限制**；右键“展开为普通文本”原地替换为全文；发送时发出完整原文（不截断），只含粘贴文本的消息不添加隐藏标记，按正常文本显示。普通文本文件预览仍受 KB 限制（默认 220，1–102400），超出保留滚动条+截断提示。
7. **混合粘贴不拆**：同时含可见纯文本与文件的剪贴板内容交给 DSH 原生附件栏；不要试图在 paste 事件里拆开。
8. **发送顺序与清理**：`sendInline` 先 rail 附件、再按 token 顺序穿插正文/附件；`START_MARK=U+2064` 仅当存在非粘贴行内附件时置于首个正文段前，`ATTACH_MARK=U+2063` 每个非粘贴行内附件前一个；两者绝不可进入模型文本。`addFiles` 成功后才 `removeAttachment`；发送成功才 `accept`+`forgetInline`+`releaseDraftAttachment`+重置计数器；失败/拒绝不释放。行内普通文件未上传完不能发送。
9. **已发送渲染回退**：只有 `content.text` 以 `START_MARK` 开头且 `1 ≤ inlineCount ≤ attachments.length` 才走行内渲染；任何不匹配回退 `Original`。已发送普通文件只能显示文件信息（DSH 不再暴露正文），已发送图片可懒加载原图预览。
10. **DOM/资源生命周期**：hover 离开延迟 240ms、orphan 对账宽限 400ms 不可随意去掉；对象 URL 在 `forgetInline`/替换/预览关闭时 revoke；预览支持 Esc/遮罩/焦点恢复/Tab 循环；卸载时恢复原始 `sendSession` 与 slot factory、移除所有监听/样式/浮层。
11. **DSH 内部接口脆弱点**：`ConversationController.prototype.sendSession`、`slots._core.factories`、`conversation.input.shellFor/addFiles/addReferences/removeAttachment`、`shell.draftEditor.replaceText`、`shell.state.occurrences`、composer DOM `[data-composer-card]`/`data-composer-session`、`inputTriggers.registerSource`。升级 DSH 后按 `docs/DEVELOPMENT-AND-RELEASE.md` 第 3.3 节回归；找不到 API 时降级并告警。

## 文档与对外说明

- 功能/限制/默认值改动必须同步：`client.js` 的 `msg(zh,en)`（如新增文案）、`locale/*.json`、`docs/DETAIL.zh.md` + `docs/DETAIL.md`、`README.md` + `README.en.md`（双语 README 顶部有语言互链，不要破坏）。
- `docs/DESIGN.md` 写架构/协议/实现取舍；`docs/DEVELOPMENT-AND-RELEASE.md` 写开发测试/发版/市场/排障。新增或移动关键函数时更新 DESIGN 的实现索引。
- `package.json` 的 `files` 已包含 `docs`、`assets`、`screenshots.json`、两份 README 与 `icon.svg`；其中 `assets` 含脱敏截图和 `assets/icon-180.png` 市场位图图标。`AGENTS.md` 不随 npm 包发布属正常，README 不要用会指向包内不存在文件的相对链接引用它（可用 GitHub 链接或不链接）。

## 截图隐私（强制）

README 与 awesome-dsh-plugin 市场的 `assets/*.png` 是公开资产：

- 当前六张图为脱敏版本：`composer-inline.png`、`hover-preview.png` 为 750×451，仅工作区标签显示“示例工作区”；`sent-placeholder.png`、`original-preview.png`、`text-fold-menu.png`、`text-fold-expanded.png` 为 1160×1000，已裁掉左侧栏并遮盖右上角“环境”卡（原图含个人工作区名称与列表、会话标题、用户目录路径、头像和用户名等，具体内容不要写进公开仓库）。
- **禁止用未脱敏原图覆盖这些文件。** 重新截图前先读 `docs/DEVELOPMENT-AND-RELEASE.md` 第 6 节；只保留插件相关最小 UI，使用示例名称/路径，不出现真实工作区名、侧栏会话、用户名/头像、本地路径、机器名或项目名。替换后逐张放大检查，并把临时检查图、原始截图、脱敏脚本排除在提交/npm 包之外。
- 任何发布前运行 `npm pack --dry-run` 检查包内容；若发现敏感截图已发布，不能靠强推历史当没发生，需在新版本替换资产并评估 unpublish（npm 旧版本可能仍公开，详见开发文档 5.3）。

## 插件市场（awesome-dsh-plugin）提醒

- 规则原文：https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md （核对日期 2026-12-30；提交前重读）。
- 硬门槛：真实可用代码；`dsh.bundle` manifest（本仓库已有）；**仓库创建满 1 天**（本仓库 GitHub `created_at = 2026-12-30T10:45:51Z`，北京时间 2026-12-30 18:45:51；满 1 天为 2026-12-31T10:45:51Z，即北京时间 2026-12-31 18:45:51）；仓库加 `dsh-plugin` topic；活跃维护、描述如实、分类匹配。新仓库未满 1 天时不要伪造时间或空提交刷；稍后重新提交/等 gate 重评。
- 提交流程：fork `awesome-dsh-plugin/awesome-dsh-plugin` → 新分支仅新增 `data/plugins/mgzhenhong__dsh-attachment-inline.yml`（每 PR 1 个新增条目、最多 3 个）→ PR 到 upstream `main` → CI + 人工审阅合并。不要手改生成的两个 README。条目例见 `docs/DEVELOPMENT-AND-RELEASE.md` 7.2。
- 本插件条目：`url: https://github.com/mgzhenhong/dsh-attachment-inline`、`name: mgzhenhong/dsh-attachment-inline`、`category: ui`、英文必填一行描述（句号结尾、不夸大）、中文可选。`icon` 可选且只接受 GitHub 上的位图（png/jpg/jpeg/webp），**不能填 `icon.svg`**；本仓库已提供 180×180 透明 PNG 图标 `assets/icon-180.png`，市场条目填 `https://raw.githubusercontent.com/mgzhenhong/dsh-attachment-inline/main/assets/icon-180.png`（不填则回退作者头像）。`tarball` 可选，本插件不需要。
- “上架成功”最终由维护者合并 PR 决定；AI 只能正确提交 PR、盯 CI/评审、补齐资格，不可绕过资格或谎称已上架。

## 安全与凭据

- 不要把任何 npm token、GitHub token、密码、`.npmrc`、临时 userconfig、含凭据的 shell 输出写进仓库/文档/回复；执行 API 调用时从系统凭据助手读取并只打印用户名/状态等非敏感信息。
- npm 账号开启 2FA；GitHub Actions 用 npm Trusted Publishing（`id-token: write`，不存 `NPM_TOKEN`）。普通 granular token 可能不能发布/撤销需要 2FA 的操作，遇到 403 不要绕过规则。曾在对话/日志/历史中暴露的 token 必须立即撤销并清理临时文件。
- 发布前检查 `git status`、`npm pack --dry-run`；测试 profile、临时服务、浏览器进程、临时脚本和原始截图及时清理。
