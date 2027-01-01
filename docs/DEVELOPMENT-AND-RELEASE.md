# 开发与发布注意事项

本文档面向维护者与后续接手的 AI，记录本地开发、回归测试、版本发布、npm Trusted Publishing、插件市场提交以及常见故障处理。架构细节见 [DESIGN.md](DESIGN.md)。

## 1. 仓库与运行方式

- 仓库：`https://github.com/mgzhenhong/dsh-attachment-inline`，默认分支 `main`。
- npm 包：`@mgzhenhong/dsh-attachment-inline`，公开，MIT。
- 运行所需代码即仓库中的纯 JavaScript 产物，**没有构建步骤、没有 watch、没有生成脚本**：
  - `index.js`：Host 端 `Config` schema。
  - `client.js`：单个 Web 客户端模块，通过 `window.__ModuleLoader__.load(...)` 注册，直接使用 DSH 提供的 React 与 Cordis 服务。
  - `cordis.patch.yml`：DSH bundle 注册。
  - `locale/`、`docs/`、`assets/`、`screenshots.json`、`icon.svg`：展示与元数据；市场用位图图标为 `assets/icon-180.png`（180×180 透明 PNG，由 `icon.svg` 渲染生成）。
- 修改源码时直接改 `client.js` / `index.js`，然后重新加载 DSH 或重新安装包验证。提交前务必检查 `git diff`，不要把 `node_modules`、测试脚本、临时截图或含个人信息的原始截图提交进去。

### 安装依赖

```powershell
npm install
```

本包只有运行时依赖 `@deepseek-ai/schemastery`；没有测试框架、打包器或 TypeScript 编译。**不要为了“更规范”引入构建链**：当前 `client.js` 是 DSH 直接加载的单文件模块，新增构建产物路径会改变发布与安装行为。

### 插件包加载依赖的 DSH 清单

`package.json` 中必须保留：

- `dsh.bundle.patch`：`./cordis.patch.yml`（市场要求、可安装性的关键；仅有 `dsh.client` 不可安装）。
- `dsh.client`：`platform: "web"`，并声明注入的 UI 包（conversation、chat、input-trigger、attachment）。
- `exports`：`.`、`./client`、`./locale/*.json`、`./icon`；`files` 要包含实际运行与展示所需文件（目前含 `docs/`、`assets/`、两份 README 与 `README.en.md`）。
- `engines.dsh`：`^0.4.0-rc.2`；升级最低 DSH 版本前需在对应版本上回归。

## 2. 本地检查（每改必做）

```powershell
node --check index.js
node --check client.js
Get-ChildItem locale/*.json, screenshots.json | ForEach-Object {
  node -e "JSON.parse(require('fs').readFileSync(process.argv[1], 'utf8'))" $_.FullName
}
git diff --check
npm pack --dry-run
```

重点看：

- `npm pack --dry-run` 的文件清单与大小。发布包应含 `index.js`、`client.js`、`cordis.patch.yml`、`README.md`、`README.en.md`、`locale/*.json`、`docs/*`、`assets/*`（含脱敏截图与 `icon-180.png`）、`screenshots.json`、`icon.svg`、`LICENSE`、`package.json`；不应含 `node_modules`、测试草稿或个人信息。
- 不带 `--dry-run` 的 `npm pack` 会生成 `.tgz`，检查完应删除临时产物；不要误把 tarball 提交。

## 3. 在 DSH 中调试与回归

### 3.1 加载方式

- 真实用户安装走 `dsh plugin add @mgzhenhong/dsh-attachment-inline`（DSH 的插件管理）；本地开发可在隔离的 DSH profile 中链接/加载本仓库，避免污染日常 profile。
- 用临时测试 profile 时，改完记得还原 `package.json` 变更、删除临时 junction/复制文件、停止本地测试服务与浏览器调试进程。
- 需要测试设置页保存/恢复默认时，要使用**可写**的 profile bundle；只读 overlay/`--patch` 会导致表单不可写，这是环境问题不是插件保存逻辑问题。
- 更新轮子/重装后如果页面是 BFCache 恢复的，WebSocket 可能失效；用全新标签页或新 target 验证。自动化控制浏览器时固定视口（如 CDP `Emulation.setDeviceMetricsOverride`），否则多个 composer card 会选错。
- 按市场贡献指南，某些 DSH/`pnpm` 版本用 `dsh plugin add <pkg>` 可能跳过发布未满 24h 的版本；要立即验证刚发布的版本，请显式指定版本：`dsh plugin add @mgzhenhong/dsh-attachment-inline@1.3.6`。

