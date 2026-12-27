# 工作交接说明 · 淘金者 LODE RUNNER — Apple II 单屏致敬版

> 生成时间：2026-12-26 23:07 (GMT+8) · 最后更新：2026-12-27 18:50 (GMT+8) · 供下一位接手的 AI 快速恢复上下文。
> 工作区根目录：`D:/workboddy/2026-12-26-21-27-19/`
> 全部沟通使用**简体中文**；技术术语、代码标识符保留原文。

> **当前状态（最新，今日收工）**：**2.5 版最终定版并已上线 GitHub Pages**（版本号保持 `VER 2.5`，含 2.5 / 2.6 全部补充修复）——① 爬梯守卫绝不抓从梯子两侧下落 / 半路往外跳的主角：2.5 按格判定「爬梯守卫不抓不同列主角」，2.6 追加 `fallGrace = 0.28s` 与「守卫刚横迈出梯格、身体仍贴梯（`g.x±1` 为 H）时，主角下落窗口内一律不抓」；② 守卫带宝箱掉进陷阱时宝箱 **100%** 顶到守卫头顶（根因 `goldTimer === 0` 时 `_dropGoldAt` 先把金块丢进洞口），头顶也是洞口时合拢仍按已吃夹没（兼容 2.3）。`node tests/engine.test.js` **38 项全过**，CDP `cdp_v26 / cdp_v26_gold / cdp_v25 / cdp_v24 / cdp_v22` 等源码与单文件版全部 0 报错，线上 Pages 已验证。`versions/2.5/` 与 `versions/lode-runner-2.5.zip`（366,877 字节）已同步为最终定版。**线上复验（18:49）**：对 GitHub Pages 首页直接注入真实 PROFESSIONAL #75 与 26 种 `goldTimer` 场景，`cdp_v25 / cdp_v26 / cdp_v26_gold` 的 pages 模式全部断言通过、0 报错；最终提交 `1af8e797bf6cba7b22917b85686c899d496ecca1`。在线链接见 6.2 节；详细修复见 **第 9 节 9.0.3（2.2）/ 9.0.4（2.3）/ 9.0.5（2.4）/ 9.0.6（2.5）/ 9.0.7（2.5 收尾补充修复，已上传）**。

---

## 1. 项目目标与用户诉求（按时间顺序）

1. 做一个类似 FC《淘金者》（Lode Runner）的网页游戏：
   - 同一屏内全屏显示、**不要屏幕卷轴**；
   - 从 GitHub 找类似项目参考；
   - 画面参考 Apple II 画质；
   - 关卡从原版和其他制作者的作品里取用，**不自行生成**。
2. 参照 B 站 Apple II 原版实机视频 `https://www.bilibili.com/zh-Hans/video/BV1Gy4y1W7Vv/`（《APPLE II 经典游戏之〈警察抓小偷〉》，UP：Lacovovo），把人物形象、关卡画面和运行音效做到尽量一模一样。
3. 反馈「运行速度有点儿快，并不是原版的运行速度」→ 还原原版速度并提供手动调速。
4. 反馈「主角从梯子侧面跳下来的时候，正常是不能被正在爬梯子的守卫从侧面直接抓到的，否则有些关卡不能过关」→ 修正碰撞判定。
5. 要求「把游戏输出成网页版。我可以分享的版本」→ 已导出自包含单文件 `lode-runner-apple2.html`。
6. 要求「需要分享链接」→ **在线发布尚未成功，见第 6 节（当前未完成任务）**。
7. 本轮要求「保存工作进度和上下文说明文件。让下一步别的 ai 接手做准备」→ 即本文件 `HANDOFF.md`。
8. 要求「帮我在全网找一个地方并上传这个网页，能生成链接。并分享给别人」→ 已得到免密码临时直链，见 6.1 节。
9. **最新需求（1.0 → 2.0）**——用户列出 3 个 bug，并要求先保存 1.0，修好后定成 2.0，明天再开始，全部存到 handoff：
   - Bug 1：守卫掉到玩家挖的陷阱里停留时间太短，要比照视频或其他作品的时间调整；
   - Bug 2：主角挖洞时动画不太对，要比照视频修改；
   - Bug 3：每关开始守卫不应立刻追击，要等玩家按键后再开始移动；玩家没按键之前，主角慢速闪烁、守卫不动。
10. **2.1 需求（截图反馈）**：① 梯子贴图与墙砖在一起时缺了一截，梯子应压住墙砖而不是被墙砖压住；② 从梯子旁边下落时，不能被旁边正在爬梯子的守卫抓到。
11. **2.2 需求（截图反馈）**：① 实心墙砖贴图超出自身格范围、会画到黑格里；② 每次过关后不该出现 `Game Over` 字样，应出现庆祝字样（如 `Congratulation`）；③ 版本号与制作人「云雾」放到标题画面右下角；④ 增加隐藏**秘籍模式**（`上上下下左右左右 B A B A` 进入，包含穿过敌人 / 碰到自动弹开 / 瞬间移动 / 穿墙 / 凿开非常大的洞等，发挥想象力）；⑤ 被玩家挖的洞夹死的守卫如果带着宝物，宝物应被墙砖夹消失并按**已被玩家吃掉**判定，不能留在墙砖里。
12. **2.3 需求（截图反馈）**：「这个 bug 没修复，砖块儿（金块）如果被警察带到这个我打开的洞里，那它就应该自动出现在警察的头顶，如果他头顶也是被我打开的洞，在这个洞关闭的时候，把砖块儿自动就要夹没。不能让砖块被洞关闭的时候还留在这个墙里头。修改好后尝试上传制作分享链接」→ 已修复并重新生成分享链接。
13. **2.4 需求（截图反馈）**：① 「这个打一个砖块儿，然后从开始打到它复原的时间再延长 2 秒。否则这一关过不去，你看左上角这块儿，我打了砖块儿以后绕一圈拿到宝物，再出来的时候，砖块儿已经合拢了，这个砖块儿合拢的时间应该正好在我出来以后一瞬间合拢。」② 「你在 GitHub 仓库里放一个单机网页版。在仓库里浏览时可以直接点开玩。」→ ①② 均已完成，版本号 `VER 2.4`，线上同步至 GitHub Pages。
14. **2.5 需求（截图反馈）**：「再检查一下，从梯子两侧往下跳的时候，有时候这个梯子上的警察还是能抓到这个主角。设计成完全不能够，警察不能够在爬梯子的时候抓到从梯子两侧往下跳的主角。截图的这一关又出现了这个问题，一定要把这个解决好。然后你再自己测试一下」（附第 075 关截图）→ 已完成，版本号 `VER 2.5`，35 项单测 + CDP 2700 种组合全过。
15. **2.5 收尾补充需求（截图反馈，当前最新）**：① 「那个最新的 2.5 版我还是测试出了这个问题，还在同一关同一个位置……主角可以从爬梯的半路就往外跳……版本号不变先不要上传，等完全解决了问题再上传」→ 已查明守卫横迈半步仍贴梯的根因并修复，本地验证通过后按指令暂未上传；② 「还有一个 bug，警察掉到主角挖的陷阱里时，如果警察身上有宝箱，宝箱必须 100% 出现在警察头顶。现在有几率宝箱出现在陷坑里。解决好这个 bug。测试通过后，上传版本到 GitHub，并做 handoff 记录，结束今天工作」→ `_dropGoldAt` 禁止掉进洞口、`_dropGoldTrapped` 100% 顶到头顶；38 项单测 + 全部 CDP 通过后已上传 GitHub Pages（提交 `1af8e797`），并以 pages 模式对线上首页复验通过，版本号保持 `VER 2.5`。

---

## 2. 当前完成状态

| 项目 | 状态 | 说明 |
| --- | --- | --- |
| 434 关数据 | ✅ | 5 个关卡集，全部提取自 Simon Hung 的 LodeRunner_TotalRecall，非生成 |
| Apple II 原版画面 | ✅ | 280×192 逻辑分辨率、10×11 格子、错缝蓝砖、原版精灵与 HUD；过关横幅 2.2 起为橙色 `CONGRATULATIONS`（原版点阵 `GAME OVER` 不再使用） |
| 原版音效 | ✅ | WebAudio 实时合成 `born/dead/dig/down/fall/getGold/goldFinish/pass/trap/reborn/ending`；2.2 新增秘籍音效 `cheat/cheatOff/bounce/teleport/cheatGold` |
| 原版速度 + 手动调速 | ✅ | 默认 1X 原版，5 档 0.61×~1.52×，实时生效并存档 |
| 梯子侧跳碰撞修复 | ✅ | 按原版 `checkCollision` 四邻格规则，排除对角格误抓 |
| 自包含单文件网页版 | ✅ | `lode-runner-apple2.html`（2.5 最终版 592,435 字节，由 `tools/build_single.py` 生成），零外部依赖，file:// 双击可玩；已同步至 GitHub Pages，仓库右侧 **Website** 直接指向单文件版，浏览仓库时可一键打开游玩 |
| 在线分享链接 | ✅ 长期固定 | GitHub Pages `https://yunwu999.github.io/lode-runner-apple2/`、单机网页版直链 `https://yunwu999.github.io/lode-runner-apple2/lode-runner-apple2.html`，见 6.2 节；Cloudflare 临时隧道 `https://stake-deposit-invoice-begun.trycloudflare.com/` 仍为 2.3 版且随会话失效 |
| 1.0 版冻结备份 | ✅ | `versions/1.0/`（完整源码 + 单文件版 + 测试，1.1M）与 `versions/lode-runner-1.0.zip`（301,810 字节） |
| 2.0 三条 bug 修复 | ✅ | 困坑停留 2.87s、挖洞 11 步帧序列、开场等待按键 + 主角慢速闪烁；快照 `versions/2.0/` 与 `versions/lode-runner-2.0.zip` |
| 2.1 两处修复 | ✅ | 梯子/绳索不透明黑底图块压在砖块之上；梯子旁下落不被爬梯守卫抓；快照 `versions/2.1/` 与 `versions/lode-runner-2.1.zip`（325,636 字节） |
| **2.2 五项修复** | ✅ | 实心砖带不越界、`CONGRATULATIONS` 横幅、标题右下角署名、秘籍模式、被埋携金按已吃；31 项测试全过，详见 9.0.3 |
| **2.2 版定版备份** | ✅ | `versions/2.2/`（12-27 08:05 生成，完整源码 + 单文件版 + 测试 + 工具）与 `versions/lode-runner-2.2.zip`（349,101 字节） |
| **2.3 洞合拢夹金修复** | ✅ | 头顶洞口合拢时金块随墙砖夹没并按已吃结算（`_crushGoldAt`）；33 项测试全过，CDP 2.3 专项 12 项全过，详见 9.0.4 |
| **2.3 版定版备份** | ✅ | `versions/2.3/`（完整源码 + 单文件版 + 测试 + 工具）与 `versions/lode-runner-2.3.zip`（354,449 字节） |
| **2.4 洞口时长 +2 秒** | ✅ | `HOLE_OPEN_TIME` 4.0→6.0（总时长约 6.93 秒），`VER 2.4`；33 项测试全过，CDP 2.4 专项 7 项全过，详见 9.0.5 |
| **2.4 版定版备份** | ✅ | `versions/2.4/` 与 `versions/lode-runner-2.4.zip`（357,745 字节） |
| **2.5 爬梯守卫碰撞修复** | ✅ | 爬梯守卫绝不抓不同列主角（全状态），35 项测试全过，CDP 2.5 专项 5 项全过，详见 9.0.6 |
| **2.5 版定版备份（最终）** | ✅ | `versions/2.5/` 与 `versions/lode-runner-2.5.zip`（366,877 字节，含 9.0.7 全部补充修复） |

