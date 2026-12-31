# 部署说明：把「童话英语乐园」发布到 Cloudflare Pages

> 本文记录 2026-12-25 这次实际部署的完整过程：做了什么、遇到什么问题、怎么解决、最终结果、如何验证、以后怎么更新。
> 全程通过 Chrome 浏览器自动化（BrowserSkill）在你已登录的 Cloudflare 账号里完成，没有手动改任何配置。

---

## 0. 部署结果速览

| 项目 | 内容 |
| --- | --- |
| **线上地址（正式使用这个）** | **https://fairy-word-land.pages.dev/** |
| 托管平台 | Cloudflare Pages（Direct Upload 直接上传，免费套餐） |
| Cloudflare 账号 | 1172258014@qq.com（你 Chrome 里已登录的账号，Account ID `7ddd6c41628b5483ceeb55b4323cb83e`） |
| 项目名 | `fairy-word-land`（Pages 项目，永久域名 `fairy-word-land.pages.dev`） |
| 部署方式 | 上传 `fairy-word-land-pwa.zip`（约 11.8 MB，解压后 1169 个文件 / 约 18 MB；当前 v2.1 版本） |
| 部署时间 | 2026-12-25 14:29（北京时间，控制台显示 06:29:33 UTC） |
| 缓存版本 | `fwl-d4e669405a`（`sw.js` 自动生成，首访预缓存 761 项 + 室内按需 405 条） |
| 部署后验证 | 首页可打开、进入世界（281 个物品）、音频 200、Service Worker 接管页面、点击发音正常（见第 3 节） |
| 已清理 | 第一次误走 Workers 流程创建的 `fairy-word-land.workers.dev` 项目已删除（国内网络不可达，保留会混淆） |

注：上表为当前（v2.1）状态；第 1–3 章保留 2026-12-25 首次部署时的原始记录（567 项预缓存、558 条音频等数字为当时快照），后续变更见第 9–11 章（v2 地图扩展）与文末「v2.1 分享与安装引导」。

在线截图（部署后在 Chrome 中实拍）：

- 首页：`docs/images/online-home.png`
- 进入世界：`docs/images/online-world.png`

---

## 1. 部署前准备：上传包里有什么

> 注：本节为 2026-12-25 首次部署时的上传包快照（567 项预缓存 / 558 条音频）；当前包为 1169 个文件、1154 条音频、约 11.8 MB，见 v2 / v2.1 节。

上传包 `fairy-word-land-pwa.zip` 位于项目根目录，**只包含运行所需文件**，顶层就是站点根目录（没有多余的外层文件夹）：

```
index.html
manifest.webmanifest
sw.js
src/style.css
assets/app.js
assets/audio/        558 条离线音频 + manifest.json
assets/icons/        4 个 PWA 图标
```

共 568 个文件（其中 mp3 音频 558 条），未压缩 8.08 MB，zip 后 4.76 MB。

**以后如何重新生成这个包**（改过源码后）：

```bash
npm run pack        # = node build.mjs && python tools/pack.py
```

`build.mjs` 会重新打包 `assets/app.js` 并按内容哈希生成新的 `sw.js`；`tools/pack.py` 读取 `sw.js` 里的预缓存清单（PRECACHE）+ `sw.js` 本身，打成 `fairy-word-land-pwa.zip`。
可用 `node tools/verify-zip.mjs` 做一次"解压后独立运行"校验（会启动本地服务并用无头浏览器检查页面、Service Worker 缓存、音频）。

---

## 2. 本次部署全过程（时间线）

### 2.1 打开 Cloudflare 控制台

- 用 BrowserSkill 启动自动化会话（Chrome 159 + 扩展，复用你已登录的 Chrome 配置）。
- 打开 `https://dash.cloudflare.com/`，确认已登录（页面标题显示 `1172258014@qq.com's Account`）。

### 2.2 第一次尝试：Workers 静态资源（走了弯路）

新版 Cloudflare 控制台把 "Workers & Pages" 的创建入口统一成了 **Create application → Upload your static files**，于是先按这个流程走了一遍：

1. Workers & Pages → Create application → **Upload your static files**
2. 上传 `fairy-word-land-pwa.zip`（控制台自动解压，显示 `Uploading 568 total file(s)`）
3. Worker name 填 `fairy-word-land`（提示 `Available .1172258014.workers.dev`）→ **Deploy**
4. 部署成功，得到 `https://fairy-word-land.1172258014.workers.dev`

**但随后发现这个地址在当前网络打不开**（见 2.4），于是改用 Cloudflare Pages 重新部署（见 2.5）。

### 2.3 遇到的问题一：账号需要验证邮箱

第一次点 **Create application** 时页面弹出模态框：

> **Verify your account** — We sent an email to 1172258014@qq.com. To verify your account, click the link in the email. （只有 Resend email 一个按钮，没有关闭入口）

处理过程：

1. 你 Chrome 里本来就开着 QQ 邮箱（`wx.mail.qq.com`，已登录），借用该标签页，在收件箱里找到 Cloudflare 邮件 **"[Action required] Verify your email address"**（14:14 发出）。
2. 邮件正文在 Shadow DOM 里，读取到 **"Verify your email"** 按钮的链接：`https://dash.cloudflare.com/email-verification?token=...`
3. 在浏览器里打开该链接 → 验证完成，自动跳转回 Workers & Pages 创建页，验证弹窗消失。
4. 之后把 QQ 邮箱标签页导航回原来的收件箱地址并归还到你的窗口（不会留下被改动的标签页）。