### 3.2 手工测试清单

至少覆盖以下路径（改到相关代码时全测；只改文档可跳过）：

1. **粘贴位图**：在已有文字中间/末尾 `Ctrl+V`，图片应出现在光标处的行内 chip；连续粘贴显示 `粘贴图片-1`、`-2`、`-3`；删除中间一个后再次粘贴应继续递增，不回退；发送成功后新草稿重新从 1 开始。
2. **粘贴图片文件**：从资源管理器复制真实图片文件（如 `holiday-photo.png`）到输入框，应保留原文件名，而不是变为 `粘贴图片-N`（v1.3.2 回归点）。截图/浏览器复制的位图才使用累积命名。
3. **拖入/批量拖入**：图片、普通文件、多文件按落点与顺序插入；`dragOver` 后位置正确；行内普通文件必须等上传完成再发送。
4. **长文本粘贴折叠**：开启时默认 ≥100 字符折叠为一个 `粘贴文本-N`，悬停显示全文、点击可滚动阅读全文、右键可展开为普通文本；跨过阈值边界（99/100/101）行为正确；关闭开关后直接粘贴原文；发送时原文完整、不截断。
5. **删除与对账**：Backspace 一次删除整个原子 chip；箭头跨过 chip；删除后不会留下幽灵信息或可预览对象；重新粘贴序号不回退。
6. **悬停与预览**：图片缩略图、已发送图片原图查看（点击、Esc、遮罩关闭、焦点返回）；普通文件信息与下载（草稿内）；文本文件按 KB 上限截断并出现纵向滚动条；粘贴文本预览不受 KB 限制。
7. **已发送消息**：正文/附件顺序与草稿一致，用户气泡显示 `图片-N` / `文件-N`，不撑高文字行；混合原生附件栏附件时仍正常；纯粘贴文本折叠后发送显示完整正文。
8. **设置页**：修改图片规则/文本规则/预览长度/长粘贴开关与阈值 → 保存 → 刷新后仍生效；撤销修改；单框恢复默认；全部恢复默认需确认且清除已保存值；重叠规则按图片优先；旧默认自动迁移不显示“用户已自定义”。
9. **默认格式**：新增的 `ico` 图片、`php` 文本（含对应 MIME）在预览规则中生效；老版本升级后默认规则包含它们。
10. **回退路径**：打开含占位符草稿后刷新/关闭，再尝试预览陈旧 token 不崩溃；已发送普通文件仅信息弹层不读取正文。
11. **全选/部分选区后粘贴（v1.3.6 回归点）**：草稿已有文字或占位符时，先 `Ctrl+A` 全选，再粘贴位图、普通文件或折叠文本；原草稿必须被完全替换，只保留新粘贴的内容与占位符。选中部分文字后粘贴只替换选中部分；折叠光标时仍在光标处插入且保留原有前后文字（见 §3.3 的选区接口）。

### 3.3 DSH 内部接口回归重点

插件对以下 DSH 内部实现有依赖，DSH 升级后优先检查：

- `conversation.input`：`createDrafts`、`resolveDraftAttachments`、`serializeDraftAttachments`、`releaseDraftAttachment`、`shell.addFiles/addReferences/removeAttachment`、`shell.draftEditor.replaceText`、`shell.state` 的 `occurrences` 形状。
- `sessions.binding(sessionId)` / `conversation.input.shellFor(binding)` 与 composer DOM `[data-composer-card]`、`data-composer-session`。
- `ConversationController.prototype.sendSession` 的签名/返回值与 `session.prompt(content, mode, signal)` 的 `PromptContentPart[]` 约定。
- `slots`：`conversation.input.reference.icon`、`settings.section`、`settings.section.icon`、`conversation.chat.user.content`、`conversation.user.text`、`conversation.chat.user.images`；工厂记录 `slots._core.factories` 的就绪时机。
- `inputTriggers.registerSource` 的 source 形状与 codec（`clipboardText`、`serialize`）。