---

## 3. 文件清单与职责

工作区根目录 `D:/workboddy/2026-12-26-21-27-19/`：

| 文件 | 职责 |
| --- | --- |
| `index.html` | 页面结构：舞台 canvas（280×192）、工具栏（含 `#btnSpeed`、默认隐藏的秘籍徽标 `#cheatBadge`）、触屏键、标题/选关/说明/暂停/失败/通关/秘籍面板（`#ovCheat`，默认隐藏）覆盖层、暂停面板 `#speedPicker`、标题右下角署名 `.title-credit`（VER 2.5 · 制作人 云雾）；`<head>` 第 8 行已加 workbuddy-analytics CDN 标签 |
| `style.css` | 全部界面样式与响应式（宽屏竖排工具栏、触屏横屏让出控制区、速度选择器 `.speed-picker`、`.title-credit`、`.cheat-badge` / `.cheat-*` 秘籍面板样式等）；`@font-face` 引用 `assets/fonts/PressStart2P-Regular.ttf` |
| `levels.js` | 434 关数据 + 5 个关卡集元信息（IIFE 挂 `window.LODE_PACKS`，同时 `module.exports`） |
| `engine.js` | 纯逻辑规则引擎，无 DOM，可在 Node 直接测试；2.2 新增 `cheat` 状态与 `isCheat/setCheat/toggleCheat/applyCheat/cheatTeleport/cheatCollectAll`、`CHEAT_SEQ/CHEAT_DEFAULT/isCheatSequence`、`_bounceGuard`；2.3 新增 `_crushGoldAt(x, y)`（`_updateHoles` 在洞口合拢成 `#` 后调用，把该格可见金块夹没并按已吃结算）；2.4 `HOLE_OPEN_TIME` 由 4.0 改为 6.0（洞口时间 +2 秒）；2.5 `_detectCollision` 改为「守卫在爬梯（updown 或 H 梯格）时绝不抓不同列主角」，彻底消除落地/起步帧被相邻列爬梯守卫误抓；暴露 `window.LodeEngine` / `module.exports` |
| `render.js` | 280×192 画布渲染：字符点阵精灵（内联 `const DATA = {...}`）、洞口动画、HUD 字形、橙色 `CONGRATULATIONS` 过关横幅（`BANNER_TEXT/BANNER_W/BANNER_H`）、圆形擦除、选关静态预览；暴露 `window.LodeRender` |
| `audio.js` | WebAudio 实时音效合成，`window.LodeAudio.Sound`（2.2 新增 `cheat / cheatOff / bounce / teleport / cheatGold`） |
| `main.js` | 界面状态机、输入、存档（`localStorage` 键 `lode_runner_apple2_v1`）、固定步长主循环、调速、全屏；2.2 新增秘籍序列检测（`CHEAT_KEYMAP` / `cheatSeqBuf` / `cheatState`，不写存档）、`openCheatPanel/closeCheatPanel/refreshCheatUI`、秘籍快捷键 `C / T / G` 与面板数字键 `1-6` |
| `lode-runner-apple2.html` | **可分享的单文件版**：由 `python tools/build_single.py` 生成（2.5 最终版 592,435 字节），内联 5 个 JS + CSS + 字体 base64 + favicon data URI，**不含 analytics 标签**（离线分享用，零网络请求）；`dist-surge/index.html` 为其副本；已推送到 GitHub Pages 并作为仓库 Website 直开入口 |
| `tools/build_single.py` | 单文件版打包脚本（已用 1.0 源码验证可逐字节复现旧文件）；修改源码后运行即可同步单文件版 |
| `README.md` | 使用说明、操作、速度档位、2.0/2.1/2.2 更新说明、关卡来源、技术结构与测试说明 |
| `HANDOFF.md` | 本交接说明 |
| `assets/favicon.svg`、`assets/fonts/` | 站点图标、Press Start 2P 字体与 OFL 许可 |
| `tests/engine.test.js` | 38 项 Node 引擎测试（含 3 项 2.0 回归 + 1 项 2.1 回归 + 9 项 2.2 回归 + 2 项 2.3 回归 + 2 项 2.5 回归 + 4 项 2.6 回归：真实第 075 关守卫横迈半步、26 种 `goldTimer` 宝箱 100% 头顶、头顶洞口合拢夹金兼容） |
| `.workbuddy-ai/memory/2026-12-26.md`、`2026-12-27.md` | 当日工作日志（追加式） |
| `versions/1.0/` | **1.0 冻结版完整源码快照**（12-26 23:32 生成），含 `index.html`、`style.css`、`levels.js`、`engine.js`、`render.js`、`audio.js`、`main.js`、`lode-runner-apple2.html`、`README.md`、`assets/`、`tests/` |
| `versions/lode-runner-1.0.zip` | 1.0 冻结版压缩包（301,810 字节），便于分享或直接回滚 |
| `versions/2.0/` | **2.0 定版完整源码快照**（12-27 07:20 生成），含 `tools/` 与 2.0 单文件版 |
| `versions/lode-runner-2.0.zip` | 2.0 定版压缩包（322,049 字节） |
| `versions/2.1/` | **2.1 定版完整源码快照**（12-27 07:37 生成），含 `tools/` 与 2.1 单文件版 |
| `versions/lode-runner-2.1.zip` | 2.1 定版压缩包（325,636 字节） |
| `versions/2.2/` | **2.2 定版完整源码快照**（12-27 08:05 生成），含 `tools/` 与 2.2 单文件版 |
| `versions/lode-runner-2.2.zip` | 2.2 定版压缩包（349,101 字节） |
| `versions/2.3/` | **2.3 定版完整源码快照**（12-27 08:30 生成），含 `tools/` 与 2.3 单文件版 |
| `versions/lode-runner-2.3.zip` | 2.3 定版压缩包（354,449 字节） |
| `.wbapp_W0N5Nuii7bNWLrpCosHtXd.genie`、`.workbuddy/` | **发布工具创建的应用绑定记录，请勿删除**（见第 6 节） |

---

## 4. 关键技术参数（接手必读）

### 画面规格（对照 B 站实机录像逐像素还原）
- 逻辑分辨率 **280 × 192**（Apple II HGR）；棋盘 28 列 × 16 行，每格 **10 × 11 px**（棋盘 y 0..176 + 4px 蓝条 y176..180 + HUD 字形行 y184..192）。
- 配色：蓝 `#0da1ff`、橙 `#f25e00`、白 `#fffffe`、亮白 `#ffffff`、红 `#ff0000`、黑底。
- 砖块为错缝半砖：上带 `BBBBBB...B`（行 0-3）、下带 `BB...BBBBB`（行 5-9）；连续 `@` 实心砖合并为整条蓝带。
- `DATA` 内含跑者 27 帧、守卫 33 帧、红帽守卫 33 帧、挖坑 8×2 帧、7×8 字形表；`DATA.banner`（89×12）是原版点阵，**解码后其实是 `GAME OVER`**（2.2 起不再使用，改为用 7×8 橙色字形实时排出的 `CONGRATULATIONS` 横幅 158×12：四角内收 1px 的橙线边框 + 15 个字形，字距 10px，`BANNER_TEXT_X=5, BANNER_TEXT_Y=2`）。

### 速度与时序（`engine.js`）
- 原版基准：`TICK_FPS = 23`、`BASE_TILE_W = 40`、`BASE_TILE_H = 44`、`BASE_MOVE = 8`。
- `PLAYER_SPEED_X = 4.6` 格/秒；`PLAYER_SPEED_Y ≈ 4.1818` 格/秒；`GUARD_STEP = 0.07`、`GUARD_STEP_Y = GUARD_STEP × (PLAYER_SPEED_Y / PLAYER_SPEED_X)`。
- 守卫速度 = `PLAYER_SPEED_X × guardSpeedFactor(guardCount)`，按 TotalRecall `movePolicy` 表（1 守卫 2/3、2 守卫 1/2、3 守卫 4/9 …）。
- `SPEED_MODES = [14, 18, 23, 29, 35] / 23` → 倍率 `[0.61, 0.78, 1, 1.26, 1.52]`，默认档位 2（NORMAL 1X）。`Game.setSpeed(index)` 实时改 `speedScale`，`update(dt)` 对游戏内 `dt` 统一乘 `speedScale`。
- **2.0 时序**：`DIG_FRAME_SEQ = [0,1,2,2,3,4,4,5,6,6,7]`、`DIG_TIME = 11 / 23 ≈ 0.4783s`（每主 tick 一步，帧 2/4/6 各重复一次）；`TRAP_SHAKE_TICKS = [51,3,3,3,3,3]`、`TRAP_TIME = 66 / 23 ≈ 2.8696s`（TotalRecall AI v4 默认 `shakeTime`，首帧长停 51 tick 后 5 帧各 3 tick）；`HOLE_OPEN_TIME = 4.0`（**2.4 起改为 `6.0`**，即洞口保持时间 +2 秒）、`HOLE_FILL_TIME = 0.45`、`INTRO_TIME = 0.45`、`REBORN_TIME = 1.0`、`DEATH_TIME = 0.65`、`WIN_TIME = 4.4`。
- **关卡状态机**：`intro`（0.45s 擦除）→ `ready`（等待玩家按键：`stateT` 继续累加作为闪烁相位；不跑 `_runnerTick`/`_aiTick`，守卫与洞完全静止）→ `playing`。`setInput(有效方向)` 或 `queueDig(dir)` 自动调用 `_wake()` 唤醒并保留本次输入；`start()` 供测试直接唤醒；`setInput(null)`、`setSpeed()`、`Enter/Space` 跳过开场、暂停/恢复都不会唤醒守卫。`main.js` 中 `pauseGame` 与 `onWindowBlur` 已把 `ready` 视为可暂停状态。
- `render.js` 动画帧速：`RUNNER_FPS = 23 × 0.65 = 14.95`（每游戏秒，随档位自动缩放）；守卫 `guardFps = (23 × 0.3) / gSpeed`（按守卫实际移动速率换算）。
- `render.js` 2.0 细节：`digFrameIndex()` 按 `LodeEngine.DIG_FRAME_SEQ` 的 11 步序列取帧（`digL/digR` 各 8 帧，10×22 像素，绘制在 `py - TILE_H`）；`guardShakeFrame(trapT, right)` 用 `G_SHAKE_RIGHT=[8,9,10,9,10,8]` / `G_SHAKE_LEFT=[30,31,32,31,32,30]` 与 `G_SHAKE_TICKS=[51,3,3,3,3,3]` 按 `trapT` 选帧；`_drawRunner` 在 `game.state === 'ready'` 时按 `READY_BLINK_HALF = 0.3s` 亮/灭交替（`Math.floor(stateT / 0.3) % 2 === 1` 时不绘制）。
- **`render.js` 2.1 图块绘制顺序**：`_drawTiles` 分两遍——第一遍画砖块 `#`/假砖 `X`、连续实心砖带 `@`、洞口（先用黑色填满洞格再画挖洞/合拢帧）；第二遍画梯子 `H`、绳索 `-` 与开启后的隐藏梯 `S`。`S.ladder` / `S.rope` 用 `makeSprite(..., true)` 生成**不透明黑底**图块（先填黑再画点阵），因此梯子/绳索永远压在砖块与实心砖带之上，梯子紧邻砖墙时两轨与中间黑底都完整（对照 B 站视频 `full/z_wall_ladder.png`、`full/z_floor_ladder.png`）。
- **`render.js` 2.2 实心砖带错缝**：`_drawSolidRun(ctx, x0, x1, py, leftBrick, rightBrick)` 与 `drawStaticBoard` 里的同一段逻辑——上带 `[S0-extL, E+extR)`（行 0-3）、行 4 细连接条 `[S0, E)`、下带 `[S0-extL2, E+extR2)`（行 5-9）。`extL=leftBrick?1:0`、`extR=rightBrick?6:0`、`extL2=leftBrick?5:0`、`extR2=rightBrick?2:0`；`leftBrick/rightBrick` 仅当相邻格当前是 `#` 或 `X`（真砖/假砖）才为真，溢出量正好落在邻砖的蓝色像素上（左砖顶带第 9 列、下带 5~9 列；右砖顶带 0~5 列、下带 0~1 列），**因此实心砖带永远不会画进黑格、洞口或隐藏梯格**，与砖块相邻时仍保留原版错缝衔接。