> 结论：Cloudflare 在创建 Workers / Pages 之前要求账号完成邮箱验证；验证一次即可。

### 2.4 遇到的问题二：`*.workers.dev` 在当前网络不可达

Workers 项目部署成功后，在 Chrome 里访问 `https://fairy-word-land.1172258014.workers.dev/`：

```
ERR_CONNECTION_TIMED_OUT（无法访问此网站，响应时间过长）
```

用命令行 `curl` 也确认了（沙箱代理返回 502 / 直连超时）。判断是 `workers.dev` 域名在当前网络环境不可达，而不是部署失败。

为了找替代方案，用 Chrome 实测了几个候选平台的可达性：

| 候选 | 当前网络实测 | 结论 |
| --- | --- | --- |
| `fairy-word-land.1172258014.workers.dev` | 连接超时 | ❌ 不可用 |
| `www.netlify.com` / `app.netlify.com/drop` | 超时 / 加载超时 | ❌ 不可用 |
| `octocat.github.io`（GitHub Pages 子域） | 正常打开 | ✅ 备选可用 |
| `pages.dev`（Cloudflare Pages 域名） | 域名解析与访问正常 | ✅ 值得一试 |

### 2.5 改用 Cloudflare Pages（Direct Upload）—— 最终方案

Cloudflare Pages 的默认域名是 `*.pages.dev`，与 `workers.dev` 不同。操作步骤：

1. 直接打开 Pages 的直接上传页（控制台里 "Continue to Pages" 对应的旧版流程）：
   `https://dash.cloudflare.com/7ddd6c41628b5483ceeb55b4323cb83e/pages/new/upload`
2. **Create a name for your project** 填 `fairy-word-land` → 点 **Create project**
   - 页面提示：`Your project will be deployed to fairy-word-land.pages.dev.`
3. **Upload your project assets**：点 "file" 上传 `fairy-word-land-pwa.zip`
   - 页面显示：`568/568 files uploaded`、`All files were successfully uploaded.`
4. 点 **Deploy site** → 页面显示：
   > **Success! Your project is deployed to Region: Earth** — You can preview your project at `fairy-word-land.pages.dev`
5. 在 Chrome 中打开 `https://fairy-word-land.pages.dev/` → **正常加载**（标题"童话英语乐园 · Fairy Word Land"，首页内容完整）✅

### 2.6 清理：删除多余的 Workers 项目

为了避免以后混淆（同名两个项目，其中一个域名还打不开）：

1. 进入 Workers 服务 `fairy-word-land` 的 **Settings → Danger zone → Delete Worker**
2. 按提示输入 `fairy-word-land` 确认 → 删除完成
3. 回到 Workers & Pages 列表，只剩 Pages 项目 `fairy-word-land`（`fairy-word-land.pages.dev`）

---

## 3. 部署后验证（线上站点实测）

在 Chrome 中打开 `https://fairy-word-land.pages.dev/` 后逐项检查：

| 检查项 | 结果 |
| --- | --- |
| 页面标题 / 首页渲染 | `童话英语乐园 · Fairy Word Land`，首页卡片、按钮、安装提示均正常（见 `docs/images/online-home.png`） |
| 进入世界 | 点「开始探险」→「出发去探险！」→ `state = world`，`world.items.length = 281`（见 `docs/images/online-world.png`） |
| 内置音频可访问 | `fetch('assets/audio/words/apple.mp3')` → `200`，`content-type: audio/mpeg` |
| Service Worker | 注册成功，缓存名 `fwl-a4173e954f`，预缓存 567 个资源（含 558 条音频），`navigator.serviceWorker.controller` 已接管页面 |
| 点击发音 | 点击苹果 → 播放 `words/apple.mp3`，单词本记录 `apple` |
| PWA 清单 | `manifest.webmanifest` 返回 200，首页出现「安装到手机桌面，像 App 一样全屏玩，离线也能用」提示 |

> 说明：首次打开时 Service Worker 会在后台分批缓存约 8 MB 资源（567 个文件），网速一般时可能需要几秒到十几秒；缓存完成后即可离线使用。

---

## 4. 手机上怎么玩

**不用局域网、不用开电脑**，手机用 4G / 5G / 任意 Wi-Fi 都可以：

1. 手机浏览器打开 **https://fairy-word-land.pages.dev/**（安卓 Chrome / Edge、iPhone Safari 均可；微信里点开链接也能直接玩，但"添加到主屏幕"需要在系统浏览器里操作）。
2. **安装到桌面（推荐，之后离线可玩）**
   - 安卓 Chrome：右上角菜单 →「安装应用」或「添加到主屏幕」
   - iPhone Safari：底部「分享」→「添加到主屏幕」
3. 之后从桌面图标打开就是全屏、无地址栏的 App 体验；断网也能玩。
4. 小提示：iPhone 请关闭静音键或调高媒体音量；「跟读录音」首次会请求麦克风权限，点允许即可。

---

## 5. 以后更新内容怎么做

改完代码后：

```bash
npm run pack        # 重新打包 assets/app.js、生成新 sw.js、生成新的 fairy-word-land-pwa.zip
node tools/verify-zip.mjs   # （可选）解压独立验证
```

然后二选一：

- **网页上传（和这次一样）**：打开 `https://dash.cloudflare.com/7ddd6c41628b5483ceeb55b4323cb83e/pages/view/fairy-word-land` → **Create deployment** → 上传新的 `fairy-word-land-pwa.zip` → **Save and Deploy** → 等待 Success。
- 或在 Pages 项目里连接 Git 仓库后自动部署（暂未使用）。