任何一处缺失都应尽量优雅降级/告警，不要抛出导致整个聊天 UI 白屏。修改包装函数后确认停用插件可恢复原始 `sendSession` 与 slot factory。

## 4. 修改代码时的不变量

- **双份默认值同步**：`index.js` 的 `DEFAULT_*` 与 `client.js` 的 `DEFAULT_*`（以及英文/中文注释）必须一致；同步更新 `docs/DETAIL*.md`、`README*.md` 的默认规则示例和 `LEGACY_DEFAULT_*` 迁移逻辑（仅当要迁移旧默认时）。
- **规则优先级不可变**：图片 → 文本 → 普通文件；重叠时图片优先。规则解析需继续支持多行、半角逗号/分号、`#`/`//` 注释、`ext:`/`mime:`、`*.`/`.` 与 `type/*`。
- **编号语义**：按会话递增、删除不回退、仅成功插入失败时回滚、发送成功才重置。不要“修正”为删除后重排，这是用户明确要求的行为。
- **token 与隐藏标记**：`[[inline-attachment:<id>]]`、`U+2064`、`U+2063` 的生成/解析/清理必须同时调整并互测；标记绝不可泄漏到模型文本。`pasted-*` 是客户端合成 ID，不能与 DSH 附件 ID 冲突。
- **发送顺序**：先原生 rail 附件，后行内文字/附件；先确保 `addFiles` 成功再 `removeAttachment`；发送成功后释放草稿附件并重置计数；发送失败不释放。
- **对象 URL 生命周期**：`ownedUrl` 在 `forgetInline`/替换/清理时 revoke；预览里创建的临时下载 URL 在关闭时 revoke；hover 延迟 240ms、orphan 延迟 400ms 不要随意去掉。
- **不回退原始渲染**：`InlineUserContent` 解析失败时必须调用 `Original`；不要假定历史消息里所有 `content.text` 都带标记。
- **双语**：改动用户可见文案时检查 `client.js` 的 `msg(zh, en)`、`locale/`、`docs/DETAIL*.md`、`README*.md`/`README.en.md` 是否需要同步。

## 5. 版本与发布流程（GitHub Actions → npm）

发布由 [`.github/workflows/publish.yml`](../.github/workflows/publish.yml) 自动完成，核心规则：

- **只有推送 `vX.Y.Z` 形式的稳定版本 tag 才触发**；普通 `main` push 不发布。tag 必须与 `package.json` 的 `version` 完全一致（去掉前导 `v`），否则 `Verify tag matches package.json` 失败。
- 工作流权限：`contents: read` + `id-token: write`；用 npm Trusted Publishing（OIDC），**不要**在仓库 secrets 里配置长期 `NPM_TOKEN`。
- 发布前执行 `node --check`、JSON 语法校验、`npm pack --dry-run`；若 npm 已存在该 `name@version` 则跳过发布（可安全重跑失败 job，但不会覆盖已存在版本）。
- 工作流使用 `actions/checkout@v6`、`actions/setup-node@v7`、Node.js 24、ubuntu-latest。修改 workflow 版本前核对 npm 官方文档与 GitHub Actions 当前版本。
- 必须使用 `actions/setup-node@v7` 或更高版本走 npm Trusted Publishing：v6 配合 `registry-url` 时会注入占位 `NODE_AUTH_TOKEN=XXXXX-XXXXX-XXXXX-XXXXX`，npm 会拿占位 token 去发布而跳过 OIDC 交换（`E404`）；在发布步骤手动设空字符串 `NODE_AUTH_TOKEN: ''` 会让 npm 直接报 `ENEEDAUTH`，同样失败。v7 已移除这个占位值，并且只在调用方显式提供 `NODE_AUTH_TOKEN` 时才导出它；本工作流不要设置 `NODE_AUTH_TOKEN`。
- 发布前确认 npmjs.com 包的 Trusted Publisher 已保存并处于验证流程中：GitHub Actions、`mgzhenhong/dsh-attachment-inline`、workflow `publish.yml`、environment 留空、权限 `npm publish`。首次成功发布后配置会转为已验证；若失败，先查看 Actions 日志中是 `ENEEDAUTH`、`E404` 还是 OIDC 校验错误，再对症处理。