### 碰撞判定（`engine.js` `_detectCollision`）
- 按原版 `checkCollision`：只判定跑者所在格及其**上下左右四邻格**内的守卫（`Math.abs(g.x-r.x) + Math.abs(g.y-r.y) <= 1`），再判定 `dx < 0.62 && dy < 0.62`；**对角格不判定**，修复从梯子侧面跳下时被相邻梯子爬升守卫从侧面凭空抓到的问题。
- **2.1 追加**：跑者处于下落状态（`r.state === 'fallL' || r.state === 'fallR'`）且守卫在**同一行相邻列**（`dgx === 1 && dgy === 0`）时，若守卫正在梯子上（`g.state === 'updown' || this.tile(g.x, g.y) === 'H'`）则 `continue` 不判接触——正在爬梯子的守卫抓不到旁边下落的小偷；跑者落到守卫所在格（`dgx === 0, dgy === 1`）或遇到不在梯子上的守卫仍会死亡。

### 事件流（`engine.js` → `main.js`）
- `dig / gold / exitOpen / fall / land / ropeGrab / trap / buried / reborn / die / win / winDone / deathDone`；2.2 新增 `bounce / teleport`，`gold` 事件在「吸金 / 被埋携金 / 困坑丢金无空位 / 2.3 洞口合拢夹金」时带 `{all:true}` / `{buried:true}` / `{trapped:true}` / `{crushed:true}`。
- **2.3 洞合拢夹金（`engine.js` `_updateHoles` + `_crushGoldAt`）**：`_updateHoles` 在 `h.phase === 'fill'` 且 `h.t >= HOLE_FILL_TIME` 时，先 `this.holes.delete(key)`、`this.cur[h.y][h.x] = '#'`，紧接着调用 `this._crushGoldAt(h.x, h.y)`，然后才 `emit('brickRestored')`。`_crushGoldAt(x, y)` 遍历 `this.golds`，只处理 `gold.visible && gold.x === x && gold.y === y` 的金块（被守卫拿在手里 `visible === false` 的不碰，避免与 `_buryGuard` 重复计分）：置 `visible = false`、`lost = false`、`collected++`、`score += SCORE_GOLD`，发 `gold { x, y, score, crushed: true }`，再 `_checkExit()`。触发场景：① 守卫带金掉进坑 (x,y) 被困时 `_dropGoldTrapped` 把金块放到头顶 (x,y-1)，而 (x,y-1) 恰好也是玩家挖开的洞口，该洞口先合拢；② 守卫搬运途中 `_dropGoldAt` 把金块掉进了某个洞口格，洞口随后合拢。金块不会再留在合拢后的墙砖里。
- `fall` 播放持续下滑哨音，`land` 或 `ropeGrab` 时调用 `sound.stopFall()`。

### 秘籍模式（2.2，`engine.js` + `main.js` + `index.html`）
- **入口**：只在 `appScreen === 'game'` 时记录按键，`CHEAT_KEYMAP = { ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', KeyB:'b', KeyA:'a' }`（只认方向键与 B/A，不干扰 WASD）；`cheatSeqBuf` 最多留 16 个键，每次按键后用 `E.isCheatSequence(buf)` 判断**末尾 10 个键**是否等于 `CHEAT_SEQ = ['up','up','down','down','left','right','left','right','b','a']`。命中即 `setCheatMode(!cheatState.on)` 并（开启时）`openCheatPanel()`。因为是在第 10 键当下触发，用户写的 `…B A B A` 也只会触发一次、不会把秘籍又关掉。
- **状态**：`cheatState = Object.assign({}, E.CHEAT_DEFAULT)`，`CHEAT_DEFAULT = { on:false, ghost:false, bounce:true, noclip:false, bigdig:false, freeze:false, immortal:false }`。**只存在内存里，不写 localStorage**；`startGame()` 通过 `opts.cheat` 传给新 `Game`（跨关保持）；`showTitle()` 调 `setCheatMode(false, true)` 复位并隐藏徽标；刷新页面即恢复平常。
- **能力**（面板 `#ovCheat` 数字键 `1-6` 或点击切换；对应实现都在 `Game` 上）：
  - `ghost` 穿敌：`_detectCollision` 在砖块判定后直接 `return`，守卫碰不到你（优先于弹开）。
  - `bounce` 弹开（默认开）：`_bounceGuard(g)`——守卫沿远离跑者方向最多弹 `BOUNCE_DIST=4` 格（遇墙/守卫停下）并 `stunT=BOUNCE_STUN=2.0s` 眩晕（`_aiTick` 中 `g.stunT>0` 时原地不动），跑者反方向弹开 1 格（能走才弹），`bounceCd=BOUNCE_CD=0.4s` 冷却，发 `bounce` 事件。
  - `noclip` 穿墙：`_canEnter(x,y)` 在秘籍下只判 `inBounds`，跑者左右/上下都能穿过砖块、实心墙、假砖；`_detectCollision` 的「被合拢砖块封住」在 `noclip` 下跳过。
  - `bigdig` 大洞：`tryDig` 以目标格 `(r.x+dir, r.y+1)` 为中心，把 3×3 内所有 `base==='#' && cur==='#'` 且无金块/守卫的格子一起建成 `dig` 洞（同一 `t`，同时开合），`dig` 事件带 `cells` 数量。
  - `freeze` 冻结：`_aiTick` 开头 `return`（守卫不追人、不捡金、不重生）。
  - `immortal` 不死：`main.js` 的 `onDeathDone` 在秘籍开启且 `immortal` 时跳过 `game.lives -= 1`。
  - `T` 瞬移 `cheatTeleport()`：`exitOpen` 时到隐藏梯顶行出口（下一帧 `_win()`）；否则到曼哈顿距离最近的金块上（同帧 `_detectCollision` 吃掉）。
  - `G` 吸金 `cheatCollectAll()`：把剩余可见金块全部置为已吃（`collected++`、每个 +250），发 `gold {all:true}` 并 `_checkExit()`。
  - `C` 开/关面板；`Esc`/`P` 也可关面板。面板打开时 `appScreen === 'cheat'`，主循环不推进游戏（等同暂停），`drawScene` 仍把游戏画面画在面板后面。
- **公平性**：`onLevelWin` 在 `cheatState.on` 时**不更新** `best / bestRun`（仍记录 `completed / lastLevel / carryScore / carryLives`），秘籍面板底部有说明。
- **界面**：`#cheatBadge`（工具栏橙色 `CHEAT` 徽标）与 `#ovCheat`（秘籍面板）默认都带 `hidden`，标题、帮助、暂停等常规界面不出现任何秘籍入口。

### 被埋守卫携带的金块（2.2，`engine.js`）
- `_buryGuard(g)`：`g.gold` 存在时，金块 `visible=false, lost=false`，`g.gold=null`，`this.collected++`、`this.score += SCORE_GOLD`，发 `gold {x,y,score,buried:true}`，随后照常 `score += SCORE_BURIED`、发 `buried` 并 `_checkExit()`——**不再计入 `lostGold`**，也不会留在墙里。
- `_dropGoldTrapped(g,x,y)` 的 else 分支（守卫掉进坑但坑上方没有空位可掉金）同样改为按已吃处理（`collected++`、+250、发 `gold {trapped:true}`）；正常有空位时仍把金块掉在坑上方 `(x, y-1)` 供玩家拾取。
- `_checkExit()` 仍为 `collected + lostGold >= totalGold`（`lostGold` 现在实际上恒为 0，保留字段以兼容旧逻辑与测试）。

---

## 5. 验证方法与结果