注意事项：

- 每次 `npm run build` 都会按文件内容哈希生成新的 `sw.js` 版本号（`fwl-xxxxxxxxxx`），手机下次联网打开会自动清理旧缓存、拉取新版本；如果手机一直离线，则继续用旧缓存，联网后再更新。
- 上传包内文件数量上限 20,000 个、单文件上限 25 MB，本项目（568 个文件，最大 `assets/app.js` 约 600 KB）远低于限制。

---

## 6. 常见问题（FAQ）

**Q1：为什么不用 `workers.dev` 那个地址？**
A：部署是成功的，但 `*.workers.dev` 在当前网络实测连接超时（`ERR_CONNECTION_TIMED_OUT`），手机同样打不开。`*.pages.dev` 实测可访问，所以最终用 Pages。

**Q2：如果某个网络/地区 `pages.dev` 也打不开怎么办？**
A：两条路：
1. 在 Pages 项目的 **Custom domains** 里绑定一个自己的域名（域名需托管在 Cloudflare，DNS 由 Cloudflare 解析，通常可正常访问）；
2. 或者把 `fairy-word-land-pwa.zip` 解压后的文件上传到国内云厂商的静态托管（腾讯云 COS / 阿里云 OSS 的静态网站），但需要实名账号 + 已备案域名，备案周期约 1–2 周。GitHub Pages（`*.github.io`）在当前网络也可访问，可作为备选。

**Q3：部署要花钱吗？**
A：不需要。Cloudflare Pages 免费套餐即可：静态请求与带宽不限量，每月 500 次部署额度（每次上传算一次部署）。本项目完全静态、无服务端函数。

**Q4：为什么上传时选的是 zip 文件，控制台却显示 568 个文件？**
A：Cloudflare Pages 的直接上传会自动解压 zip 并把里面的文件作为站点资源；`568/568 files uploaded` 说明 568 个文件全部识别成功。

**Q5：以后想删掉这个线上站点怎么办？**
A：Cloudflare 控制台 → Workers & Pages → 点进 `fairy-word-land`（Pages 项目）→ Settings → Delete project。删除后 `fairy-word-land.pages.dev` 立即失效。

**Q6：账号/密码/验证邮件相关**
A：本次没有输入或保存任何密码，用的是你 Chrome 里已有的登录状态；邮箱验证是在你已登录的 QQ 邮箱里打开 Cloudflare 发来的验证链接完成的（只读取了该封 Cloudflare 邮件）。

---

## 7. 本次用到的自动化操作（供复盘）

- 工具：BrowserSkill（`bsk`，Chrome 扩展 + 本地 daemon），在 Agent Window 中操作你已登录的 Chrome。
- 关键步骤：`bsk session start` → `navigate` → `evaluate`（读取/操作页面 DOM）→ `fill`（填项目名/确认名）→ `upload`（通过页面上的 "file" 按钮上传本地 zip）→ `screenshot`。
- 小坑：Cloudflare 的 `<input type=file>` 是 `display:none`，直接对 input 上传会报 "no visible geometry"；处理方式是点击页面上可见的 **"file"** 按钮作为上传触发器，由 `bsk upload` 把本地 zip 交给浏览器的文件选择器。
- 部署用到的本地文件：`fairy-word-land-pwa.zip`（项目根目录）。

---

## 8. 关键入口速查

| 用途 | 地址 |
| --- | --- |
| 线上站点 | https://fairy-word-land.pages.dev/ |
| Pages 项目面板 | https://dash.cloudflare.com/7ddd6c41628b5483ceeb55b4323cb83e/pages/view/fairy-word-land |
| 重新上传部署（直接上传页） | https://dash.cloudflare.com/7ddd6c41628b5483ceeb55b4323cb83e/pages/new/upload |
| Workers & Pages 列表 | https://dash.cloudflare.com/7ddd6c41628b5483ceeb55b4323cb83e/workers-and-pages |

---

> **以下为 2026-12-25 新增章节**：在保留第 0–8 章「Cloudflare Pages 直接上传 zip」原有部署方式说明的基础上，新增「上传到 GitHub 仓库」与「Cloudflare Pages 关联 GitHub 自动构建、自动迭代部署」的完整过程、配置与日常迭代流程。两条部署方式并存，互不影响。

## 9. 上传到 GitHub 仓库

### 9.1 结果速览

| 项目 | 内容 |
| --- | --- |
| GitHub 仓库 | <https://github.com/gyupn/fairy-word-land>（Public，默认分支 `main`） |
| 首次推送 | 提交 `7c4175d`：`feat: 童话英语乐园 PWA 首次提交（3D 童话世界 + 离线音频 + PWA）`，604 个文件 |
| 第二个提交 | 提交 `911a161`：`chore: 指定 Node 22 运行环境（Cloudflare Pages 构建用）`，新增 `.nvmrc` |
| 推送凭据 | GitHub 细粒度访问令牌 `fairy-word-land-git-push`：仅授权本仓库 `Contents: Read and write`，有效期 90 天（至 2027-03-25），已存入 Windows 凭据管理器，后续 `git push` 免密 |
| 未进仓库的文件 | `node_modules/`、`output/`、`*.zip`、`tools/shots/`、`.workbuddy-ai/`（见 `.gitignore`） |

### 9.2 操作过程（图文）

**第 1 步：在 GitHub 新建空仓库**