### 5.1 一次性配置：npm Trusted Publishing

若尚未配置，打开 npmjs.com 包设置（**Settings → Trusted publishing**）添加 GitHub Actions publisher：

- Organization or user：`mgzhenhong`
- Repository：`dsh-attachment-inline`
- Workflow filename：`publish.yml`（只填文件名，包含 `.yml`）
- Environment name：留空（除非 workflow 中显式设置同名 environment）
- Allowed actions：勾选 `Allow npm publish`
- 可同时要求 provenance（本项目 workflow 无需额外 `--provenance`；npm CLI 在 trusted publishing 下自动生成 provenance）。

如果 npm 账号强制 2FA，或用 globall/普通 granular token 手动发布时出现 `E403`（"Two-factor authentication or a granular access token with bypass 2fa enabled is required"），**不要**把绕过 2FA 的 token 写进仓库或另存；正确做法是使用 Trusted Publishing 或交互式 OTP。曾经在聊天、日志、历史文件中暴露过的 npm token 必须立即撤销/轮换，并清理 `~/.npm/_logs`、shell 历史等残留（不要把 token 打印到任何输出）。

### 5.2 发布前清单

1. 功能、文档、截图、`locale/`、`docs/DETAIL*.md` 已同步；README 与 README.en.md 的版本示例按需更新。
2. 如需新截图，确保截图脱敏（见第 6 节）并更新 `screenshots.json`（1–8 张，路径相对于仓库根目录）。
3. 更新 `package.json` 的 `version`（例如 `1.3.6`）；在 `README` 的示例中若用具体版本号，可保持通用或同步调整。
4. 运行第 2 节全部检查，确认 `npm pack --dry-run` 清单与体积正常。
5. 提交到 `main`：

```powershell
git status
git diff
git add ...
git commit -m "Release v1.3.6: <summary>"
```

6. 用 `npm version patch -m "Release v%s"` 创建版本提交与 `v1.3.6` tag（或手动 `git tag -a v1.3.6 -m "v1.3.6"`），再推送：

```powershell
git push origin main
git push origin v1.3.6
```

> 注意：`npm version` 会修改 `package.json`/`package-lock.json`（如有）并创建 commit+tag；使用前确认工作区干净且 tag 未存在。tag 必须是 `v1.3.6` 这种格式，不能是 `1.3.6`、`v1.3` 或 `v1.3.6-beta.1`（workflow 正则只接受稳定 `vX.Y.Z`）。

7. 查看 GitHub Actions → **Publish to npm** 的这次运行；成功后确认：

```powershell
npm view @mgzhenhong/dsh-attachment-inline@1.3.6 version dist.shasum dist.tarball --registry=https://registry.npmjs.org/
npm pack @mgzhenhong/dsh-attachment-inline@1.3.6 --registry=https://registry.npmjs.org/
```

如果 `npm view` 刚发布后短暂 404，是 registry 传播延迟，等待几分钟再试；不要重复改版本重发。若发布已成功、只是 workflow 后续步骤失败，不要手动 `npm publish` 同一版本（会版本冲突）；修复 workflow 后，已发布版本复查即可。

8. 在隔离 profile 用显式版本号安装验证。注意发布未满 24h 时普通 `dsh plugin add` 可能解析到旧版本（见 3.1）。

### 5.3 回退/撤销

- 不要重新发布同一个版本号覆盖（npm 不允许）。
- registry 已无法撤回的坏版本：发布新的 patch 修复；如果确实需要 unpublish，须在 npm 允许的时间窗口内通过网页/交互式 OTP 操作，普通 granular token 可能被 E403 拒绝。旧版本 tarball 一旦发布就视为公开历史，发布前务必检查源文件与截图是否含隐私。
- GitHub 侧不要强推重写已发布的公开历史来“隐藏”内容（旧提交可能仍可访问/缓存）；正确做法是对敏感凭据立即轮换，并在新提交中移除。

