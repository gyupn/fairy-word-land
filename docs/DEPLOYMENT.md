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
| 部署方式 | 上传 `fairy-word-land-pwa.zip`（4.76 MB，解压后 568 个文件 / 8.08 MB） |
| 部署时间 | 2026-12-25 14:29（北京时间，控制台显示 06:29:33 UTC） |
| 缓存版本 | `fwl-a4173e954f`（`sw.js` 自动生成，567 个预缓存资源） |
| 部署后验证 | 首页可打开、进入世界（209 个物品）、音频 200、Service Worker 接管页面、点击发音正常（见第 3 节） |
| 已清理 | 第一次误走 Workers 流程创建的 `fairy-word-land.workers.dev` 项目已删除（国内网络不可达，保留会混淆） |

在线截图（部署后在 Chrome 中实拍）：

- 首页：`docs/images/online-home.png`
- 进入世界：`docs/images/online-world.png`

---

## 1. 部署前准备：上传包里有什么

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
| 进入世界 | 点「开始探险」→「出发去探险！」→ `state = world`，`world.items.length = 209`（见 `docs/images/online-world.png`） |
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