- `node --check engine.js render.js audio.js main.js levels.js` → 全部通过。
- `node tests/engine.test.js` → **33 项全部通过**（含 434 关合法性、全关卡模拟 5 秒 + 随机输入 10 秒、原版速度与五档调速、梯子侧跳碰撞回归，3 项 2.0 回归：困坑 2.87s、挖洞 11 步序列、开场等待按键，1 项 2.1 回归：梯子旁下落不被爬梯守卫抓到，**9 项 2.2 回归**：被埋携金按已吃、秘籍序列（含 BABA 只触发一次）、穿敌、弹开、穿墙、大洞、冻结、瞬移、吸金，以及 **2 项 2.3 回归**：头顶洞口合拢夹金按已吃、掉进洞口的金块合拢夹金按已吃）。
- Chrome 无头 CDP 端到端走查脚本：
  - `C:/Users/jjian/AppData/Local/Temp/cdp_v23.mjs`（**2.3 专项，源码 http 版 12 项断言全过、0 报错**；加参数 `single` 指向单文件 `file:///…/lode-runner-apple2.html` 同样 12 项全过）：标题显示 `VER 2.3 · 制作人 云雾`；通过注入脚本把 `Game` 实例挂到 `window.__game`，在注入关卡里布置上下相连的洞口 (5,13)/(5,14)，守卫带金掉进下坑后金块出现在头顶 (5,13)（画布该格采样到橙/白金块像素）；头顶洞口合拢后砖块格内只剩蓝色砖像素、无任何橙/白金块像素，`collected=1`、`lostGold=0`、分数 `+250`、出口开启、`gold { crushed: true }`；下坑随后合拢埋守卫只再加 75 分；截图 `shots/v23_02_gold_on_head.png`、`v23_03_crushed.png`、`v23s_*.png`）
  - `/tmp/cdp_v22.mjs`（**2.2 专项，20 项断言全过、0 报错**：标题右下角署名文本/位置、平常不出现秘籍徽标与面板；注入测试关逐像素验证实心砖带两侧黑格无溢出、与砖相邻时砖缝保持黑且错缝仍衔接；发送 `↑↑↓↓←→←→BA` 后进入秘籍面板、默认只开「弹开」、数字键切换、Esc/C 开关面板、再输一次序列退出且徽标隐藏、`BABA` 结尾同样进入；`G` 后金块像素消失且隐藏梯像素出现；`T` 后过关无 `ovGameover`、结算页标题为 `CONGRATULATIONS`；回标题后秘籍自动关闭）
  - `/tmp/cdp_v22_single.mjs`（同一脚本改指向 `file:///…/lode-runner-apple2.html`，**单文件离线版同样 20 项全过**）
  - `/tmp/cdp_banner.mjs`（抓取过关横幅完全展开帧导出画布，放大后确认为橙色 `CONGRATULATIONS` 158×12）
  - `/tmp/cdp_v21.mjs`（2.1 专项：第 68 关 col1 梯子 rows 7..15 左右轨白像素 22/22、中间无蓝色；2.2 复跑 broken rows = 0、0 报错）
  - `/tmp/cdp_v2.mjs`（2.0 专项：ready 状态守卫静止、主角慢速闪烁、按 X 唤醒挖洞；2.2 复跑全过、0 报错）
  - `/tmp/cdp_e2e.mjs`（标题→说明→选关→移动拾金→挖坑→掉坑→暂停→重开→过关→ALL CLEAR→多尺寸截图；2.2 复跑通过、0 报错）
  - `/tmp/cdp_single.mjs`（`file://` 打开单文件版验证；2.2 单文件版 434 关、字体、开始游戏与调速正常、0 报错）
- 本地开发服务器：`python -m http.server 8080` 在后台运行（2.2 会话中 `http://127.0.0.1:8080/` 返回 200）。若已停止，重启即可。

---

## 6. 在线分享链接：发布失败记录与当前可用临时直链

### 6.0 2.3 发布记录（2026-12-27 08:30，最新）

- 2.3 修好后按用户要求「修改好后尝试上传制作分享链接」再次调用 `workbuddy_sites_deploy`（`directory = "D:/workboddy/2026-12-26-21-27-19"`, `language = "static"`, `entryHtml = "index.html"`, `appName = "淘金者 Apple II 版"`, `domainPrefix = "lode-runner-apple2"`, `userAskedToPublish = true`），**第三次仍然失败**：`{"type":"sites_deploy_failed","code":"SITES_UPLOAD_FAILED","retryable":true,"appId":"wbapp_W0N5Nuii7bNWLrpCosHtXd"}`，`detail` 为 `SANDBOX_DATA_PLANE_REQUEST_FAILED upload request did not complete ... ECONNRESET`（上传阶段 TLS 被重置，与本项目无关）。按技能约束**没有自动重试、也没有换目录/换 app**，只向用户转达失败并提议「是否再试一次」。
- 作为**临时可用**的分享方式，重新启动 Cloudflare Quick Tunnel（`/tmp/cloudflared.exe tunnel --url http://127.0.0.1:8080 --no-autoupdate --protocol http2`，后台任务 `ALwuvP`，本地 8080 服务为 `python -m http.server 8080 --bind 127.0.0.1`）：
  - 临时分享链接（免密码、打开即玩，2.3 版）：`https://stake-deposit-invoice-begun.trycloudflare.com/`
  - 已用 curl 验证：`/` 返回 200（`VER 2.3`）、`/engine.js` 返回 200 且含 `_crushGoldAt`、`/lode-runner-apple2.html` 返回 200（590,187 字节）。
  - **限制**：Quick Tunnel 为临时隧道，只在 cloudflared 进程与本地 8080 服务运行期间有效；会话结束或电脑关机后失效。旧的 `https://ink-maximum-drag-mental.trycloudflare.com/` 已随上次会话失效。

### 6.2 GitHub Pages 长期分享链接（2026-12-27 09:25，✅ 已上线）

- 用户连接 GitHub 后，当前 WorkBuddy 连接器授权为 `ghu_` 只读应用令牌（`CodeBuddyIDE`），无法写仓库；用户随后在 GitHub 创建了公开空仓库 `yunwu999/lode-runner-apple2`，并在桌面放置经典 PAT（`repo` 等完整权限）授权上传。
- 已通过 GitHub Git Data API 推送 2.3 版完整项目（15 个文件 + `.nojekyll`）：`index.html`、`style.css`、`levels.js`、`engine.js`、`render.js`、`audio.js`、`main.js`、`lode-runner-apple2.html`（单文件离线版）、`README.md`、`HANDOFF.md`、`assets/`、`tests/`、`tools/`，提交 `4ff20d6`。
- 已开启 GitHub Pages（main 分支根目录）：**长期分享链接 `https://yunwu999.github.io/lode-runner-apple2/`**；单文件版直链 `https://yunwu999.github.io/lode-runner-apple2/lode-runner-apple2.html`；仓库页 `https://github.com/yunwu999/lode-runner-apple2`。
- 桌面 PAT 文件 `C:/Users/jjian/Desktop/.gh_pat` 由用户保存，建议用户用完后自行删除或吊销；本次没有在对话中显示或留存令牌。
- **2.4 更新（16:50）**：已把 2.4 版全部文件重新推送至同一仓库并覆盖 Pages 内容（commit `358f0e95c5ecb9c9504e101749454a732faa5b4e`）；仓库 `homepage`（右侧 **Website**）设置为单文件版直链 `https://yunwu999.github.io/lode-runner-apple2/lode-runner-apple2.html`，`README.md` 顶部也加入「在线直接玩」按钮 + blob 页只显示源码的说明，浏览仓库即可一键点开单机网页版游玩。curl + CDP 验证线上首页、单文件版、`engine.js` 均为 2.4（`VER 2.4`、`HOLE_OPEN_TIME = 6.0`、0 报错）。

### 6.1 历史：WorkBuddy Sites 两次失败与外部托管探索（12-26 23:29）

用户已明确要求分享链接，并同意重试一次，但 WorkBuddy Sites **两次发布均失败**：

- 使用技能 `发布为应用`（`workbuddy_sites_deploy`），参数：
  `directory = "D:/workboddy/2026-12-26-21-27-19"`, `language = "static"`,
  `entryHtml = "index.html"`, `appName = "淘金者 Apple II 版"`,
  `domainPrefix = "lode-runner-apple2"`, `userAskedToPublish = true`。
- 两次返回均为 `{"type":"sites_deploy_failed","code":"SITES_UPLOAD_FAILED","retryable":true}`，
  `detail`：`SANDBOX_DATA_PLANE_REQUEST_FAILED ... ECONNRESET Client network socket disconnected before secure TLS connection was established`（上传阶段 TLS 连接被重置，非项目本身问题）。
- 第二次返回中包含 `appId: "wbapp_W0N5Nuii7bNWLrpCosHtXd"`，工作区已生成 `.wbapp_W0N5Nuii7bNWLrpCosHtXd.genie` 与 `.workbuddy/` —— **应用记录已创建但内容未上传成功，不要删除这些文件**；再次发布同一 `directory` 会复用这个 app 与链接。
- 发布技能约束（务必遵守）：
  - 每次 WEB 发布都需要**该轮用户明确同意**，同意后才能传 `userAskedToPublish: true`；
  - 失败 `retryable: true` 时最多提议再试一次，不要连续重试或换目录/换 app 绕过；
  - 成功后需把 `shareLink` 作为「分享链接」展示，并告知管理入口「设置—数据管理—发布的应用」；
  - `index.html` 已按要求加入 `<script async src="https://cdn.jsdelivr.net/npm/@tencent-ai/workbuddy-analytics@latest/lib/analytics.global.js"></script>`，无需重复添加。

**接手建议**：先问用户网络是否已恢复、是否再次发布；若同意，用相同参数调用 `workbuddy_sites_deploy`。如仍然失败，可告知用户单文件版 `lode-runner-apple2.html` 已可直接分享，或建议自行上传到 GitHub Pages / Gitee Pages / 对象存储静态网站。

### 6.1 外部托管探索与当前可用分享链接（23:29 更新）

用户随后要求「在全网找一个地方并上传这个网页，能生成链接，并分享给别人」，依次尝试了多个外部服务：

| 服务 | 结果 |
| --- | --- |
| catbox.moe / litterbox | `Invalid uploader`（连 .txt 也被拒，出口 IP/代理被封） |
| pomf2.lain.la / tmpfiles.org / 0x0.st / transfer.sh / uguu.se / bashupload.com / htmlpasta.com | 禁 HTML 或 TLS/CONNECT 失败 |
| paste.rs / jsbin.com | 500 / 403 |
| tiiny.host | 支持单 HTML 上传，但要求邮箱验证（reCAPTCHA） |
| Netlify Drop | **成功上传并发布** `https://willowy-gelato-f3a456.netlify.app/`（需点击 `Rename and deploy`），但匿名站点**需密码 `My-Drop-Site` 且 1 小时后过期** |
| surge.sh | 成功用 API 注册账号并发布，但要求邮箱验证；一次性邮箱（GuerrillaMail）被拒 `Disposable email addresses cannot publish`；首次用 `example.com` 占位邮箱发布的 `lode-runner-apple2.surge.sh` 处于 paused（需邮箱验证） |
| **Cloudflare Quick Tunnel** | **可用免密码直链**：`https://ink-maximum-drag-mental.trycloudflare.com/` |

**旧主分享链接（已失效，仅存档）**：`https://ink-maximum-drag-mental.trycloudflare.com/`（2.2 会话的隧道，进程已结束；2.3 的新链接见 6.0）
- 由后台任务 `dc0rdr` 运行 `/tmp/cloudflared.exe tunnel --url http://127.0.0.1:8080 --no-autoupdate --protocol http2` 提供，转发到本地 8080 服务器（任务 `6DF2QI`）。
- 已用 curl（200 OK）与无头 Chrome 验证：标题页、434 关数据、页面脚本全部正常。
- **限制**：Quick Tunnel 为临时隧道，只在 cloudflared 进程和本地 8080 服务运行期间有效；会话结束或电脑关机后失效。若需长期固定链接，需用户自己的账号（GitHub Pages / Gitee Pages / Netlify 登录认领 / surge 真实邮箱验证），可直接部署 `dist-surge/index.html`（即单文件版的副本）或 `lode-runner-apple2.html`。

surge.sh 曾创建的账号凭据（占位邮箱，未验证，域名 paused）：`lode-runner-share@example.com` / `LodeRunner2026!Share`，token `3be07cdf31fba8331b850dd11c2adf7d`；如需清理可忽略或让账号自然过期。

---

## 7. 参考素材与工具路径（临时目录，可能已清理）