## 6. 截图与隐私脱敏清单（发布前强制）

README 与市场的截图是公开资产。**当前 `assets/` 六张图已脱敏，禁止用未脱敏原图覆盖。** 重新截图时：

- 不要出现真实工作区名称、工作区列表、会话标题、本地路径、用户头像/用户名、账号、机器名、邮箱或其他项目名。
- 仅保留插件相关的最小 UI 区域；使用示例工作区/示例会话/示例文件名。
- 全屏截图的侧栏很容易泄露工作区与会话信息：裁剪掉侧栏，或遮盖后再导出。本次脱敏方案：两张 750×451 小图仅替换工作区标签为“示例工作区”；四张 1440×1000 全图裁剪为 1160×1000（去掉左侧栏），并遮住右上角“环境”卡；`text-fold-menu.png`/`text-fold-expanded.png` 保留输入框与主区域。
- 替换后检查每张图（放大查看标签、角落、弹层），并在 `screenshots.json` 中维护路径。README 引用的路径与市场 `screenshots.json` 必须存在且可访问。
- 不要将临时审查裁剪图、原始截图、去水印脚本留在提交或 npm 包中。

## 7. 插件市场（awesome-dsh-plugin）提交要点

调研来源：[awesome-dsh-plugin 贡献指南](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md)（2026-12-30 核对）。提交前重新读一遍原文，规则可能更新。

### 7.1 资格硬门槛

- 仓库有真实可用代码，不是占位/纯 README/纯聚合包；本插件满足。
- `package.json` 声明 `dsh.bundle`（本插件已有 `./cordis.patch.yml`）；仅 `dsh.client` 不可安装，会拒收。
- **GitHub 仓库创建满 1 天**（按 GitHub API `created_at` 到当前时间计算；CI 自动检查；不足会被 blocked，不要用空提交规避）。
- 为仓库添加 `dsh-plugin` topic（GitHub repo → About → Topics，或使用 GitHub API）。没有 topic 不符合要求。
- 项目活跃维护；描述如实、不夸大；分类贴合实际功能。
- 名称/描述中不要写入无法验证的数字或 API。

### 7.2 条目格式

在 `awesome-dsh-plugin/awesome-dsh-plugin` 仓库新增 **一个** YAML 文件：

```yaml
url: https://github.com/mgzhenhong/dsh-attachment-inline
name: mgzhenhong/dsh-attachment-inline
category: ui
icon: https://raw.githubusercontent.com/mgzhenhong/dsh-attachment-inline/main/assets/icon-180.png
description:
  en: "When attachments are inserted into the composer, image or file attachments are shown as inline placeholders within the text; attachments in echoed messages are likewise shown inline as placeholders. Placeholders support hover previews and configurable preview rules. Long text pasted into the composer can also be shown as a placeholder."
  zh: "输入框中插入附件时, 以文本间内联占位符显示图片或文件附件, 回显消息中的附件同样以占位符内联显示, 占位符支持悬停预览和可配置的预览规则。同时支持以占位符显示输入框中粘贴的长文本。"
```

- 文件路径：`data/plugins/<owner>__<repo>.yml`（即 `data/plugins/mgzhenhong__dsh-attachment-inline.yml`）；一个 PR 只新增一个条目文件，不改动其他插件条目、不手改生成的 README；最多 3 个新增条目。
- `description.en` 必填、单行、以句号结尾，陈述功能而非营销；`description.zh` 可选。
- 含 `: ` 的 YAML 值需加引号。
- 有效分类：`agi ui usage theme model identity session memory tools wsl browser vision voice docs skill workflow git notify dev security remote market fun`；本插件选 `ui`。
- 可选 `icon`：GitHub 图床上的位图 URL（png/jpg/jpeg/webp；svg 不接受）。本仓库已提供 180×180 透明 PNG 图标 `assets/icon-180.png`，条目使用上例 raw URL；**不要直接把 `icon.svg` 填入 icon 字段**，不填则回退作者头像。它由 `icon.svg` 经无头浏览器透明渲染并裁剪生成；无需在构建时重复生成，也不要把生成脚本提交进包。
- 可选 `tarball`：GitHub Release 预构建 `.tgz`；本插件可直接从 npm/源码安装，无需该字段。
- 可在本地克隆市场仓库运行 `npm ci && node scripts/generate-readme.mjs` 做接近 CI 的校验；不要提交生成物除非与数据源一致。

