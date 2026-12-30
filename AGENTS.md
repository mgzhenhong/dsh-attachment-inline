# AGENTS.md — 接手说明

供后续 AI/维护者快速接手。先读本文件，再按任务读 `docs/DESIGN.md`（架构与实现）和 `docs/DEVELOPMENT-AND-RELEASE.md`（检查、调试、发布、市场、排障）。细则以两份文档为准，本文件只保留高频底线。

## 速览

- **行内附件 / Inline Attachments**：在 DSH Web 输入框光标处插入图片、文件与折叠文本的原子占位符，支持预览、按原顺序发送及已发送占位符展示。
- 仓库：https://github.com/mgzhenhong/dsh-attachment-inline ；npm：`@mgzhenhong/dsh-attachment-inline`（MIT）。
- 纯 JavaScript，无构建：`client.js`（Web 客户端单文件）、`index.js`（Host schema）、`cordis.patch.yml`、`locale/`、`docs/`、`assets/`、`screenshots.json`。版本以 `package.json` 为准。
- 发版由 `.github/workflows/publish.yml` 在推送匹配 `package.json` 的 `vX.Y.Z` tag 时，经 npm Trusted Publishing（OIDC）完成；普通分支 push 不发布。

## 改动底线

- 改代码前读开发文档 **§4（不变量）**；涉及 DSH 内部接口或升级时读 **§3.3**，保持原子占位符、附件顺序、编号语义、规则优先级、隐藏标记隔离与资源生命周期。
- 默认规则在 `index.js` 与 `client.js` **双份同步**；功能、默认值或用户文案变化时同步 `docs/DETAIL*.md`、`README.md`、`README.en.md`、`locale/` 及设置页文案。
- 不要引入构建链或测试框架；`AGENTS.md` 不随 npm 包发布，README 不要用相对链接引用它。
- 改完按开发文档 **§2** 跑检查（`node --check`、JSON、`git diff --check`、`npm pack --dry-run`）；回归用隔离 DSH profile，结束清理临时服务、浏览器进程、脚本和原始截图。

## 发布、隐私与凭据

- 发版步骤与回退见开发文档 **§5**；tag 只接受 `vX.Y.Z`，不重复发布同一版本，不擅自改写公开历史。
- 不把 npm/GitHub token、密码、`.npmrc`、临时 userconfig 或含凭据的输出写入仓库、文档或回复；API 调用从系统凭据助手读取，只打印非敏感状态，不绕过 2FA。
- `assets/*.png` 是已脱敏公开资产，**禁止用未脱敏原图覆盖**；重新截图按 **§6**，逐张放大检查，临时检查图、原图、脱敏脚本不入库也不入包。
- 插件市场提交按 **§7**：每个 PR 只新增一个条目，不手改生成的 README；`icon` 必须是 GitHub 上的位图（用 `assets/icon-180.png`，**不能填 `icon.svg`**）；最终是否上架由维护者合并决定，不绕过资格或谎称已上架。