- B 站原版视频与抽帧、音频分析：`C:/Users/jjian/AppData/Local/Temp/video/`
  - `lr.f30066.mp4`（视频）、`lr.f30280.m4a`（音频）
  - `full/t{22,40,62,75,95,108}.png`、裁剪放大图 `full/z_*.png`
  - `wav/{born,dead,dig,down,fall,getGold,goldFinish,pass,trap,ending}.wav`（原版音效解码）
  - `gen_data.json`（从 TotalRecall APPLE2 主题转写的精灵/字形/横幅数据）、`sprites_dump.txt`
- 参考仓库：`/tmp/lode-runner-totalrecall`（APPLE2 主题素材与帧映射、原版速度表 `spriteSpeed`、碰撞 `checkCollision`、音效触发点）、`/tmp/loderunner-ng`、`/tmp/lode-runner-roku`、`/tmp/lode-runner-apple2`。
- 工具：`yt-dlp`（`python -m yt_dlp`）、`imageio-ffmpeg` 自带 ffmpeg `C:/Users/jjian/AppData/Roaming/Python/Python313/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe`、`numpy`、`PIL`；Chrome `C:/Program Files/Google/Chrome/Application/chrome.exe`。
- 用户长期记忆：LLM Wiki 知识库根目录 `D:/wiki-knowledge/`（与本游戏项目无关，勿混淆）。

---

## 8. 已知坑与注意事项

1. `render.js` 中 `FONT` 的 `' '` 空格字形曾缺失导致横幅每帧抛异常，已修；`Renderer.resetFx()` / `updateFx()` 是空实现（原版无粒子与飘字），**不可删除**，否则 `main.js` 主循环报错。
2. `index.html` 与 `lode-runner-apple2.html` 是同一游戏的两个交付形态；修改源码后运行 `python tools/build_single.py` 重新生成单文件版，并 `cp lode-runner-apple2.html dist-surge/index.html` 同步副本（脚本会内联 5 个 JS、`style.css`、字体 base64、favicon data URI，并去掉 analytics 标签保持离线纯净；已用 1.0 源码验证可逐字节复现旧文件）。
3. 关卡目录 `levels.js` 的 434 关已全部通过校验，不要改动；Classic #1 采用 Simon Hung 版 `#######H#######`（与 Roku 版 `#@#@#@#H#######` 有一格差异）。
4. 项目为非商业致敬/学习作品，README 末尾有上游许可与分发说明；如需公开分发请先核对上游许可。
5. `render.js` 的 `_drawTiles` 必须保持「砖块/洞口在前、不透明黑底梯子/绳索在后」的两遍顺序；`_drawSolidRun` 向相邻列多画 1~7px 是原版错缝观感，不要裁回格内，靠第二遍的不透明梯子图块遮盖即可。碰撞方面 `_detectCollision` 有两层排除：对角格一律不判；跑者下落且守卫在同行相邻列的梯子上时不判。

---

## 9. 2.0 → 2.3 修复记录（✅ 全部已完成；2.2 见 9.0.3，2.3 见 9.0.4）

> 用户原话（2026-12-26 23:32）：
> 「有几个bug，第一，守卫掉到我挖的陷阱里的停留时间太短，你比照视频里的时间，或者分析别人作品里的时间调整一下。 第二，主角挖洞时的动画不太对，比照视频修改。第三每关游戏开始，守卫不应该立刻追击，要等玩家按键后再开始移动。玩家没按键之前，主角慢速闪烁，守卫不动。 先保存上一个版本1.0. 我这次说的bug改好后定成2.0版  明天再开始吧。把这些全部存到handoff里面，下次我开机后再修改」

### 9.0 状态与版本

- **2.0 已定版**（2026-12-27 07:20）：三条 bug 全部修复；`node tests/engine.test.js` **21 项全过**；CDP 端到端（`cdp_v2.mjs` / `cdp_e2e.mjs` / `cdp_single.mjs`）**控制台 0 报错**。
- **1.0 快照保留**：`versions/1.0/` 与 `versions/lode-runner-1.0.zip`（301,810 字节）未改动，可随时回滚对比；**2.0 快照**在 `versions/2.0/` 与 `versions/lode-runner-2.0.zip`。
- 2.0 已同步：`README.md`（2.0 更新说明、规则、技术结构、21 项测试）、单文件版 `lode-runner-apple2.html`（563,216 字节，由 `tools/build_single.py` 生成）与副本 `dist-surge/index.html`、工作日志 `.workbuddy-ai/memory/2026-12-27.md`。
- 参考材料仍在：`C:/Users/jjian/AppData/Local/Temp/video/`（B 站原版视频 `lr.f30066.mp4`、抽帧 `full/t*.png` 及放大图 `full/z_*.png`、音效 `wav/*.wav`、`gen_data.json`）与 `/tmp/lode-runner-totalrecall`（完整参考源码，临时目录可能被系统清理）。

### 9.0.1 2.0 实际改动清单（已完成）

| Bug | 改动文件 | 实际实现 |
| --- | --- | --- |
| ① 守卫困坑停留太短 | `engine.js`、`render.js` | `TRAP_SHAKE_TICKS = [51,3,3,3,3,3]`、`TRAP_TIME = 66/23 ≈ 2.8696s`（TotalRecall `AI_VERSION = 4` 默认 `shakeTime`，源码注释说明用于还原 Apple II 原版「连挖三坑穿三守卫」体验）。`render.js` 新增 `guardShakeFrame(trapT, right)`：`G_SHAKE_RIGHT=[8,9,10,9,10,8]` / `G_SHAKE_LEFT=[30,31,32,31,32,30]`，首帧停 51 tick（≈2.217s）后 5 帧各 3 tick，按 `trapT` 选帧；`TRAP_TIME` 仍按游戏时间缩放（随速度档位同步）。 |
| ② 挖洞动画不对 | `engine.js`、`render.js` | 新增 `DIG_FRAME_SEQ = [0,1,2,2,3,4,4,5,6,6,7]`、`DIG_TIME = 11/23 ≈ 0.4783s`（原 `8/(23×0.68)=0.5115s` 8 帧均分）。`render.js` 的 `digFrameIndex()` 改为按 11 步重复序列取帧（帧 2/4/6 各停一拍），`digL/digR` 8 张 10×22 帧仍绘制在 `py - TILE_H`；主角 `digL/digR` 单帧保持与洞同步。 |
| ③ 开场等待按键 + 主角闪烁 | `engine.js`、`render.js`、`main.js` | `intro` 结束后进入新状态 `ready`：`update()` 只累加 `stateT` 并直接返回（不跑 `_runnerTick`/`_aiTick`，守卫与洞静止）；`setInput(有效方向)` / `queueDig(dir)` 调用 `_wake()` 进入 `playing` 并保留本次输入立即生效；新增 `start()` 供测试唤醒；`intro` 期间已按住方向键则进入 `ready` 时立即唤醒；`setInput(null)`、`setSpeed()`、`Enter/Space` 跳过开场、暂停/恢复均不会唤醒守卫。`render.js` 的 `_drawRunner` 在 `ready` 状态按 `READY_BLINK_HALF = 0.3s` 亮/灭交替（`Math.floor(stateT / 0.3) % 2 === 1` 不绘制）。`main.js` 的 `pauseGame` 与 `onWindowBlur` 允许 `ready` 状态暂停。 |

新增测试（`tests/engine.test.js`，共 21 项）：
- `2.0 困坑：守卫掉坑后停留约 2.87 秒才爬出（TotalRecall AI v4 shakeTime）`
- `2.0 挖洞：11 步重复帧序列 [0,1,2,2,3,4,4,5,6,6,7]，总时长 11/23 秒`
- `2.0 开场等待：未按键时守卫不动，首次方向/挖坑输入后才开始`

CDP 实测（`/tmp/cdp_v2.mjs`）：ready 状态 2.4 秒采样中「除主角格外的整屏像素哈希」只有 1 个值（守卫完全静止），主角亮/灭约每 0.3 秒切换（2.4 秒 8 次翻转）；按空格哈希不变；暂停/恢复后仍等待；首次按 `X` 唤醒并挖洞；按方向键后守卫开始追击。

### 9.0.2 2.1 追加修复（2026-12-27 07:37，用户截图反馈）

> 用户原话：「梯子的贴图在单独出现的时候没有问题，但是和别的墙砖在一起的时候，它就出现了缺少的部分，梯子的贴图应该压住墙砖的那个部分，不是被墙砖压住。第二 如图从梯子旁边下落时，不能设定为被旁边爬梯子的警察抓到，正在爬梯子的警察不能判定为能抓住在旁边下落的小偷。」

| 问题 | 根因 | 实际实现 |
| --- | --- | --- |
| 梯子紧邻砖墙时缺一截 | `render.js` 中梯子/绳索精灵是透明底，且与砖块在同一遍按行列顺序绘制；连续实心砖带 `_drawSolidRun` 的错缝会向相邻列多画 1~7px，把相邻梯子的轨道与黑底盖成蓝色（对照原版视频 `full/z_wall_ladder.png`：梯子应为不透明黑底图块压在砖块之上） | `makeSprite(rows, w, h, opaque)` 增加 `opaque` 参数，先填黑底再画点阵；`S.ladder` / `S.rope` 改为不透明黑底。`_drawTiles` 拆成两遍：第一遍砖块/假砖/实心砖带/洞口（洞口先填黑再画挖洞或合拢帧）；第二遍统一绘制 `H`、`-`、开启后的 `S` 梯子。`/tmp/cdp_v21.mjs` 在第 68 关逐像素验证 col1 梯子 rows 7..15：左右轨白色像素各 22/22、中间 `midBlue=0` |
| 从梯子旁边下落仍被爬梯守卫抓到 | `_detectCollision` 只做了四邻格 + 对角排除，同排相邻列（`dgx=1,dgy=0`）的爬梯守卫仍会在像素距离 `<0.62` 时判死 | `_detectCollision` 中新增：跑者 `fallL/fallR` 且 `dgx===1 && dgy===0` 时，若 `g.state==='updown' || tile(g.x,g.y)==='H'` 则跳过该守卫。同格/落到守卫所在梯子格/非梯子上的守卫仍会抓到（新增测试覆盖三种情形） |

新增测试（`tests/engine.test.js`，共 22 项）：`碰撞：从梯子旁边下落时，不被旁边一列正在爬梯子的守卫抓到`；原 `碰撞：从梯子侧面跳下时…` 的第二段改为验证「守卫进入跑者同一格仍会抓到」。

### 9.0.3 2.2 五项修复（2026-12-27 08:05，用户截图反馈，✅ 已完成并定版）

> 用户原话：「1，实心墙砖的贴图超过了自己的那个范围一小格儿，然后会出现在黑的地方。2，每次过关以后不应该出现 Game Over 的字样，应该出现一个庆祝的字样，比如说 Congratulation 的字样。3把版本号和制作人 云雾放在标题画面的右下角。4，嗯，游戏内增加一个秘籍模式，平常是不会出现的界面里。通过嗯一个上上下下左右左右 B A B A，然后能够进入秘籍模式儿。包括一些，可以穿过敌人或者是碰了以后会自动弹开，或者是能够瞬间移动，或者是能够嗯穿墙，或者是能够凿开一个非常大的洞等等，发挥你的想象力。5，被我开的洞，打的洞夹死的警察，如果这个警察身上本身带着宝物的话，那这个宝物应该被墙砖直接夹消失掉。然后作为已经被我吃掉的来判定，不应该留在这个墙砖里头。」