1. 浏览器打开 <https://github.com/new>（已登录账号 `gyupn`）。
2. **Repository name** 填 `fairy-word-land`；**Description** 填「童话英语乐园：面向低龄宝宝的 3D 互动英语启蒙 PWA（Three.js + 离线音频包）」。
3. 可见性保持 **Public**；**不要**勾选 Add README / Add .gitignore / Choose a license（本地已有代码，勾选会产生一次初始提交，导致首次推送冲突）。
4. 点 **Create repository**，得到空仓库 `https://github.com/gyupn/fairy-word-land`。

![新建 GitHub 仓库](images/gh-new-repo.png)

> 图：新建仓库页，填写仓库名与描述，保持 Public，不勾选 README / .gitignore / license。

**第 2 步：本地准备 `.gitignore` 与 `.gitattributes`**

- `.gitignore` 排除 `node_modules/`、`output/`、`*.zip`、`tools/shots/`、`.workbuddy-ai/`，只把运行与构建所需的源码、音频、文档提交进仓库（提交 604 个文件，约 14 MB）。
- `.gitattributes` 统一文本换行为 `LF`（`* text=auto eol=lf`），并把 `*.mp3`、`*.png`、`*.jpg`、`*.zip`、`*.docx` 标记为二进制，避免 Windows 本地与 Cloudflare Linux 构建环境产生换行差异。

**第 3 步：初始化仓库并推送**

```bash
git init -b main
git config user.name "gyupn"
git config user.email "gyupn@users.noreply.github.com"
git add -A
git commit -m "feat: 童话英语乐园 PWA 首次提交（3D 童话世界 + 离线音频 + PWA）"
git remote add origin https://github.com/gyupn/fairy-word-land.git
git push -u origin main
```

推送成功输出：

```
To https://github.com/gyupn/fairy-word-land.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

**第 4 步：核对仓库**

打开 <https://github.com/gyupn/fairy-word-land>，能看到 `assets/`、`docs/`、`src/`、`tools/`、`index.html`、`build.mjs`、`sw.js`、`package.json` 等文件，默认分支为 `main`，即上传成功。

![GitHub 仓库首页](images/gh-repo-home.png)

> 图：推送完成后的仓库首页（分支 main，提交 `7c4175d`）。

**第 5 步：推送凭据（细粒度令牌）**

因为本机 Git 凭据管理器里原本没有 GitHub 凭据，为了后续 `git push` 免密，在 GitHub 网页创建了一个细粒度令牌：

1. 打开 <https://github.com/settings/personal-access-tokens/new>。
2. Token name 填 `fairy-word-land-git-push`；Expiration 选 90 天。
3. Repository access 选 **Only select repositories**，只勾选 `gyupn/fairy-word-land`。
4. Permissions → Repository permissions → **Contents: Read and write**（`Metadata: Read-only` 会自动带上）。
5. 点 **Generate token**，复制生成的 `github_pat_…`，写入本机凭据管理器：

```bash
printf "protocol=https\nhost=github.com\nusername=gyupn\npassword=<令牌>\n\n" | git credential approve
```

之后 `git push` 直接使用凭据管理器里的令牌，不再询问密码。令牌到期（2027-03-25）或需要作废时，到 <https://github.com/settings/personal-access-tokens> 删除/重新生成即可。

**第 6 步：再推一个提交验证免密推送**

新增 `.nvmrc`（内容 `22`，让 Cloudflare 构建使用 Node 22），提交并推送：

```bash
git add .nvmrc
git commit -m "chore: 指定 Node 22 运行环境（Cloudflare Pages 构建用）"
git push origin main
# To https://github.com/gyupn/fairy-word-land.git
#    7c4175d..911a161  main -> main
```

## 10. 关联 GitHub：Cloudflare Pages 自动构建与迭代部署

### 10.1 最终配置（已实测生效）

| 配置项 | 值 |
| --- | --- |
| 连接位置 | Workers 和 Pages → `fairy-word-land` → 设置 → 构建 → **Git 存储库** → 连接 |
| Git 帐户 | `gyupn`（Cloudflare 中已绑定的 GitHub 账户，弹窗直接可选） |
| 存储库 | `fairy-word-land` |
| 生产分支 | `main` |
| 框架预设 | 无 |
| 构建命令 | `npm run build` |
| 构建输出目录 | `/` |
| 根目录（高级） | 留空（项目就在仓库根目录） |
| 连接后状态 | Git 存储库 `gyupn/fairy-word-land`；构建注释 已启用；自动部署 已启用；构建监视路径 `*`；构建系统版本 3 |

### 10.2 操作过程（图文）

**第 1 步：打开 Git 连接入口**

打开项目面板 `https://dash.cloudflare.com/<账户 ID>/pages/view/fairy-word-land/settings`，在「构建」区域找到 **Git 存储库**，点右侧 **连接**。

![设置页 Git 存储库入口](images/cf-settings-git-entry.png)

> 图：项目「设置」页 →「构建」→「Git 存储库」→ 点「连接」。

**第 2 步：在「连接到仓库」弹窗里填写配置**

- Git 帐户：`gyupn`（已绑定，自动带出）
- 存储库：`fairy-word-land`
- 生产分支：`main`
- 框架预设：`无`
- 构建命令：`npm run build`
- 构建输出目录：`/`
- 根目录（高级）：留空

![填写好的连接配置](images/cf-connect-git-filled.png)

> 图：「连接到仓库」弹窗：Git 帐户 `gyupn` 与存储库 `fairy-word-land` 已自动带出，已填好生产分支 `main`、构建命令 `npm run build` 与构建输出目录 `/`，点右下角蓝色「连接」提交。