### 7.3 提交与审阅流程

1. Fork `awesome-dsh-plugin/awesome-dsh-plugin` 到 `mgzhenhong`。
2. 新建分支（如 `add-mgzhenhong-dsh-attachment-inline`），仅新增上述 YAML 条目，提交并推送。
3. 打开 PR 到 `awesome-dsh-plugin/awesome-dsh-plugin:main`，标题/说明写清功能与自检结果。PR CI（`pr-check.yml` / `pr-gate.yml`）会检查 manifest、仓库年龄、格式、README 生成等；**CI 绿只是前置条件**，还需维护者人工审阅代码/描述/分类/去重后合并。
4. 仓库年龄不足时，先完成代码与 topic；按指南可在满足条件后重新提交（resubmission 无惩罚），也可以保留正确分支等待。若已有 PR 被年龄 gate 标 blocked，待仓库满 1 天后再看 CI 是否自动重评；不要反复空提交。
5. 合并后目录会同步到 awesome-dsh-plugin.com、dsh-market 与 DSH Discover 索引，无需在本插件仓库再做动作。

### 7.4 本仓库提交市场前的检查

- GitHub 仓库为 Public，`dsh-plugin` topic 已设置。
- npm 包与仓库的 `repository`/`homepage`/`bugs` 元数据一致，README、许可证、截图可访问。
- 用 GitHub API 或页面确认仓库 `created_at` 满 24 小时；不足时如实记录下次可提交时间，不要伪造时间或绕过。
- `assets/` 截图已脱敏（见第 6 节）。

## 8. 常见故障排查

| 现象 | 可能原因与处理 |
| --- | --- |
| workflow 没触发 | tag 不是 `vX.Y.Z`、tag 没 push、tag 与 package.json 版本不一致；普通 main push 不会触发 |
| workflow 在 Verify tag 失败 | 修正 `package.json` 版本或删掉错误 tag 后重新打正确 tag（不要复用错误 tag 名指向新提交） |
| workflow Publish 失败 E403/OTP | npm Trusted Publishing 未按第 5.1 节配置、workflow 文件名/environment 不一致，或账号策略要求 2FA；不要写死 token，检查 npm 包 Settings 并重跑 |
| npm 已发布但 `npm view` 404 | registry 传播延迟，等几分钟；确认发布日志中的版本与 shasum |
| `dsh plugin add` 装的不是刚发版本 | 按市场指南，发布未满 24h 的版本可能被 pnpm 跳过；显式 `@版本号` 安装验证 |
| 已发送图片不显示占位符 | 消息正文没有 `START_MARK`，或附件数量与标记不匹配，插件会回退原生渲染；检查发送包装是否生效、是否混合了只含粘贴文本的消息 |
| 设置保存后不生效 | configForms namespace 发现失败/只读、字段未 `.volatile()`、或 `settingsFromValue` 把值判为旧默认；在真实可写 profile 中复现并检查 describe/getSnapshot |
| 粘贴真实图片变成“粘贴图片-N” | 触发了 `isClipboardImagePaste` 启发式（无 `text/uri-list`、通用占位文件名且 `lastModified` 新）；确认剪贴板来源，必要时调整启发式并补充测试 |
| GitHub push 网络超时 | 先重试、检查 DNS/网络连通性；不要因 push 失败就把本地凭据/代理信息写入仓库或日志 |

## 9. 文档地图

- [README.md](../README.md) / [README.en.md](../README.en.md)：面向用户（功能、截图、安装、设置、已知限制、开发与发布摘要）。
- [docs/DETAIL.zh.md](DETAIL.zh.md) / [docs/DETAIL.md](DETAIL.md)：插件市场/详情页的完整用户说明。
- [docs/DESIGN.md](DESIGN.md)：架构、协议、实现取舍。
- 本文档：开发、测试、发布、市场、排障。
- [AGENTS.md](../AGENTS.md)：后续 AI 的快速上手约定与不可破坏的不变量。