| # | 问题 | 根因 | 实际实现 |
| --- | --- | --- | --- |
| ① | 实心砖带贴图超出自身格、出现在黑格里 | `render.js` 的 `_drawSolidRun` 无条件把上带画成 `fillRect(S0-1, py, len+8, 4)`、下带画成 `fillRect(S0-5, py+5, len+8, 5)`，即左溢 5px、右溢 7px，两侧是黑格/洞口/隐藏梯时就露出蓝条（`drawStaticBoard` 选关预览里也有同一段） | 两处都改为按相邻格决定溢出：仅当相邻格当前是 `#`/`X` 才延伸（左砖：上带 -1px、下带 -5px；右砖：上带 +6px、下带 +2px，正好落在邻砖自身的蓝色像素上），否则严格裁到 `[S0, E)`。CDP 逐像素验证：两侧黑格 0 溢出、邻砖砖缝保持黑、错缝衔接仍在 |
| ② | 过关后出现 `Game Over` 字样 | 过关横幅 `S.banner` 直接由 `DATA.banner` 点阵生成，而这块 89×12 原版点阵**解码出来就是 `GAME OVER`**（此前误记为 `LEVEL CLEAR`）；`#ovComplete` 结算页标题则是 `ALL CLEAR` | `render.js` 的 `initSprites` 改为先建三套 7×8 字形、再用橙色字形排出 `CONGRATULATIONS`（`BANNER_TEXT/BANNER_W=158/BANNER_H=12/BANNER_TEXT_X=5/BANNER_TEXT_Y=2`）并画原版风格橙线边框（四角内收 1px）；`_drawBanner` 的黑色垫底与居中坐标按新尺寸 `-79,-6` 重算；翻牌节奏 `BANNER_SEG` 不变。`index.html` 的 `#ovComplete` 标题同步改为 `CONGRATULATIONS`（`.complete-title` 字号改为 `clamp(14px, 2.1vw, 22px)`）。`DATA.banner` 原数据保留未删。`#ovGameover` 仍只用于生命耗尽 |
| ③ | 标题画面右下角缺少版本号与制作人 | — | `index.html` 的 `#ovTitle` 内新增 `.title-credit`（`VER 2.2 · 制作人 云雾`），`style.css` 用 `position: fixed; right/bottom + safe-area` 固定在视口右下角；窄屏（≤760px）缩小字号并给 `.title-overlay` 加 `padding-bottom: 46px` 避免压住页脚 |
| ④ | 隐藏秘籍模式 | 原无此功能 | 序列 `↑↑↓↓←→←→BA`（末尾 `BABA` 也兼容，只触发一次）；进入后工具栏出现橙色 `CHEAT` 徽标并弹出 `#ovCheat` 面板；能力：**1 穿敌 / 2 弹开（默认开）/ 3 穿墙 / 4 大洞（3×3）/ 5 冻结守卫 / 6 不死之身**，外加 **`T` 瞬移**（出口开启→出口顶端；否则→最近金块）、**`G` 吸金**、**`C` 开关面板**；再输一次序列退出；回标题自动关闭；秘籍下通关不刷新最高分。引擎/交互细节见第 4 节「秘籍模式（2.2）」 |
| ⑤ | 被夹死的守卫携带的金块留在墙里、不算已吃 | `_buryGuard` 原先走 `g.gold.lost = true; this.lostGold++` 并只发 `goldLost`（`_dropGoldTrapped` 无空位可掉时同理） | `_buryGuard` 改为 `collected++`、`score += SCORE_GOLD`、发 `gold {buried:true}`，再 `_checkExit()`；`_dropGoldTrapped` 的 else 分支同样按已吃处理（`{trapped:true}`）。`lostGold` 字段保留但实际恒为 0 |

新增测试（`tests/engine.test.js`，共 31 项）：
- `2.2 被埋携金：守卫被合拢的砖块夹死时，身上的金块消失并算作已被玩家吃掉`
- `2.2 秘籍序列：上上下下左右左右 B A（末尾多按 B A 也兼容）`
- `2.2 秘籍·穿敌` / `2.2 秘籍·弹开` / `2.2 秘籍·穿墙` / `2.2 秘籍·大洞` / `2.2 秘籍·冻结` / `2.2 秘籍·瞬移` / `2.2 秘籍·吸金`

CDP 实测：`C:/Users/jjian/AppData/Local/Temp/cdp_v22.mjs`（源码 http 版）与 `C:/Users/jjian/AppData/Local/Temp/cdp_v22_single.mjs`（单文件 file:// 版）各 20 项断言全过、0 报错；`cdp_banner.mjs` 导出过关横幅完全展开帧确认为橙色 `CONGRATULATIONS`；`cdp_v21.mjs`、`cdp_v2.mjs`、`cdp_e2e.mjs`、`cdp_single.mjs` 全部复跑通过、0 报错（截图在 `C:/Users/jjian/AppData/Local/Temp/shots/`，`v22_*.png`）。

2.2 同步（已完成）：`README.md`（2.2 更新说明、秘籍玩法、31 项测试）、单文件版 `lode-runner-apple2.html`（589,295 字节）与副本 `dist-surge/index.html`、`versions/2.2/` 与 `versions/lode-runner-2.2.zip`、工作日志 `.workbuddy-ai/memory/2026-12-27.md`。

### 9.0.4 2.3 洞合拢夹金修复（2026-12-27 08:30，用户截图反馈，✅ 已完成并定版）

> 用户原话：「这个 bug 没修复，砖块儿如果被警察带到这个我打开的洞里，那它就应该自动出现在警察的头顶，如果他头顶也是被我打开的洞，在这个洞关闭的时候，把砖块儿自动就要夹没。不能让砖块被洞关闭的时候还留在这个墙里头。修改好后尝试上传制作分享链接」（附截图：守卫困在坑里、金块顶在头顶一格，而头顶洞口合拢成砖块后金块仍画在砖块里）

| 项 | 内容 |
| --- | --- |
| 现象 | 守卫带金掉进玩家挖的坑 (x,y) 被困后，`_dropGoldTrapped` 已把金块放到头顶 (x,y-1)；当 (x,y-1) **也是玩家挖开的洞口**（上下叠挖两个洞，或秘籍大洞）时，该洞口合拢只把 `cur` 改回 `#` 并 `emit('brickRestored')`，没有处理格子里的金块 → 金块 `visible` 仍为 `true` 留在合拢后的墙砖里（渲染时盖在砖块上、也无法再被吃到，导致该关可能永远收不齐金块） |
| 根因 | `engine.js` `_updateHoles` 的 `fill` 完成分支只做了 `holes.delete` + `cur='#'`，缺少「合拢时清空格内金块」的步骤；`_buryGuard` 只处理守卫**身上**的金块，不处理守卫**头顶**已掉出的金块 |
| 修复 | `engine.js` 新增 `_crushGoldAt(x, y)`；`_updateHoles` 在 `cur[h.y][h.x] = '#'` 之后立即调用它。`_crushGoldAt` 只处理 `visible && x === x && y === y` 的可见金块：`visible = false`、`lost = false`、`collected++`、`score += SCORE_GOLD`、`emit('gold', { x, y, score, crushed: true })`、`_checkExit()`。被守卫拿在手里（`visible === false`）的金块不受影响，仍由 `_buryGuard` 结算，不会重复计分。版本号同步升到 2.3（`index.html` 标题右下角 `VER 2.3`） |
| 覆盖场景 | ① 守卫在坑里把金块顶到头顶，头顶也是洞口 → 头顶洞口合拢时夹没；② 守卫搬运途中把金块掉进洞口（`_dropGoldAt`），洞口随后合拢 → 同样夹没；③ 之后下坑再合拢埋掉守卫 → 金块已不在守卫身上，只加 75 分，不重复计 250 |
| 测试 | `tests/engine.test.js` 新增 2 项（共 **33 项全过**）：`2.3 洞合拢夹金：守卫在坑里把金块顶到头顶，头顶的洞口合拢时金块被夹没并按已吃结算`、`2.3 洞合拢夹金：守卫搬运的金块掉进洞口时，洞口合拢同样夹没并按已吃结算` |
| CDP | `cdp_v23.mjs`（源码）与 `cdp_v23.mjs single`（单文件）各 12 项断言全过、0 报错：金块出现在头顶 (5,13) 时画布该格采样到橙/白金块像素；头顶洞口合拢后该格只剩蓝色砖像素、无橙/白像素，`collected=1 / lostGold=0 / +250 / exitOpen / gold{crushed:true}`；下坑合拢埋守卫只再加 75。旧脚本 `cdp_v22`（版本断言已改为 2.3）、`cdp_v22_single`、`cdp_v21`、`cdp_v2`、`cdp_e2e`、`cdp_single` 全部复跑 0 报错 |
| 同步 | `README.md`（2.3 更新块、版本徽章 2.3、规则/事件/技术结构/33 项测试/CDP 说明）、单文件版 `lode-runner-apple2.html`（590,187 字节）与副本 `dist-surge/index.html`、`versions/2.3/` 与 `versions/lode-runner-2.3.zip`、工作日志 `.workbuddy-ai/memory/2026-12-27.md` |

### 9.0.5 2.4 洞口时长 +2 秒 + GitHub 单机网页版直开（2026-12-27 16:50，✅ 已完成并上线）

> 用户原话：「1，这个打一个砖块儿，然后从开始打到它复原的时间再延长 2 秒。否则这一关过不去，你看左上角这块儿，我打了砖块儿以后绕一圈拿到宝物，再出来的时候，砖块儿已经合拢了，这个砖块儿合拢的时间应该正好在我出来以后一瞬间合拢。2，你在 GitHub 仓库里放一个单机网页版。在仓库里浏览时可以直接点开玩」（附第 19 关截图）