**第 3 步：确认连接结果**

提交后回到设置页，可以看到：

- Git 存储库：`gyupn/fairy-word-land`（右侧有「断开」「管理」）
- 构建配置：构建命令 `npm run build`；构建输出 `/`；构建注释 已启用
- 分支控制：生产分支 `main`；自动部署 已启用
- 构建监视路径：包括路径 `*`
- 构建系统版本：版本 3

![连接成功后的项目设置](images/cf-git-connected-settings.png)

### 10.3 每个配置项为什么这样填

| 配置项 | 值 | 原因 |
| --- | --- | --- |
| 生产分支 | `main` | 只有推送到 `main` 的提交才会触发**生产部署**（更新 `fairy-word-land.pages.dev`）；推送到其他分支只产生**预览部署**，不影响线上 |
| 框架预设 | 无 | 本项目是自定义 esbuild 构建，不用框架预设 |
| 构建命令 | `npm run build` | 即 `node build.mjs`：用 esbuild 重新打包 `assets/app.js`，并按文件内容哈希生成新的 `sw.js`；构建环境会自动执行 `npm clean-install` 安装 `three`、`esbuild` 等依赖 |
| 构建输出目录 | `/` | 站点就是仓库根目录：`index.html`、`src/style.css`、`assets/`、`sw.js`、`manifest.webmanifest` 都在根目录，没有单独的 `dist/` |
| 根目录（高级） | 留空 | 项目就在仓库根目录 |
| `.nvmrc`（仓库内文件） | `22` | 让构建环境选用 Node 22；构建日志显示 `Detected the following tools from environment: nodejs@22.23.4, npm@10.9.9` |
| 构建注释 | 已启用 | 部署列表里直接显示提交信息，方便对照是哪次改动 |
| 构建监视路径 | `*`（默认） | 任意文件变化都触发构建；想减少无关构建可改成 `src/*`、`assets/*` 等 |

### 10.4 首次自动构建（实测）

点击「连接」后，Cloudflare 立即拉取 `main` 分支最新提交 `911a161` 触发了一次生产部署，**耗时 15 秒，状态 success**，构建日志（节选）：

```
2026-12-25T07:10:42Z  Detected the following tools from environment: nodejs@22.23.4, npm@10.9.9
2026-12-25T07:10:42Z  Installing project dependencies: npm clean-install --progress=false
2026-12-25T07:10:45Z  added 4 packages in 2s
2026-12-25T07:10:45Z  Executing user command: npm run build
2026-12-25T07:10:45Z  > fairy-word-land@1.0.0 build
2026-12-25T07:10:45Z  > node build.mjs
2026-12-25T07:10:45Z    assets/app.js  890.2kb
2026-12-25T07:10:45Z  [sw] sw.js 已生成：567 个预缓存资源，版本 fwl-1397d497ed
2026-12-25T07:10:49Z  Uploading... (605/605)
2026-12-25T07:10:52Z  Success: Assets published!
2026-12-25T07:10:53Z  Success: Your site was deployed!
```

![部署详情：自动构建成功](images/cf-deploy-detail-success.png)

> 图：部署详细信息 —— 存储库 `gyupn/fairy-word-land`、分支 `main 911a161`、状态 `success`、持续时间 15s。

线上验证（`https://fairy-word-land.pages.dev/`）：

| 检查项 | 结果 |
| --- | --- |
| 首页 | `200`，`14340` 字节 |
| `assets/app.js` | `200`，`application/javascript`，`911524` 字节 |
| `assets/audio/words/apple.mp3` | `200`，`audio/mpeg`，`10224` 字节 |
| `sw.js` 版本 | `fwl-1397d497ed`（Cloudflare Linux 构建；与 Windows 本地构建的 `fwl-a4173e954f` 不同，属正常现象：版本号是文件内容哈希，构建平台不同会有细微差异） |

### 10.5 日常迭代流程：改代码 → 推送 → 自动上线

```mermaid
flowchart TD
  A["本地修改代码<br/>src/、index.html、assets/…"] --> B["本地自检（可选）<br/>npm run build / npm run serve"]
  B --> C["提交<br/>git add -A && git commit -m '说明'"]
  C --> D["推送<br/>git push origin main"]
  D --> E["GitHub 收到 main 新提交"]
  E --> F["Cloudflare Pages 检测到变更并开始构建"]
  F --> G["npm clean-install → npm run build<br/>（esbuild 打包 app.js + 生成新 sw.js）"]
  G --> H{"构建成功？"}
  H -- "是" --> I["发布到 https://fairy-word-land.pages.dev/<br/>部署列表出现新的 Production 部署"]
  H -- "否" --> J["保留上一个成功版本<br/>到部署详情查看构建日志"]
```

**第 1 步：本地修改并自检**

```bash
npm run build     # 重新打包 assets/app.js 并生成新的 sw.js
npm run serve     # 本地预览 http://localhost:8080
# 可选：自动化检查
node tools/interact.mjs   # 交互回归（38 项）
node tools/p0.mjs         # P0 检查（20 项）
node tools/p1.mjs         # P1 检查（29 项）
```

**第 2 步：提交并推送**

```bash
git status                  # 确认改动文件
git add -A
git commit -m "feat: 描述这次改动"
git push origin main
```

**第 3 步：查看自动构建**

1. 推送完成后几秒内，Cloudflare 自动开始构建，通常 15–40 秒完成。
2. 打开 Workers 和 Pages → `fairy-word-land` → **部署**，列表最上方出现新的 `Production` 部署：`main <短哈希>` + 提交信息。
3. 点 **Details** 进入部署详细信息，查看「状态」与「构建日志」；状态为 `success` 即发布成功。

**第 4 步：手机端拿到新版本**

- 每次构建都会生成新的 `sw.js` 版本号（`fwl-<内容哈希>`）。手机联网后打开游戏，新 Service Worker 会自动安装并接管，清理旧缓存、拉取新资源。
- 如果手机打开仍是旧画面，下拉刷新一次或关掉重开即可；一直离线的设备会继续用旧缓存，联网后再更新。

### 10.6 触发重新部署的方式一览

| 触发方式 | 操作 | 结果 |
| --- | --- | --- |
| 推送 `main` 分支 | `git push origin main` | 触发**生产部署**，更新 <https://fairy-word-land.pages.dev/> |
| 推送其他分支 | `git push origin feature-xxx` | 触发**预览部署**，得到 `https://<短哈希>.fairy-word-land.pages.dev`，不影响生产 |
| 控制台重试 / 回滚 | 部署详情页右上角「管理部署」 | 对同一次提交重试构建，或把生产切回某个历史部署 |
| 手动创建部署 | 项目页右上角「创建部署」 | 手动触发一次部署（也可继续上传 zip） |
| 部署挂钩（可选） | 设置 → 部署挂钩 → 创建 URL，外部 `curl -X POST <URL>` | 由外部系统触发重新部署 |
| 直接上传 zip（原方式） | 项目页「创建部署」上传 `fairy-word-land-pwa.zip` | 仍然可用，作为应急通道 |

### 10.7 其他常用设置与回退

- **自动部署开关**：设置 → 构建 → 分支控制 → 自动部署。关闭后 push 不再自动构建，需要手动创建部署。
- **构建监视路径**：设置 → 构建 → 构建监视路径。默认 `*`（任意文件变化都触发）；可改为 `src/*`、`assets/*`、`index.html` 等，避免只改文档也触发构建。
- **生产分支**：设置 → 构建 → 分支控制 → 生产分支，可改为其他分支。
- **构建缓存**：默认已禁用；本项目构建仅约 0.1 秒，可不启用。
- **断开 Git 连接**：设置 → 构建 → Git 存储库 → 断开，即回到纯「直接上传 zip」模式；已有部署与 `fairy-word-land.pages.dev` 域名保留。

### 10.8 两种部署方式对照

| 对照项 | 直接上传 zip（第 1–8 章，原有方式） | GitHub 自动构建（本章新增） |
| --- | --- | --- |
| 触发方式 | 本地 `npm run pack` 后手动上传 zip | `git push origin main` 自动触发 |
| 本地是否需要构建 | 需要（`npm run pack` 生成 zip） | 不需要，Cloudflare 构建环境执行 `npm run build` |
| 构建产物 | `fairy-word-land-pwa.zip`（568 个文件） | 仓库根目录（构建后 `assets/app.js`、`sw.js` 更新） |
| 线上地址 | `https://fairy-word-land.pages.dev/` | 同一个地址 |
| 预览部署 | 无 | 非 `main` 分支自动生成预览地址 |
| 适用场景 | 应急发布、离线分发 zip、无 Git 环境 | 日常迭代、多人协作、每次提交可追溯可回滚 |

## 11. 本次 GitHub 相关提交记录

| 提交 | 说明 |
| --- | --- |
| `7c4175d` | `feat: 童话英语乐园 PWA 首次提交（3D 童话世界 + 离线音频 + PWA）`（604 个文件） |
| `911a161` | `chore: 指定 Node 22 运行环境（Cloudflare Pages 构建用）`；连接 Git 后由此提交触发首次自动构建，`success`，15s，线上 `sw.js` 版本 `fwl-1397d497ed` |
| `f32a99f` | `docs: 新增 GitHub 上传与 Cloudflare 自动部署章节（DEPLOYMENT.md 第 9-11 章 + 实拍截图）`；推送后自动触发生产部署，`success`，20s |
| 本次 Word 指南更新提交 | `docs: 部署指南 Word 版新增 GitHub 与自动部署章节（第 9-11 章）`；推送后同样自动触发生产部署 |

### 11.1 迭代实测记录（第二次自动部署）

文档提交 `f32a99f` 推送后，没有做任何手动操作，Cloudflare 自动完成了第二次生产部署：

| 阶段 | 耗时 |
| --- | --- |
| initialize（初始化） | 2s |
| clone repo（拉取仓库） | 2s |
| build（`npm run build`） | 9s |
| deploy（上传并发布） | 8s |
| 合计 | 20s，状态 `success` |

![文档提交触发的自动部署](images/cf-deploy-detail-docs-success.png)

> 图：提交 `f32a99f` 对应的部署详细信息，状态 `success`，持续时间 20s。

![GitHub 提交记录](images/gh-commits.png)

> 图：GitHub 仓库 `main` 分支的提交记录（`7c4175d` → `911a161` → `f32a99f`），每次推送 `main` 都会触发一次生产部署。


---

## v2 地图扩展（2026-12-30）