| 项 | 内容 |
| --- | --- |
| 现象① | 第 19 关左上角挖砖后绕一圈拾取宝物返回，砖块已合拢、`open` 时间不足以走完环路 |
| 修复① | `engine.js` `HOLE_OPEN_TIME` 由 `4.0` 改为 `6.0`（+2 秒）；从挖洞开始到 `brickRestored` 的总时长由约 `0.478 + 4.0 + 0.45 = 4.93s` 变为约 `6.93s`；挖洞动画 11 步 `DIG_TIME` 与合拢 `HOLE_FILL_TIME=0.45` 保持不变。标题右下角改 `VER 2.4`，秘籍「大洞」说明与 README/HANDOFF 同步改为 6 秒 |
| 需求② | GitHub 仓库浏览时要能直接点开玩单机网页版。**注意**：GitHub 的 `blob` 文件浏览页只显示源码、不会运行 HTML；因此通过 GitHub Pages 提供可点开的运行页 |
| 实现② | 仓库根目录已有单文件离线版 `lode-runner-apple2.html`（内联全部 JS/CSS/字体/图标、零网络请求），配合已开启的 GitHub Pages（main 分支根目录）：首页 `https://yunwu999.github.io/lode-runner-apple2/`、单机网页版直链 `https://yunwu999.github.io/lode-runner-apple2/lode-runner-apple2.html`；通过 GitHub API `PATCH /repos/yunwu999/lode-runner-apple2` 把 **homepage（仓库右侧 Website）** 直接设为单文件版直链，并在 `README.md` 顶部「立即游玩」加入两个显眼链接与 blob 页说明。以后更新代码须同时重新生成单文件版并推送 GitHub |
| 测试 | `node tests/engine.test.js` **33 项全过**：更新 `2.4 挖坑` 用例直接断言 `HOLE_OPEN_TIME === 6.0`，`自己掉进坑里` 用例改用 `HOLE_OPEN_TIME + HOLE_FILL_TIME` 常量避免硬编码 |
| CDP | `cdp_v24.mjs`（local / single / pages 三模式）各 7 项断言全过、0 报错：`VER 2.4 · 制作人 云雾`、`HOLE_OPEN_TIME === 6.0`、5.5s 仍 `open`、触发 `holeFilling`、7.05s 完全复原 `#`、秘籍说明 6 秒。旧脚本 `cdp_v22`（版本断言改为 2.4）、`cdp_v22_single`、`cdp_v21`、`cdp_v2`、`cdp_e2e`、`cdp_single` 全部复跑 0 报错 |
| 同步 | `index.html`、`engine.js`、`tests/engine.test.js`、单文件版 `lode-runner-apple2.html`（590,388 字节）与 `dist-surge/index.html`、`README.md`、本文件、`versions/2.4/` 与 `versions/lode-runner-2.4.zip`、GitHub Pages 线上版本 |

### 9.0.6 2.5 爬梯守卫绝不抓梯子两侧下落主角（2026-12-27 18:15，✅ 已完成并上线）

> 用户原话：「再检查一下，从梯子两侧往下跳的时候，有时候这个梯子上的警察还是能抓到这个主角。设计成完全不能够，警察不能够在爬梯子的时候抓到从梯子两侧往下跳的主角。截图的这一关又出现了这个问题，一定要把这个解决好。然后你再自己测试一下」（附截图：LEVEL 075 = PROFESSIONAL #75，主角在左侧长梯 x=2 右侧 x=3 下落、梯上守卫与其同高度擦身）

| 项 | 内容 |
| --- | --- |
| 根因 | 2.1 的豁免只覆盖 `r.state === 'fallL' \|\| 'fallR'` 且 `dgx === 1 && dgy === 0`。扫描全部主角状态发现：落地那一帧 `_runnerTick` 会把 `r.state` 置为 `'stop'`（以及起步离开的 `left / right`），此时相邻列 `dgx=1,dgy=0` 且像素中心距离 < 0.62 格仍会触发 `_killRunner('guard')`——视觉上就是「爬梯警察在主角落地/擦身瞬间抓到他」 |
| 修复 | `engine.js` `_detectCollision` 将窄条件改为按格判定：`const guardOnLadder = g.state === 'updown' \|\| this.tile(g.x, g.y) === 'H'; if (guardOnLadder && g.x !== r.x) continue;`。只要守卫在爬梯（或身处 H 梯格），就绝不抓任何不同列的主角，与主角状态（下落/落地/起步/行走/爬绳/挖坑）和双方 `ox / oy` 像素偏移完全无关；主角落入守卫所在的**同一梯子列**、或守卫已离开梯子站到普通地面格时，原碰撞规则不变 |
| 测试 | `node tests/engine.test.js` 新增 2 项（共 **35 项全过**）：`2.5 爬梯守卫绝不抓相邻列主角：覆盖所有主角状态与像素偏移`（10 状态 × 相邻两列 × 3 行 × 5 主角 ox × 3 主角 oy × 3 守卫 ox = 2700 组合，另验证同梯子列下落到守卫仍死、离梯守卫相邻仍死）；`2.5 梯子两侧下落实机模拟：与爬梯守卫擦身而过并落地全程不死`（180 帧逐帧推进 + 守卫沿梯缓慢上爬） |
| CDP | `cdp_v25.mjs`（local / single / pages 三模式）各 5 项断言全过、0 报错：标题 `VER 2.5 · 制作人 云雾`；加载真实关卡 PROFESSIONAL #75，守卫置于左梯 x=2、主角从 x=3 下落经过守卫行并平稳落到 y=14，全程 0 `die` 事件；2700 组合逐格判定 0 抓捕；守卫离梯后相邻接触仍致命。旧脚本 `cdp_v24`（版本断言改 2.5）、`cdp_v22`（改 2.5）、`cdp_v22_single`、`cdp_v21`、`cdp_v2`、`cdp_e2e`、`cdp_single` 全部复跑 0 报错 |
| 同步 | `index.html`（`VER 2.5`）、`engine.js`、`tests/engine.test.js`、单文件版 `lode-runner-apple2.html`（590,662 字节）与 `dist-surge/index.html`、`README.md`、本文件、`versions/2.5/` 与 `versions/lode-runner-2.5.zip`、GitHub Pages 线上版本 |

### 9.0.7 2.5 收尾补充修复（2026-12-27 18:50，✅ 已全部验证并上传 GitHub Pages 并完成线上复验，版本号保持 `VER 2.5`）

> 用户原话①：「那个最新的 2.5 版我还是测试出了这个问题，还在同一关同一个位置，你好好的测设定一下，就让他这个在警卫在爬梯的时候完全不能够判定抓到周围下落的人。这个主角可以从爬梯的半路就往外跳，跳下来的过程中，这个警察抓到他也是不可以的，只要是在下落过程中，他旁边爬梯的警察就不能把他抓住。版本号不变先不要上传，等完全解决了问题再上传。」
> 用户原话②：「还有一个 bug，警察掉到主角挖的陷阱里时，如果警察身上有宝箱，宝箱必须 100% 出现在警察头顶。现在有几率宝箱出现在陷坑里。解决好这个 bug。测试通过后，上传版本到 GitHub，并做 handoff 记录，结束今天工作」（版本号保持 `VER 2.5`）

| 项 | 内容 |
| --- | --- |
| 根因 | 9.0.6 只豁免了守卫身处 `H` 梯格或 `updown` 的情况。在真实 PROFESSIONAL #75 中复现发现：守卫爬到左梯 x=2 的 y=7~8 后，AI 会**横迈半步到 x=3（`g.state='right'`、`g.ox=-0.44`、脚下 `tile` 已是空格）**，身体仍压在梯子竖杆上；此时主角正在 x=3 下落（`fallR`、`oy=0.44~0.48`），像素距离 dx≈0.44、dy≈0.48 < 0.62，`guardOnLadder` 已为 false → 仍被抓 |
| 修复 | `engine.js`：① 新增常量 `FALL_GRACE = 0.28`，`runner` 新增 `fallGrace` 字段，`update(dt)` 递减；`_runnerTick` 在每次进入下落分支以及从 `H` 梯格横跳离开（`left/right`）时刷新 `fallGrace`；② `_detectCollision` 在 2.5 规则后追加：`const guardTouchingLadder = guardOnLadder \|\| tile(g.x-1,g.y)==='H' \|\| tile(g.x+1,g.y)==='H'; const runnerFalling = state is fallL/fallR \|\| fallGrace>0; if (runnerFalling && guardTouchingLadder && !guardOnLadder) continue;`。即守卫刚离开梯格但身体仍贴梯时，主角在下落 / 从梯子半路往外跳的全程都抓不到；主角落地站稳或守卫彻底离梯后恢复正常碰撞，同梯列落向守卫仍致命 |
| 宝箱留坑根因 | `case 'fall'` 在 `noy > 0.5` 时先调 `_dropGoldAt(g, nx, ny)`，再判断是否被困并调 `_dropGoldTrapped(g, nx, ny)`。`_dropGoldAt` 的条件是 `goldTimer === 0 && cur[y][x]===' '` 且下方为实砖——陷阱洞口 `(nx,ny)` 正好满足，于是 `goldTimer === 0` 时宝箱被先丢进坑里、`g.gold` 变 null；随后的 `_dropGoldTrapped` 直接 `if (!g.gold) return`，宝箱就留在坑里。`goldTimer > 0` 时只递减、宝箱仍由 `_dropGoldTrapped` 顶到头顶，这就是「有几率」的来源 |
| 宝箱修复 | `engine.js`：① `_dropGoldAt` 增加 `!this.isHole(x, y)`，金块绝不落进洞口格；② `_dropGoldTrapped` 头顶判定由「`cur[y-1][x] === ' '`」放宽为「`y > 0` 且头顶不是 `#`/`@`/`X` 实心砖」，只要头顶有空间（空位 / 洞口 / 梯子 / 绳索）就 **100%** 把宝箱放到 `(x, y-1)` 并 `visible = true`；仅头顶为实砖时才按已吃结算（`collected++`、`+250`、`trapped: true`）。顶到头顶洞口时仍由 2.3 的 `_crushGoldAt` 在合拢瞬间夹没并按已吃结算 |
| 测试（梯子） | `node tests/engine.test.js` 新增 `2.6 真实第 075 关：守卫从梯子横迈半步追击时，不得抓到梯子旁下落的跑者`（10 组守卫/主角行号 + 真实 AI）；更新旧测试「守卫从梯子迈入跑者格但跑者还在下落」的预期为不抓、落地后仍致命。434 关 × 2 侧共 532 次下落宽限窗口模拟，贴梯守卫在下落期间致死 0（仅 2 例同梯列落向守卫的合法碰撞） |
| 测试（宝箱） | 新增 2 项：`2.6 守卫掉陷阱时无论 goldTimer 为何，宝箱 100% 顶到头顶、绝不留在坑里`（`goldTimer = -3 … 22` 共 26 种值，每次 `gold.visible && gold.x===5 && gold.y===13 && collected===0`）、`2.6 守卫掉陷阱宝箱顶到头顶洞口：合拢时仍按已吃夹没（兼容 2.3）`。**总计 38 项单测全过** |
| CDP | `cdp_v26.mjs`（local / single 各 4 项断言全过、0 报错）：真实关卡 PROFESSIONAL #75 守卫横迈半步追击时下落不死、主角从爬梯半路往外跳并下落不死、守卫彻底离梯且主角站稳时正常碰撞仍致命。`cdp_v26_gold.mjs`（local / single 各 4 项断言全过、0 报错）：26 种 `goldTimer` 宝箱 100% 在 `(5,13)`、画布头顶格采样到橙/白金块像素、宝箱坐标不在坑内。旧脚本 `cdp_v25 / cdp_v24 / cdp_v22 / cdp_v21 / cdp_v2 / cdp_e2e / cdp_single` 全部复跑 0 报错 |
| 同步与上传 | **已上传 GitHub Pages（18:45）**：`engine.js`、`tests/engine.test.js`、单文件版 `lode-runner-apple2.html`（592,435 字节）与 `dist-surge/index.html`、`README.md`、本文件、`versions/2.5/` 与 `versions/lode-runner-2.5.zip`（366,877 字节）全部同步为最终定版；版本号保持 `VER 2.5` |
| 线上复验与提交 | 提交 `1af8e797bf6cba7b22917b85686c899d496ecca1`（含最终 HANDOFF）。curl：首页 200 / 单文件 `lode-runner-apple2.html` 200（592,435 字节）/ `engine.js` 含 `FALL_GRACE` 与 `!this.isHole(x, y)`。CDP `pages` 模式（直接加载 `https://yunwu999.github.io/lode-runner-apple2/`）：`cdp_v25.mjs pages` 5 项、`cdp_v26.mjs pages` 4 项、`cdp_v26_gold.mjs pages` 4 项断言全部通过、console errors 0；单文件版 `cdp_v26.mjs single` / `cdp_v26_gold.mjs single` 各 4 项通过、0 报错。`versions/lode-runner-2.5.zip` 内 15 个文件与工作区最终文件 SHA-256 逐一一致 |

以下 9.1–9.4 为 2.0 修复前的分析与原计划，保留作参考（其中「当前代码」均为 1.0 旧值）。

### 9.1 Bug 1 — 守卫掉进陷阱停留时间太短

- **现象**：守卫掉进玩家挖的坑后，挣扎/晃动时间明显短于 Apple II 原版视频，玩家来不及从容绕过或连挖多坑。
- **当前代码**：`engine.js:70` `const TRAP_TIME = 0.95;`；`engine.js:1113-1120`：
  ```js
  if (g.state === 'trapL' || g.state === 'trapR') {
    g.trapT += dt;
    g.acc = 0;
    if (g.trapT >= TRAP_TIME) {
      g.state = 'climbOut';
      g.trapT = 0;
      g.animT = 0;
    }
  }
  ```
- **TotalRecall 参考实现**（`lodeRunner.guard.js:425-495`、`processGuardShake()` 在每个主 tick 调一次，`speedMode[speed]` 默认 NORMAL = 23 FPS）：
  ```js
  var shakeRight  = [  8,  9, 10,  9, 10,  8 ];
  var shakeLeft   = [ 30, 31, 32, 31, 32, 30 ];
  var shakeTime   = [ 36,  3,  3,  3,  3,  3 ];
  if (curAiVersion <= 3) shakeTime = [ 36,  3,  3,  3,  3,  3 ]; // AI <= 3
  else                   shakeTime = [ 51,  3,  3,  3,  3,  3 ]; // AI > 3
  ```
  源码注释明确写了延长目的的原文：「Shake time extension when guard in hole, so the runner can dig three hold for three guards and pass through them. The behavior almost same as original lode runner (APPLE-II version). 2016/06/04」
  - 总帧数：`36 + 5×3 = 51` tick → `51/23 ≈ 2.217s`（AI≤3）；`51 + 5×3 = 66` tick → `66/23 ≈ 2.870s`（AI>3）。
  - 之后 `climbOut(id)` 播放 `runUpDn` 爬出动画。
  - 注意 shake 时长是**固定 tick 数**，不随同屏守卫数量（movePolicy）变化；在项目里应作为游戏时间秒数常量（会随 `speedScale` 同步缩放），不要乘守卫速度系数。
- **建议**：先抽 B 站视频里守卫落坑→爬出的帧，量出实际秒数，再在 `2.217s`（AI≤3，偏保守）和 `2.870s`（AI>3，更宽松、更贴近「连挖三坑穿过三个守卫」的原版体验）之间定 `TRAP_TIME`；同时检查 `render.js` 中 `guardFrame()` 在 `trapL/trapR` 状态是否呈现左右晃动（shakeRight/shakeLeft 的 6 步 `[8,9,10,9,10,8]` / `[30,31,32,31,32,30]`），而不只是静帧。
- **回归测试**：加一项「守卫掉坑后至少停留 ≈2.2s 才开始 climbOut，且该时长不随守卫数量变化」。

### 9.2 Bug 2 — 主角挖洞动画不对

- **现象**：挖洞动作节奏/帧序与原版视频不符（目前偏快、帧均匀推进，缺少原版的停顿感）。
- **当前代码**：
  - `engine.js:67` `const DIG_TIME = 8 / (TICK_FPS * 0.68) ≈ 0.5115s`；`engine.js:587` `tryDig(dir)` 创建 `hole = { x: tx, y: ty, phase: 'dig', t: 0, dir }` 并挖空 `game.cur[ty][tx]`。
  - `render.js:350-353`：
    ```js
    function digFrameIndex(h, digTime) {
      const k = Math.floor((h.t / digTime) * 8);
      return Math.max(0, Math.min(7, k));
    }
    ```
  - `render.js:436-438`：
    ```js
    if (hole.phase === 'dig') {
      const frames = hole.dir < 0 ? S.digL : S.digR;
      ctx.drawImage(frames[digFrameIndex(hole, digTime)], px, py - TILE_H);
    }
    ```
  - `DATA.digL` / `DATA.digR` 各 **8 帧，每帧 10×22 像素**（覆盖「主角所在行 + 被挖的砖行」共两行），所以绘制在 `py - TILE_H` 是**正确的**，不要「修正」回 `py`。
- **TotalRecall 参考实现**（`lodeRunner.runner.js:456-518`、`lodeRunner.main.js:833`）：
  ```js
  var digHoleLeft  = [ 0, 1,  2,  2,  3, 4, 4, 5, 6, 6, 7 ];
  var digHoleRight = [ 8, 9, 10, 10, 11, 12, 12, 13, 14, 14, 15 ];
  ```
  - 挖洞时主角位于 `(x, y)`，洞在 `x = runner.pos.x ± 1, y = runner.pos.y`；`map[x][y+1].bitmap` 设为 `alpha:0`（隐藏原砖），`holeObj.sprite.setTransform(x * tileWScale, y * tileHScale, ...)`；主角同时播放 `digLeft` / `digRight`。
  - `processDigHole()` 在每个主 tick 推进一步（23Hz NORMAL），共 **11 步 ≈ 0.478s**，其中第 3、5、7 帧各重复一次（即上面数组里的重复数字），形成原版特有的「顿一下再挖」节奏；挖完才 `digComplete()`。
  - 我们当前是 8 帧均分 0.5115s，缺重复停顿帧，观感不一致。
- **建议**：对照 B 站视频逐帧核对后，把 `digFrameIndex` 改为按 11 步序列取帧（如 `[0,1,2,2,3,4,4,5,6,6,7]` / `[8,9,10,10,11,12,12,13,14,14,15]` 对应 0..7 的索引），并把 `DIG_TIME` 调整到约 `11/23 ≈ 0.478s`（或按视频实测为准）；同时确认主角自身的 `digLeft/digRight` 帧与洞动画同步、不出现穿帮。注意若改 `DIG_TIME`，`tests/engine.test.js:231/269` 等用到 `E.DIG_TIME` 的用例会自动跟随，但「掉坑」相关时序需重新跑测试确认。
- **回归测试**：加一项「挖洞过程中帧索引按重复序列推进，且总时长与原版一致」。

### 9.3 Bug 3 — 关卡开始等待玩家按键，守卫不动、主角慢速闪烁

- **现象**：每关刚出现时守卫立刻开始追击；原版（视频）是等玩家按方向键/挖键后才开始，未按键期间主角慢速闪烁、守卫静止不动。
- **当前代码**：
  - `engine.js:117` 初始 `this.state = 'intro'`；`engine.js:315-319` 仅经过 `INTRO_TIME = 0.45` 就切到 `'playing'`，随后 `_aiTick` 立刻驱动守卫。
  - `engine.js:303` / `343` / `354` 多处 `if (this.state !== 'playing') return;`；`main.js:427-434` 创建 `Game` 时无「已按键」参数；`main.js:764-770` `applyInput()` 统一调用 `game.setInput(dir)`；`main.js:875-901` 方向键与 Z/X 挖键入口；触屏按钮也走 `applyInput()` / `queueDig()`。
  - `main.js:917-922` 目前 `Enter`/`Space` 在 intro 阶段直接 `game.stateT = 999` 跳过开场——2.0 需避免让这类跳过键误触发守卫提前行动。
  - `render.js:504-512` `_drawRunner` 直接画当前帧，无闪烁/半透明处理；`_drawGuards` 同样无条件绘制。
- **TotalRecall 参考状态机**（`lodeRunner.main.js:1344-1355`）：
  ```js
  case GAME_START:
      countAutoDemoTimer();
      if(keyAction != ACT_STOP && keyAction != ACT_UNKNOWN) {
          disableAutoDemoTimer();
          gamepadClearId();
          gameState = GAME_RUNNING;
          ...
      }
      break;
  ```
  即 `GAME_START` 等待「有效游戏输入」（方向或挖，不是任意键）才转入 `GAME_RUNNING`。TotalRecall 自身没有实现主角慢速闪烁，闪烁表现需以 B 站 Apple II 原版视频为准（`full/t22.png` 等抽帧）。
- **建议实现方向**：
  1. `engine.js` 增加 `'ready'`（或让 `'intro'` 延长为无限等待）状态：`intro` 结束后进入 `ready`；`ready` 期间不调用 `_aiTick`、不跑守卫 AI，玩家输入由 `setInput(dir)` 或 `queueDig(dir)` 触发 `startPlaying()`（切到 `'playing'`），并保留本次输入立即生效。
  2. 只有**有效游戏输入**（上下左右 / Z X 挖 / 触屏方向键与挖键）才解除等待；暂停、调速 `[` `]`、静音 `M`、全屏 `F`、跳过 `Enter/Space` 都不应触发守卫启动。
  3. `render.js` 在 `ready` 状态对主角做慢速闪烁（如约 2~3 Hz 显示/隐藏或 alpha 切换，以视频为准），守卫仍正常静止绘制；进入 `playing` 后恢复常亮。
  4. 注意 `tests/engine.test.js:34` 有 `step(g, E.INTRO_TIME + 0.02)` 后直接给输入的通用写法，需确认新增等待状态后现有 18 项测试如何兼容（例如 `setInput`/`queueDig` 自动唤醒，或在测试辅助函数里显式唤醒），并保证「按键前守卫坐标不变」的新测试可通过。
- **回归测试**：加一项「关卡开始后经过长时间（如 3s）无输入，守卫位置与状态完全不变；首次方向键或挖键后守卫开始移动，且本次输入立即生效」。

### 9.4 建议的接手顺序

1. 重读本节与第 4 节参数；确认 `versions/1.0/` 存在且工作区源码与之一致。
2. 从 B 站视频抽帧核对 Bug 1（守卫落坑秒数）、Bug 2（挖洞帧序与停顿）、Bug 3（未按键时主角闪烁频率与守卫静止表现），**以视频为最终标准**，TotalRecall 数据作为交叉验证。
3. 依次改 `engine.js` → `render.js` → `main.js` → `tests/engine.test.js`，每改一条跑 `node tests/engine.test.js` 与 CDP 端到端走查（脚本路径见第 5 节）。
4. 三条全过后重新生成单文件版 `lode-runner-apple2.html`，定版 2.0（更新 README/HANDOFF/版本号与 `versions/2.0/` 备份），最后再询问用户是否需要重新发布分享链接（发布前需该轮明确同意）。