- 本次为纯前端内容与体验更新，**部署方式不变**（GitHub `main` 推送后 Cloudflare Pages 自动 `npm run build` 并发布，约 15–30 秒；也可 `npm run pack` 生成 zip 后 Direct Upload）。
- 规模：室外可活动半径 54m、14 个场地、281 件可点击物品 / 24 位人物；室内 19.6×13.2m、11 个房间、150 件物品；全站 312 个单词、1154 条音频（约 14.05MB）。
- 缓存：首访仍只预缓存核心 + 室外音频（758 项，约 9.5MB）；室内 405 条音频（135 个室内独有词）放在 `sw.js` 的 `LAZY` 列表，首次进屋时按需缓存并由页面发送 `WARM_INDOOR` 后台补齐，未进屋不下载。`tools/pack.py` 已同时打包 `LAZY`，zip 约 9.22MB（v2.1 起首访为 761 项、zip 约 11.8MB，见下节）。
- 验证：`node tools/audit-layout.mjs`（16 项通过 + 1 项历史 emoji 重复警告）、`node tools/p5.mjs`（39 项）、以及 p0–p4 / interact / update 全量回归；详见 `docs/EXPANSION.md`、`docs/audit-layout-report.md`、`docs/REVIEW-FIXES-2026-12-30.md`。


---

## v2.1 分享与安装引导（2026-12-30）

- 分享：首页新增「📤 分享给朋友」→ 生成 1080×1440 分享卡片（游戏截图 + 312 词 / 281 物品 / 24 人物 + 二维码）；移动端调用系统分享（优先图片文件，其次链接），桌面端直接复制链接；弹窗内可保存图片、复制链接，并按环境显示安装提示。
- 分享元数据：`index.html` 新增 `og:title / og:description / og:image / og:url` 与 `twitter:card`，封面图 `assets/share/og-cover.png`（1200×630）。**如绑定自定义域名，请同步修改 `index.html` 中 `og:url`、`og:image`、`twitter:image` 的域名。**
- 平台引导：微信内置浏览器顶部提示“右上角 ⋯ → 在浏览器打开”（`sessionStorage: fwl-wx-tip`，每次会话一次）；iOS Safari 首次显示“添加到主屏幕”三步引导（`localStorage: fairy-word-land-ios-hint`，点“知道了”后不再显示）。
- manifest：新增 `id`、`display_override`、`shortcuts`（找一找 `?action=quest`、复习 `?action=review`）与 2 张 `screenshots`；有存档时通过快捷方式打开会直接进入世界并开始对应功能。
- 缓存：首访预缓存由 758 项增至 761 项（新增 3 张分享图）；`npm run pack` 的 zip 仍可直接上传，部署方式不变。
- 验证：`node tools/p6.mjs`（20 项）+ p0–p5 / interact / update 全量回归；截图 `docs/images/share-sheet-desktop.png`、`share-sheet-mobile.png`、`share-sheet-desktop-card.png`。


---

## v2.2 商店与城堡室内探索（2026-12-30）

- 新增两个可进入的室内场景（沿用小屋的室内框架，布局数据驱动、懒构建）：
  - **商店（童话杂货铺）**：12×8m、3 个区域（营业厅 / 仓库 / 收银角）、41 件物品、14 个新词（candy、chocolate、chips、lollipop、yogurt、crayon、sticker、cart、counter、money、coin、bag、tissue、box）。
  - **城堡（童话城堡一层）**：20×14m、6 个房间（门厅 / 王座厅 / 宴会厅 / 守卫室 / 藏宝室 / 公主房）、65 件物品、11 个新词（king、queen、prince、dragon、knight、sword、shield、throne、gold、gem、map）。
  - 其余物品全部复用已有 312 词；新增 25 词（全站 337 词）、新增 75 条音频（全站 1229 条 / 约 14.84MB）。
- 传送门：`src/interior/index.js` 的 `TOWN_PORTAL_DEFS` 配置化（小屋 / 商店 / 城堡），按钮文案「进小屋 / 进商店 / 进城堡」，出门「出小屋 / 出商店 / 出城堡」并恢复进门前位置；室内出口 portal id 改为 `<scene>_exit`。
- 音频分桶：`manifest.json` v4 新增 `indoorByScene`（home 135 / shop 14 / castle 11）；`sw.js` 生成 `LAZY_BY_SCENE`，进入某室内时页面发 `WARM_INDOOR { scene }` 只补齐该场景音频（首访预缓存仍 761 项不变，LAZY 共 480 条）。
- 修复：室内构建未设置 `obj.userData.home` 导致带漂浮动画的物品（气球）每帧报错、阻断相机与传送门提示的问题。
- 验证：`node tools/audit-layout.mjs`（29 项：通过 28 / 失败 0 / 警告 1）、`node tools/p7.mjs`（21 项）以及 p0–p6 / interact / update / verify-zip 全量回归；文档 `docs/INTERIORS.md`（自动生成）、截图 `docs/images/exp-shop-*.png`、`exp-castle-*.png`。
- 部署包：1244 个文件 / 12.30 MB（`npm run pack`）。


---

## v2.3 商店扩容与城堡扩建（2026-12-31）

- **商店（童话杂货铺）扩容**：12×8m（96㎡）→ **20×13m（260㎡）**，3 个区域（营业厅 105㎡ / 仓库 77㎡ / 收银角 78㎡），4 个门洞；物品 41 → **48 件**：商品不再散落地面，全部整齐摆放在 **10 组三层货架**上（层板顶面 y = 0.48 / 1.11 / 1.74，按类别成排：零食 / 饮品 / 水果 / 文具 / 玩具 / 日用），地面只留购物车、气球、盆栽、门垫、门、收银台、冷柜、收银员。
- **新增收银员（cashier）**：收银角柜台后的 NPC（🧑‍💼，带「…」聊天气泡），单击读词 `cashier`，再点一次弹出对话 / 问答（3 条独白 + 1 组问答，音色 Emma）；室内场景构建支持 `kind: npc`（复用 buildPerson）。
- **城堡（童话城堡一层）扩建**：20×14m（280㎡）→ **28×18m（504㎡）**，仍为 6 个房间（门厅 110㎡ / 王座厅 70㎡ / 宴会厅 81㎡ / 守卫室 81㎡ / 藏宝室 81㎡ / 公主房 81㎡），门洞加宽到 1.6–1.8m，7 盏点光；65 件物品重新分散布置，密度 0.23 → **0.13 件/㎡**；相机半径 12.6/14.6、小地图覆盖 ±18.4m。
- **数据**：新增单词 `cashier`（全站 337 → **338 词**，音标同步）；音频 1229 → **1240 条**（cashier 单词 3 + 对话 3 + 问答 5，约 15.01MB）；`manifest.json` 仍为 v4（`indoorByScene` shop 14 → 15，`indoorWords` 160 → 161）。
- **缓存**：首访预缓存 761 → **769 项**（+8：收银员对话与问答音频），`LAZY` 480 → **483 条**（shop 42 → 45）；部署包 1255 个文件 / 12.44 MB。
- **验证**：`node tools/audit-layout.mjs`（29 项：通过 28 / 失败 0 / 警告 1）、`node tools/p7.mjs`（**24 项**，新增商店扩容与货架整齐、收银员对话 / 问答、城堡扩容）；全量回归 p0–p6 / interact / update / verify-zip 通过。截图：`docs/images/exp-shop*.png`、`exp-castle*.png`。


---

## v2.4 温馨小屋扩容（2026-12-31）

- **户型**：19.6×13.2m（258.7㎡、11 个房间、16 个门洞、150 件）→ **28×19m（532㎡、13 个房间 + 东西向主走廊、19 个门洞、161 件）**，面积 +106%，物品密度 0.58 → **0.30 件/㎡**（落地碰撞件 0.24 → 0.12 件/㎡）。
- **布局**：北排 主卧 / 儿童房 / 厨房 / 洗衣房 / **储藏室（新）**；中间 **2.2m 宽东西向主走廊**（x -14..14，9 个房间门洞直接开向走廊）；中排 客厅 / 餐厅 / 卫生间 / 书房；南排 阳台 / 玄关 / 衣帽间 / **游戏室（新）**。入户门仍在南侧玄关（x=-1.6，宽 1.6m），出生点 (-1.6, 8.0)。
- **新房间与物品**：储藏室 6 件（2 货架 + 快递盒 + 篮子 + 行李箱 + 从洗衣房搬入的吸尘器）；游戏室 8 件（地毯 + 抱枕 + 玩具箱 + 摇摇马 + 皮球 + 积木 + 娃娃 + 泰迪熊，其中玩具箱/摇摇马从儿童房搬入）；11 件新家具全部复用已有单词（ball / blocks / doll / carpet / cushion / teddy bear / shelf / package / basket / suitcase），**无新增音频、无新增单词**。
- **相机 / 小地图**：相机半径 13.0/15.0、俯仰 0.68（0.45–1.1）、缩放 0.45–1.4；小地图覆盖 ±18.4m、雷达 10.5m、全图 17.4m；灯光 8 盏。
- **数据**：全站仍 338 词 / 1240 条音频 / SW 首访 769 项 / LAZY 483 条（小屋 135 词×3 = 405 不变）；室内物品 263 → **274 件**；部署包约 1255 文件 / 12.44MB。
- **验证**：`node tools/audit-layout.mjs`（29 项：通过 28 / 失败 0 / 警告 1）、`node tools/p4.mjs`（17/17）、`node tools/p5.mjs`（41/41，含小屋 14 个区域寻路、储藏室/游戏室点读、窗帘/浴帘/门垫/屋外点击）；p0–p3 / p6 / p7 / interact / update / verify-zip 全量回归；截图 `docs/images/exp-home-*.png`。


---

## v2.5 小屋扩容后的 review 优化（2026-12-31）

- **UX：当前房间 / 场地小标签**：左上角小地图下方新增 `#roomTag` 胶囊，实时显示「🏠 玄关 / 厨房 / 走廊…」或「📍 童话城堡」等；按真实时间 200ms 节流刷新，切换场景时重置，不在任何场地时自动隐藏。
- **Bug 修复**：① 小地图室内入户门 🚪 标记在小屋新户型（门在南墙 z=9.5 边缘）被画布裁切 → 坐标夹在画布内；② 餐厅东侧椅子嵌入墙面 0.05m → 外移；③ 玄关门扇物品与门洞重叠 → 右移到门洞右侧墙面；④ 宝宝餐椅挡住玄关↔餐厅门洞左侧 → 移到餐厅西北角。
- **性能：室内点光源精简**：小屋 8 → **6 盏**（走廊两盏合并为居中一盏，去掉儿童房一盏）、城堡 7 → **6 盏**（门厅两盏合并为一盏）；点光源减少可降低所有片元的逐灯着色开销（移动端收益更明显），画面亮度由半球光 + 环境光 + 剩余点光维持（截图复查无变暗）。
- **验证**：`node tools/audit-layout.mjs`（29 项：通过 28 / 失败 0 / 警告 1）、`node tools/p4.mjs`（**18 项**，新增房间标签用例 P4-3b）、p0–p3 / p5 / p6 / p7 / interact / update / verify-zip 全量回归。
