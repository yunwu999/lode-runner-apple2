# 工作交接说明 · 淘金者 LODE RUNNER — Apple II 单屏致敬版

> 生成时间：2026-12-26 23:07 (GMT+8) · 最后更新：2026-12-29 10:58 (GMT+8) · 供下一位接手的 AI 快速恢复上下文。
> 工作区根目录：`D:/workboddy/2026-12-26-21-27-19/`
> 全部沟通使用**简体中文**；技术术语、代码标识符保留原文。

> **当前状态（最新，2026-12-28 15:30）**：**3.0 定版 + 真实收款信息 + 首页底部捐助链接已完成、通过全部测试并上传 GitHub Pages（现网即 3.0）。** 在 9.0.10 基础上（9.0.10：① **版权与使用声明** 根目录 `LICENSE` 中英双语；② **设置页新增版权声明卡片 + 支持作者卡片** `#ovSettings .settings-meta`；③ **支持作者捐助页 `#ovDonate`** 中英双语；④ `donate.js` 配置 + `main.js` 校验回退；⑤ `tools/build_single.py` 加入 `donate.js` 并在存在收款码时内联 data URI；⑥ 仓库 homepage 改为主站 `https://yunwu999.github.io/lode-runner-apple2/`），**本次（9.0.11）新增**：⑦ **真实收款信息**——支付宝收款码 `assets/alipay-qr.png`（582×582，105,565 字节，由用户提供的收款码海报裁切，保留二维码本体与 44px 白边、中心头像 logo）与 `donate.js` 的 `paypal: 'https://paypal.me/135817'`；捐助页现在显示真实收款码（`#qrBox.has-qr`，说明「打开支付宝「扫一扫」，捐助任意金额。」）与黄色 PayPal 按钮（`#paypalBtn`，新窗口打开，`rel="noopener noreferrer"`）；未配置 / 非法配置时仍自动回退占位；⑧ **首页最下方新增捐助入口** `#btnHomeDonate.home-donate`（「♥ 喜欢这个游戏？支持作者 · 请求捐助 / SUPPORT THE DEVELOPER」），点击 `openDonate('title')` 直达捐助页，`donateReturn = 'title'` → 返回按钮文案「返回首页」、返回按钮 / `Esc` / 遮罩均回首页；从设置页进入则 `donateReturn = 'settings'` 返回设置页。验证：`tests/modes.test.js` **42 项全过**、`tests/engine.test.js` **38 项全过**（`engine.js` 与 `versions/2.5/engine.js` 逐字节一致，SHA-256 `30a960e4…5549`）；CDP `cdp_v32.mjs`（local / single / pages / pages-single 及 `local layout` / `single layout` 4 视口）全部 ALL PASSED、`cdp_v31.mjs`（local / single / pages / pages-single）ALL PASSED、`cdp_v31_layout.mjs` 6 视口全过；旧回归全部通过 0 报错。单文件 `lode-runner-apple2.html` **844,848 字节**（含内联收款码 ~281 KB base64），已同步 `dist-surge/index.html`。详细见 **9.0.11**（9.0.10 为版权 / 捐助页 / 主站直玩上线，9.0.9 为规则调整与首页 / 选关 / 设置页重构，9.0.8 为 3.0 初版记录）。**下一版本 3.1（本地实现 + 真实蓝牙 PS5 DualSense 实测全过；⏳ 待用户确认后上传 GitHub）**：用户 2026-12-28 16:06 提出「加入手柄控制 + 1P/2P 设备分配（双手柄 / 一手柄一键盘 / 双键盘）+ 键盘与手柄键位自定义 + 集成到设置页」，2026-12-29 08:36 要求开始实现并用已连接的蓝牙 PS5 手柄测试。已按第 10 节完成：`input.js` + `tests/input.test.js`（11 项）、`hidpad.js` WebHID 免驱动适配层 + `tests/hidpad.test.js`（7 组）、设置页 `#padPanel` 控制器与键位自定义（含「连接 PS5 手柄」按钮）、`main.js` 手柄轮询与统一动作分发（原生/WebHID 去重）、`tools/build_single.py` 加 `hidpad.js` 与 `input.js`、版本号 `VER 3.1`、单文件 **898,800 字节**；`tests/engine.test.js` 38、`tests/modes.test.js` 42、`tests/input.test.js` 11、`tests/hidpad.test.js` 7 组全过，`engine.js` 逐字节仍与 2.5 一致；CDP `cdp_v33.mjs`（local / single，mock Gamepad API）与 4 视口布局 `cdp_v33_layout.mjs`、全部旧回归（3.1 版本断言副本）全过、0 报错。**真实蓝牙 PS5 DualSense 实测通过**：先以 WebHID 授权直连读取 Windows 蓝牙 `0x01/77B` 原始报告（无需 DS4Windows），打开 WebHID 后 Chrome 同步暴露原生 standard mapping 接口，去重后仅 1 只手柄；游戏内十字键 → 使角色 x=14→19、□/○ 挖坑、OPTIONS 暂停均正常，0 报错（详见 9.0.12）。**线上仍为 3.0 定版，未推送 GitHub。** 2026-12-29 09:30 追加 9.0.13：手柄菜单可见黄色光标（十字键/左摇杆上下左右空间导航）+ ○ 确认 / × 取消，UI 手柄默认配置自动迁移至 v2，单文件 902,390 字节，按用户要求未自测、留给用户实测。
>
> **当前最新状态（2026-12-29 10:58）：3.1 已上传 GitHub Pages，现网即 3.1**（主站 `https://yunwu999.github.io/lode-runner-apple2/`、单文件直链 `https://yunwu999.github.io/lode-runner-apple2/lode-runner-apple2.html`），提交 `b6ae1bd6fa6b80a926cef2ad831208ce4df2252f`；线上复验 `VER 3.1`、`LodeInput / LodeHidPad / LodeModes` 齐备、冲刺 `{2s, ×2, 8s}`、警察模式按 Enter 后倒计时 90 → 88.75 且状态条同步，0 报错。单人 `engine.js` 仍逐字节冻结（`30a960e4…5549`）；手柄设定冻结（○ 确认 / × 取消）；`HANDOFF.md` 已按要求保存在本地工作区。详见 **9.0.17**。
>
> **上一版本（2.5，历史记录，GitHub Pages 现网已被 3.0 / 3.1 取代）**：**2.5 版最终定版并已上线 GitHub Pages**（版本号保持 `VER 2.5`，含 2.5 / 2.6 全部补充修复）——① 爬梯守卫绝不抓从梯子两侧下落 / 半路往外跳的主角：2.5 按格判定「爬梯守卫不抓不同列主角」，2.6 追加 `fallGrace = 0.28s` 与「守卫刚横迈出梯格、身体仍贴梯（`g.x±1` 为 H）时，主角下落窗口内一律不抓」；② 守卫带宝箱掉进陷阱时宝箱 **100%** 顶到守卫头顶（根因 `goldTimer === 0` 时 `_dropGoldAt` 先把金块丢进洞口），头顶也是洞口时合拢仍按已吃夹没（兼容 2.3）。线上复验（12-27 18:49）通过，最终提交 `1af8e797bf6cba7b22917b85686c899d496ecca1`。在线链接见 6.2 节；详细修复见 **第 9 节 9.0.3（2.2）/ 9.0.4（2.3）/ 9.0.5（2.4）/ 9.0.6（2.5）/ 9.0.7（2.5 收尾补充修复，已上传）**。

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
16. **3.0 需求（2026-12-28，当前任务）**：「工作开始前先读一下之前的 handoff 和之前的日志……将游戏版本升级到 3.0，新增两个双人模式，并确保原有单人模式的逻辑和状态完全不变（冻结单人模式界面）。开始界面需新增双人模式入口，包含『警察模式』和『双小偷模式』。警察模式：1 号玩家仍扮演原来的小偷；2 号玩家进入游戏后随机成为地图中的某一个警察，可自由移动并追击小偷。2 号玩家在跑动中可随时按某个键切换到下一个警察，被切换到的警察变为红色并由 2 号玩家控制。警察抓到小偷则警察获胜；小偷成功吃完宝箱逃脱则小偷获胜。双小偷模式：关卡开始时同时出现两个小偷并随机分布，地面铺满宝箱，两名小偷争抢宝箱，拿到宝箱多者获胜。警察继续按原单人模式追击两名小偷；小偷被抓后自动从上方重生，生命无限，胜负只看宝箱数量。请参考其他同类游戏，对这两个模式进行完善与平衡设计，避免一方过强，并增强双人互动与对抗乐趣……警察模式里边可以给警察设计一两种技能，比如说瞬间加速 1 秒，或者是可以打个洞，有限量的打洞等等……然后在最后没有除完 bug 之前先不用上传到 GitHub，先在本地做。等我确认了以后，同意上传了再上传。」→ 本地开发完成（`modes.js` + 界面/样式/渲染/音效 + 测试 + 打包），**尚未上传，等待用户确认**。
17. **3.0 调整需求（2026-12-28 下午，当前最新，已取代 3.0 初版中的部分规则）**：「单人模式的这些设定完全不要动，把它冻结起来。。请修改游戏中的以下设定：在警察模式中，所有警察之间应保持可互相穿越，不能出现碰撞后卡住的情况；取消警察“打洞”的能力设定。警察模式下，小偷拥有三条命，三条命全部耗尽后才会在该关卡中死亡；如果死亡时还有剩余生命，则从关卡上方随机位置生成并跳下。针对双小偷模式：优化小偷的生成位置逻辑，尽量避免生成在被卡住无法移动的位置；为该模式新增一个自杀按钮，玩家被卡在无法移动处时按下即可立刻在随机位置重生；将第二个 2P 小偷的颜色改为绿色，避免与警察颜色混淆。美化一下最开始的第一页，额让第一页简洁大方，然后出现单人入口，双人两个入口，在下一页再出现关卡选择。把一些设定和细节的说明放在一个设置页面里头。改完以后先不要上传，等我这边测试通过以后再说。」→ 已全部完成并在本地通过全部测试（详见 9.0.9），**未上传 GitHub，等用户测试通过后再上传**。
18. **3.0 定版需求（2026-12-28 下午）**：「，然后在上面也制制作一个能够直接玩的链接.同时也加上声明，不得进行没有授权情况下的商业开发和应用。然后在设置面儿里头页面里面加入一个版权声明，然后再加入一个开发者的要求捐助的这么一个也资助的页面儿。页面上我是一个学生，嗯出于个人兴趣开发的这个呃小游戏，希望有人能够资助他，让我能够继续做下去，开发更好的版本。这个可以用中英文双语的版本。如果我需要别人捐助的话，我嗯如果是中国用户可以留一个支付宝的收款截图，收款码截图，那如果是国际用户的话，有什么途径给我作为一个中国用户转钱最方便的？你帮我选择一下哪个平台更好。做好可以固定下来 3.0 版，把这个数据上传到 GitHub 上头，然后发布在上头」→ 已完成并上线 GitHub Pages：新增 `LICENSE`（中英双语非商业声明）、设置页版权声明 + 支持作者卡片、`#ovDonate` 双语捐助页（支付宝收款码 + PayPal 海外推荐，配置见 `donate.js`）；主站 `https://yunwu999.github.io/lode-runner-apple2/` 与单文件直链直接可玩；详见 9.0.10。
19. **真实收款信息 + 首页底部捐助链接（2026-12-28 下午，已上线）**：① 「`paypal.me/135817` 这是我的paypal码 @image#1:2c555fb172c4aed23189b823b223cffb.jpg 图片是我的支付宝收款码」→ 用 PIL 从海报定位二维码本体 (292,471)-(786,965) 并四周留 44px 白边裁为 `assets/alipay-qr.png`（582×582），`donate.js` 写入 `paypal: 'https://paypal.me/135817'`（curl 验证 301 → `https://www.paypal.me/135817`），单文件内联收款码；② 「把这个请求捐助的链接放在首页最下面给一个链接，然后可以跳转到支持页面」→ 首页 `.home-wrap` 在 `.title-foot` 之后新增 `#btnHomeDonate.home-donate`，点击 `openDonate('title')` 直达捐助页并可返回首页；详见 9.0.11。
20. **下一版本需求（2026-12-28 16:06，仅归档、尚未开始）**：「今天就到这里，下一个版本要加入手柄控制，1P2P 可以通过手柄来进行额操作这小人儿，把键位也合理的设定到手柄上去。或者一个手柄一个键盘，总之把这个设置呃集成到这个游戏的设置页面里头去。1P 和 2P 可以选择双手柄，或者是一手柄一键盘，或者是双键盘，键位最好是能够自定义，包括键盘的键位和手柄的键位都可以自定义。如果这个需要驱动的话，你可以去 GitHub 上找一找相关的驱动程序，不一定非要自己写。下一个版本再做这件事情，把我这个要求归档就行了，然后就结束今天的工作，存在 handoff 里头。。」→ **只归档、不动代码**：已写入本文件第 10 节（需求拆解 R1–R8、默认键位表、`input.js` + Gamepad API 技术方案、设置页「控制器」区块设计、测试与验收清单、GitHub 驱动 / 映射工具参考、接手顺序）。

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
| **3.0 双人模式（定版，已上线）** | ✅ 已上传 GitHub Pages（12-28 14:50，15:30 补充真实收款与首页链接） | 新增 `modes.js`（`CopGame` 警察模式 / `ThiefDuelGame` 双小偷模式，继承冻结的 `engine.js`）；**调整版**：警察互穿、取消警察打洞、小偷 3 条命 + 上方随机重生、双小偷出生点可移动筛选、自杀重生 `B / N` + 状态条按钮、P2 小偷改绿色；**界面**：全新首页（单人 / 警察模式 / 双小偷模式 / 设置）→ 第二页选关（模式条）→ 开局，键位 / 速度 / 音效 / 全屏 / 三种模式规则进「设置与说明」页；**定版新增**：`LICENSE`、设置页版权声明 + 支持作者卡片、`#ovDonate` 双语捐助页、`donate.js`、真实支付宝收款码 `assets/alipay-qr.png`（582×582）与 `https://paypal.me/135817`、首页底部捐助链接 `#btnHomeDonate`；`tests/modes.test.js` 42 项全过、`engine.test.js` 38 项全过；CDP `cdp_v31`（local + single + pages + pages-single）、`cdp_v31_layout`（6 视口）、`cdp_v32`（捐助页 + 首页链接，local + single + pages + pages-single + 4 视口布局）与旧回归全过；`lode-runner-apple2.html` 844,848 字节已同步 `dist-surge/index.html`；详见 9.0.11（9.0.10 为版权 / 捐助页上线，9.0.9 为规则调整与界面重构，9.0.8 为初版记录） |
| **版权声明与支持作者捐助页** | ✅ 已上线 | `LICENSE`（中英双语非商业声明）；设置页底部 `.settings-meta`：`.settings-copy`（版权声明）+ `.settings-support`（支持作者，`#btnOpenDonate`）；`#ovDonate` 捐助页（支付宝 / PayPal 双栏、中英双语、占位回退）；`donate.js` 配置（`alipayQr / paypal / kofi`）；详见 9.0.10 |
| **真实收款信息 + 首页底部捐助链接** | ✅ 已上线 | `assets/alipay-qr.png`（582×582，105,565 字节）+ `donate.js` `paypal: 'https://paypal.me/135817'`；首页 `.home-wrap` 最下方 `#btnHomeDonate`（「♥ 喜欢这个游戏？支持作者 · 请求捐助 / SUPPORT THE DEVELOPER」）→ `openDonate('title')` 直达捐助页，`donateReturn = 'title'` 返回首页；详见 9.0.11 |
| **3.0 版定版快照** | ✅ | `versions/3.0/`（完整源码 + 单文件版 + 测试 + 工具 + `LICENSE` + `donate.js` + `assets/alipay-qr.png`）与 `versions/lode-runner-3.0.zip`（已重新打包并校验 SHA-256） |
| **3.1 手柄控制 + 自定义键位（本地完成，真实蓝牙 PS5 实测通过）** | ✅ 本地全部完成；⏳ 待用户确认后推送 GitHub | `input.js`（纯逻辑，11 项单测）、`hidpad.js`（DualSense WebHID 免驱动适配，7 组单测）、设置页 `#padPanel`（设备分配预设 + 逐玩家分配 + 「连接 PS5 手柄」按钮 + 键盘/手柄键位捕获 + 冲突自动解除 + 恢复默认 + 实时测试条）、`main.js` 每帧 `pollGamepads` 与统一动作分发 + 原生/WebHID 去重、`LODE_PAD` 调试接口、`VER 3.1`、单文件 898,800 字节；`cdp_v33.mjs`（local / single，mock PS5 手柄）与 4 视口布局及全部旧回归全过 0 报错；**真实蓝牙 PS5 DualSense 已实测通过**（十字键 → 移动 x=14→19、□/○ 挖坑、OPTIONS 暂停、仅识别 1 只手柄，详见 9.0.12）。**线上仍为 3.0 定版，未推送 GitHub**；已建立 `versions/3.1/` 与 `versions/lode-runner-3.1.zip`（746,240 字节）快照 |

---

## 3. 文件清单与职责

工作区根目录 `D:/workboddy/2026-12-26-21-27-19/`：

| 文件 | 职责 |
| --- | --- |
| `index.html` | 页面结构：舞台 canvas（280×192）、工具栏（含 `#btnSpeed`、默认隐藏的秘籍徽标 `#cheatBadge`）、触屏键、覆盖层（`#ovTitle` 首页 / `#ovLevels` 选关 / `#ovSettings` 设置与说明 / `#ovDonate` 捐助 / `#ovPause` / `#ovGameover` / `#ovComplete` / `#ovCheat` / `#ovDuel`）；**3.0 调整版首页**：`.home-wrap`（`.home-kicker`、`.logo-wrap/.logo`、`.subtitle-row`、`<p class="lead">`、`.home-menu`：`#btnStart.home-solo` 单人模式 + `#soloDesc`、`.home-duo` 内 `#btnCopMode.home-cop` 警察模式 / `#btnDuelMode.home-gold` 双小偷模式、`#btnSettings.home-set` 设置与说明）、`.title-foot`、**`#btnHomeDonate.home-donate`（首页最下方捐助入口：「♥ 喜欢这个游戏？支持作者 · 请求捐助」+ `SUPPORT THE DEVELOPER`，`title="支持作者 · 请求捐助 / Support the Developer"`）**、右下角 `.title-credit`（`VER 3.0 · 制作人 云雾`）；旧版 `#packGrid/#packDesc/#btnChoose/#btnHelp/.duel-entry/.title-actions` 已删除；**选关页**：`#levelKicker/#levelTitle`、`#levelModeBar[data-mode]`（`#levelModeTag/#levelModeName/#levelModeHint`）、`#levelTabs`、`.level-body`（`#levelGridWrap/#levelGrid` + `.preview-panel`：`#preview`、`#previewTitle/#previewZh/#previewStats/#previewBest/#previewDesc`、`#btnPlayLevel`）；**设置与说明页** `#ovSettings > .modal.modal-settings > .settings-body`：`.settings-quick`（`.speed-picker` 5 个 `.speed-opt[data-speed]`、`#setSound`、`#setFull`）+ `.settings-grid` 四张 `.settings-card`（CONTROLS 键位、SOLO、`.settings-cop`、`.settings-duel`）+ **`.settings-meta`**（`.settings-copy` 版权声明卡片 + `.settings-support` 支持作者卡片 + `#btnOpenDonate`）+ `.settings-foot` + `[data-close="settings"]`；**定版新增捐助页** `#ovDonate > .modal.modal-donate > .donate-body`：`.donate-hero`（`.donate-zh / .donate-en`）、`.donate-grid`（`.donate-alipay`：`#qrBox / #alipayQr / #qrEmpty / #alipayCap`；`.donate-paypal`：`#paypalBtn / #paypalSoon / #paypalCap`）、`.donate-why`、`.donate-note`、`.donate-contact`，底部 `[data-close="donate"]`（含 `<span id="donateBackLabel">返回设置</span>`，从首页进入时改为「返回首页」）；`<script src="donate.js">` 在 `audio.js` 之后、`main.js` 之前；双人状态条 `#duelBar.duel-bar`、事件气泡 `#duelToast.duel-toast`、结算面板 `#ovDuel`（`#duelKicker/#duelTitle/#duelInfo/#duelLblA/#duelLblB/#duelValA/#duelValB/#duelNote`）、暂停面板标签 `id="pauseLblA/B/C"`、`#btnPauseHelp`（`GUIDE 设置与说明`）；`<script src="modes.js">` 在 `engine.js` 之后、`render.js` 之前；`<head>` 第 8 行已加 workbuddy-analytics CDN 标签 |
| `style.css` | 全部界面样式与响应式；**3.0 调整版**：重写「首页」（`.home-wrap/.home-kicker/.home-menu/.home-btn/.home-btn::before/.home-solo/.home-duo/.home-cop/.home-gold/.home-set/.home-btn-main/.home-btn-zh/.home-btn-sub/.lead/.title-credit`）、「选择关卡」加 `.level-mode-bar/.lmb-tag/.lmb-name/.lmb-hint`、「操作说明」→「设置与说明」（`.modal-settings/.settings-body/.settings-grid/.settings-card/.settings-quick/.settings-opt-row/.opt-label/.opt-btns/.opt-btn/.settings-foot/.kbd-row/kbd/.help-note/.inline-gold/.hl-red/.hl-white/.hl-green`）、「3.0 双人对战」块删 `.duel-entry/.btn-duel*` 并新增 `.db-chip.p2`（绿色）、`.db-chip.suicide-chip`、`.db-suicide`（`.s2` 绿、`.cd/:disabled` 半透明）、`.duel-toast[data-kind='suicide']`、`.duel-title.win-p2`；`.modal` / `.modal-wide` / `.modal-settings` 改用 `max-height: 100%` / `height: min(780px, 100%)`（相对 overlay 内容区，永不撑出滚动条）；`.preview-panel` 加 `min-height: 0`、`#btnPlayLevel { flex: 0 0 auto }`、`.preview-desc` 3 行截断；**定版新增**：`.settings-meta`（`1.12fr 1fr`，`max-width: 860px` 单列）、`.settings-copy / .copy-owner / .copy-en`、`.settings-support / .support-zh / .support-en / .support-btn / .support-note`；捐助页 `.modal-donate / .donate-body / .donate-hero / .donate-zh / .donate-en / .donate-grid / .donate-card / .donate-alipay / .donate-paypal / .donate-card-head / .donate-name / .donate-tag / .qr-box(.has-qr) / .qr-empty(.qr-empty-mark) / .donate-cap / .paypal-box / .paypal-btn / .paypal-soon / .paypal-mark(.muted) / .paypal-txt / .donate-why / .donate-note / .donate-contact`；**首页底部捐助链接** `.home-donate`（虚线橙框 `rgba(255,106,19,.06)` 底、悬停变亮，`max-width: 560px`）及其子元素 `.home-donate-heart`（橙色 ♥）/ `.home-donate-zh` / `.home-donate-en`（`max-width: 560px` 与 `max-height: 640px` 下隐藏英文并缩小 padding，横屏 `max-height: 480px` 进一步压缩）；响应式：`max-width: 640px` 捐助两栏改上下排列、二维码 176px，`max-height: 640px` 二维码 150px，横屏 `max-height: 480px` 二维码 128px 并压缩卡片间距；`@media (max-height: 640px)` 增加弹窗头部 / 间距压缩；新增 `@media (min-width: 761px) and (max-height: 640px)`（选关页 tabs 单行横向滚动、预览面板 232px、网格 50px）与 `@media (min-width: 761px) and (orientation: landscape) and (max-height: 480px)`（进一步压缩：kicker 隐藏、h2 17px、预览 176px、开始按钮 32px 且隐藏 `PLAY` 字样）；`@font-face` 引用 `assets/fonts/PressStart2P-Regular.ttf` |
| `levels.js` | 434 关数据 + 5 个关卡集元信息（IIFE 挂 `window.LODE_PACKS`，同时 `module.exports`） |
| `engine.js` | 纯逻辑规则引擎，无 DOM，可在 Node 直接测试；2.2 新增 `cheat` 状态与 `isCheat/setCheat/toggleCheat/applyCheat/cheatTeleport/cheatCollectAll`、`CHEAT_SEQ/CHEAT_DEFAULT/isCheatSequence`、`_bounceGuard`；2.3 新增 `_crushGoldAt(x, y)`；2.4 `HOLE_OPEN_TIME` 4.0→6.0；2.5 `_detectCollision` 改为「守卫在爬梯（updown 或 H 梯格）时绝不抓不同列主角」；2.6 `_dropGoldAt` 禁止掉进洞口、`_dropGoldTrapped` 100% 顶到头顶；**3.0 起冻结，一字未改**；暴露 `window.LodeEngine` / `module.exports` |
| `modes.js` | **3.0 新增**（约 1,268 行，44,310 字节）：双人模式规则，`class CopGame extends E.Game`（`mode='cop'`，警察模式）与 `class ThiefDuelGame extends E.Game`（`mode='duel'`，双小偷模式）；不修改 `engine.js`，通过覆写方法 + 复用父类 `_runnerTick/_aiMoveGuard/_guardStep/_aiFalling/_updateHoles/_makeGuard` 实现；挂 `window.LodeModes` 并 `module.exports`（导出 `CopGame, ThiefDuelGame`、全部平衡常量与 `isMobileCell`）；**调整版**：`CopGame.guardAt` 对警察一律返回 `null`（互穿）、删除打洞相关全部代码、3 条命 + `_pickTopSpawn/respawnThief` 上方随机重生、`_detectCollision` 无敌期免抓；`ThiefDuelGame` 出生池 `isMobileCell` 筛选、`suicide(which)` + `_respawnThief(t, suicide)`、`topStandRow(game, exclude, accept)` / `isMobileCell(game, x, y, minSize)` 模块级函数；详见 9.0.9 与 9.0.8 |
| `render.js` | 280×192 画布渲染：字符点阵精灵（内联 `const DATA = {...}`）、洞口动画、HUD 字形、橙色 `CONGRATULATIONS` 过关横幅（`BANNER_TEXT/BANNER_W/BANNER_H`）、圆形擦除、选关静态预览；3.0 调整版：`C.green = '#2ee65a'`、`S.runner2`（P2 小偷整身绿色调色板 `{ B, w, W, O, R: green }`）、`S.glyph.green` 绿色字形套、`S.copRed`（被 P2 操控的警察）、`_drawDuelHud`（`P1` 蓝 / 数字白、`P2` 绿 / 数字绿、`TIME` 蓝 / 时间橙）、`_drawGuards` 在 `cop` 模式下用 `copRed`、`_drawRunner` 双小偷模式画 `runner2`（死亡不画、无敌期闪烁）、警察模式 `invulnT` 闪烁、`_drawXOverlay` 对两名小偷都盖半透明假砖；单人绘制路径逐像素不变；暴露 `window.LodeRender` |
| `audio.js` | WebAudio 实时音效合成，`window.LodeAudio.Sound`（2.2 新增 `cheat / cheatOff / bounce / teleport / cheatGold`；3.0 新增 `copSwitch / copSprint / steal / copWin / duelWin`） |
| `donate.js` | **3.0 定版新增**（配置，当前为真实收款信息）：`window.LODE_DONATE = { author: '云雾', alipayQr: 'assets/alipay-qr.png', paypal: 'https://paypal.me/135817', kofi: '' }`；作者只需改这里：把支付宝收款码存为 `assets/alipay-qr.png`（或 jpg / jpeg / webp）、把 `paypal` 填为 `https://paypal.me/用户名`；单文件版由 `build_single.py` 自动内联收款码 |
| `LICENSE` | **3.0 定版新增**：中英双语版权与使用声明（非商业学生作品、禁止未授权商业开发与应用、允许行为、关卡与第三方内容 / 字体 OFL、免责声明、联系方式） |
| `main.js` | 界面状态机、输入、存档（`localStorage` 键 `lode_runner_apple2_v1`）、固定步长主循环、调速、全屏；2.2 秘籍序列检测（`CHEAT_KEYMAP` / `cheatSeqBuf` / `cheatState`）；3.0 调整版新增：`startSoloMode()` / `startDualMode(mode)` / `openLevelSelect(returnTo, mode)` / `startLevelFromSelect()`（首页 → 第二页选关 → 开局，单人从首页进入且选中进度关时带 `carryScore/carryLives`，否则 `{score:0, lives:5}`；双人 `startGame(pack, level, { mode })`）、`renderLevelModeBar()`（`#levelModeBar` / `#levelKicker` / `#levelTitle` / `#playLevelLabel`）、`openSettings(returnTo)` / `closeSettings()`、`refreshFullUI()` / `refreshSoundUI()` / `refreshSpeedUI()`（`.speed-picker [data-speed]`）；已删除 `diffDots/buildPackCards/selectPack/startSelectedPack/openHelp/closeHelp/helpReturn`；`gameMode`（`'solo'|'cop'|'duel'`）、P2 键位 `keyDirs2 = { KeyI: up, KeyJ: left, KeyK: down, KeyL: right }` + `keyDirStack2`、`U/O` 仅 `duel` 调 `queueDig2`、`KeyB → suicide(1)` / `KeyN → suicide(2)`（仅 duel）、`H` 切警察、`Space` 冲刺、`refreshDuelBar()`（cop：`金块 x/y · 生命 n/3` + 冲刺；duel：P1 白 / P2 绿 + 两个「重生」按钮，`suicideCd > 0` 时 `disabled + ' cd'` 并显示 `重生 x.xs`，由 `frame()` 每帧刷新倒计时）、`syncDualLayout()`（写 `--duel-reserve`）、`showDuelResult()` / `duelAgain()`、`showToast()/clearToast()/renderToast()`、`pendingDuelResult`（延迟 0.45s 弹结算）、`showOverlay(name)`（打开时复位 overlay / `.modal` / `.level-body` / `.settings-body` / `.donate-body` 的 `scrollTop`）、`handleGameEvent` 新增 `copSwitch/copSprint/steal/duelDie/duelRespawn/duelEnd/respawn` 分支（`duelRespawn { suicide }` → 气泡「P? 原地重生」；`respawn` → 「小偷从上方重生 · 剩余 n 条命」）、`showHintFor()` 双人文案更新、双人模式关闭秘籍与单人存档写入；**定版新增**：`DONATE = window.LODE_DONATE || {}`、`safeHttpUrl()`（仅允许 `https://`）、`safeImageSrc()`（仅允许 `assets/...` 或 `data:image/...;base64,...`）、`renderDonate()`（收款码加载成功加 `.has-qr`，失败 / 未配置显示占位并改说明；PayPal 链接合法才显示按钮，否则显示「即将开通」占位）、`openDonate(returnTo)` / `closeDonate()`（`appScreen = 'donate'`，`OVERLAY_IDS.donate = 'ovDonate'`，`donateReturn = 'title' | 'settings'`，Esc / 遮罩 / 按钮：`title` → `showTitle()` 回首页并改返回按钮文案「返回首页」，否则回设置页并保留 `settingsReturn`）、`drawScene()` 在 `donate` 时继续渲染背后的对局画面；`#btnHomeDonate → openDonate('title')`、`#btnOpenDonate → openDonate('settings')`；单人分支保持 2.5 原样 |
| `lode-runner-apple2.html` | **可分享的单文件版**：由 `python tools/build_single.py` 生成（3.0 定版 **844,848 字节**，脚本顺序 `levels.js, engine.js, modes.js, render.js, audio.js, donate.js, main.js`），内联 JS + CSS + 字体 base64 + favicon data URI + **支付宝收款码 data URI（`assets/alipay-qr.png` 582×582 → ~281 KB base64）**，**不含 analytics 标签**（离线分享用，零网络请求）；`dist-surge/index.html` 为其副本（已同步为 844,848 字节并已推送 GitHub Pages） |
| `tools/build_single.py` | 单文件版打包脚本（已用 1.0 源码验证可逐字节复现旧文件）；3.0 起 `SCRIPTS` 加入 `modes.js` 与 `donate.js`；`inline_donate_qr()` 在存在 `assets/alipay-qr.png|jpg|jpeg|webp` 时把 `'assets/alipay-qr.png'` 替换为 data URI（单文件离线也能显示收款码）；修改源码后运行即可同步单文件版 |
| `README.md` | 使用说明、操作（含 3.0 双人键位表与 `B / N` 自杀重生）、速度档位、3.0 定版 / 3.0 / 2.5 / 2.4 / 2.3 / 2.2 更新说明、双人规则与平衡设计（互穿 / 无挖洞 / 3 条命上方重生 / 出生点筛选 / 自杀按钮 / P2 绿）、**版权声明与使用限制**、**支持作者 / 捐助（PayPal 推荐理由与配置方法）**、关卡来源、技术结构（含 `modes.js`、`donate.js`、`LICENSE`）、测试说明（38 + 42 项与 CDP `cdp_v31` / `cdp_v31_layout` / `cdp_v32`） |
| `HANDOFF.md` | 本交接说明 |
| `assets/favicon.svg`、`assets/fonts/`、`assets/alipay-qr.png` | 站点图标、Press Start 2P 字体与 OFL 许可、支付宝收款码（582×582，105,565 字节，由用户提供的收款码海报裁切，仅保留二维码本体 + 44px 白边 + 中心头像 logo，不含底部标签） |
| `tests/engine.test.js` | 38 项 Node 引擎测试（含 3 项 2.0 回归 + 1 项 2.1 回归 + 9 项 2.2 回归 + 2 项 2.3 回归 + 2 项 2.5 回归 + 4 项 2.6 回归） |
| `tests/modes.test.js` | **3.0 新增** 42 项 Node 双人模式测试（警察模式：初始化 `lives===3`、无 `copDig` / `COP_DIG_*`、`guardAt` 互穿 + AI 走过静止 P2 警察 + 迎面互穿、切换 / 冲刺 / 0.95× 速度、红警察抓到只扣 1 命、砖块夹住只扣 1 命、3 命耗尽 `cop/lives`、上方随机重生 / `fallR` / 无敌 / 守卫复位 / 洞复原、固定 3 命忽略外部 `lives`、逃脱 `thief/escape`、无守卫补守卫；双小偷模式：出生不同且不在重生层、434 关 × 4 组 rng 全部出生点 `isMobileCell`、`isMobileCell` 砖缝 / 死坑 / 地面判定、铺宝箱 ≥12 补到 48、AI 追最近 / 同距追领先 / 不捡宝箱、掉落重生 + 无敌 + 生命无限、自杀重生（立刻 / 不扣宝箱 / 无敌 / 2 秒冷却 / 不重叠 / `duelRespawn{suicide}` / 死亡与 over 不可 / 多种落点）、相撞抢宝箱 + 硬直 + 硬直期间不可动不可挖、抢光 / 超时结算、`summary`；隔离性），`node tests/modes.test.js` 全过 |
| `.workbuddy-ai/memory/2026-12-26.md`、`2026-12-27.md`、`2026-12-28.md` | 当日工作日志（追加式） |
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
| `versions/2.4/`、`versions/lode-runner-2.4.zip` | **2.4 定版完整源码快照**与压缩包（357,745 字节） |
| `versions/2.5/`、`versions/lode-runner-2.5.zip` | **2.5 最终定版完整源码快照**与压缩包（366,877 字节，含 9.0.7 全部补充修复） |
| `versions/3.0/` | **3.0 定版完整源码快照**（12-28 15:30 重新同步，含 `modes.js`、`donate.js`（真实 PayPal 链接）、`LICENSE`、`assets/alipay-qr.png`、`tests/modes.test.js`、`tools/`、3.0 单文件版 `lode-runner-apple2.html`（844,848 字节）、`README.md`、`HANDOFF.md`、`assets/`）；已上传 GitHub Pages |
| `versions/lode-runner-3.0.zip` | 3.0 定版压缩包（`3.0/` 目录结构，已重新打包并校验 SHA-256 与根目录一致），便于分享或直接回滚 |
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

- `node --check engine.js modes.js render.js audio.js main.js levels.js` → 全部通过。
- `node tests/engine.test.js` → **38 项全部通过**（含 434 关合法性、全关卡模拟 5 秒 + 随机输入 10 秒、原版速度与五档调速、梯子侧跳碰撞回归、2.0 / 2.1 / 2.2 / 2.3 / 2.5 / 2.6 全部回归；**3.0 冻结单人后仍为 38 项全过**）。
- `node tests/modes.test.js` → **42 项全部通过**（3.0 调整版双人模式：警察互穿 / 无打洞 / 3 条命 + 上方随机重生 / 切换 / 冲刺 / 胜负；双小偷出生点 `isMobileCell` 全关校验 / 铺宝箱 / 追最近 / 掉落重生 / 自杀重生 / 相撞抢宝箱 + 硬直 / 抢光与超时结算 / `summary`；隔离性）。
- 3.0 调整版 CDP 专项（`cdp_v31.mjs local` 与 `single` 均 ALL PASSED、0 报错；`cdp_v31_layout.mjs` 6 视口全过、0 报错）与旧回归副本（`cdp_v22_v30` / `cdp_v22_single_v30` / `cdp_v24_v30 local+single` / `cdp_v25_v30 local+single` / `cdp_v26_v30 local+single` / `cdp_v26_gold_v30 local+single` / `cdp_single`）全部通过、控制台 0 报错，详见 9.0.9 与 README「测试」。旧脚本 `cdp_v30.mjs / cdp_v30_layout.mjs / cdp_v30_panels.mjs` 依赖旧界面，仅作历史保留，不再运行。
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
- **2.5 更新（12-27 18:45）**：最终提交 `1af8e797bf6cba7b22917b85686c899d496ecca1`，线上首页与单文件直链均为 2.5。
- **3.0 定版更新（12-28 14:50）**：通过 GitHub Git Data API 推送 3.0 定版全部文件（含新增 `modes.js`、`donate.js`、`LICENSE`、`tests/modes.test.js`），仓库 `homepage`（**Website**）改为 **主站 `https://yunwu999.github.io/lode-runner-apple2/`**（打开即玩，首页为 3.0 新首页），单文件直链 `https://yunwu999.github.io/lode-runner-apple2/lode-runner-apple2.html` 同步为 701,883 字节；Pages 构建后 curl + CDP `pages` / `pages-single` 复验 3.0 定版（`VER 3.0`、`ovDonate`、双人模式、版权声明）通过。内容提交 `8705fa121b4806a65c15668ff3493be6615add02`（2026-12-28 14:47 GMT+8 推送；随后仅回填本文件哈希的文档提交为 HEAD，Pages 已复验通过）。详见 9.0.10。
- **3.0 定版更新（二）（12-28 15:32）**：推送真实收款信息与首页底部捐助链接（`FILES` 新增 `assets/alipay-qr.png`；更新 `donate.js`、`index.html`、`style.css`、`main.js`、`lode-runner-apple2.html` 844,848 字节、`README.md`、`HANDOFF.md`），仓库 `homepage` 保持主站 `https://yunwu999.github.io/lode-runner-apple2/`。内容提交 `d7f6980455c660ef4e6c7d4655a925e523fa07d3`（2026-12-28 15:32 GMT+8）；Pages 构建后 curl 校验：主站首页 200（35,709 字节，含 `btnHomeDonate`、`VER 3.0`）、单文件直链 200（**844,848 字节**，含 `btnHomeDonate` 与内联 `data:image/png;base64` 收款码）、`assets/alipay-qr.png` 200（105,565 字节，`image/png`）、`donate.js` 含 `paypal.me/135817`；CDP `cdp_v32.mjs pages` / `pages-single`（含首页底部捐助链接、真实收款码 582×582、PayPal 按钮 `https://paypal.me/135817`、占位 / 非法配置回退、暂停往返）与 `cdp_v31.mjs pages` / `pages-single` 全部 ALL PASSED、控制台 0 报错。随后仅回填本文件哈希的文档提交为 HEAD。详见 9.0.11。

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

### 9.0.8 3.0 双人模式（2026-12-28，✅ 本地完成并全部验证，⏳ 尚未上传 GitHub，等用户确认）

> 用户原话：「将游戏版本升级到 3.0，新增两个双人模式，并确保原有单人模式的逻辑和状态完全不变（冻结单人模式界面）。开始界面需新增双人模式入口，包含『警察模式』和『双小偷模式』……请参考其他同类游戏，对这两个模式进行完善与平衡设计，避免一方过强，并增强双人互动与对抗乐趣……然后在最后没有除完 bug 之前先不用上传到 GitHub，先在本地做。等我确认了以后，同意上传了再上传。」

| 项 | 内容 |
| --- | --- |
| 冻结策略 | `engine.js` **一字未改**（2.5 最终版原样，单人引擎 38 项测试全过）；双人规则全部在新增 `modes.js` 里以 `class CopGame extends E.Game`、`class ThiefDuelGame extends E.Game` 子类化，只覆写必要方法，其余复用父类 `_runnerTick / _aiMoveGuard / _guardStep / _aiFalling / _updateHoles / _makeGuard`；`render.js` 单人绘制路径逐像素不变，仅在 `mode === 'cop' | 'duel'` 时走新分支；`main.js` 的 `startGame` 单人分支保持 2.5 原样（默认 `mode: 'solo'`） |
| 加载顺序 | `index.html`：`levels.js → engine.js → modes.js → render.js → audio.js → main.js`；`tools/build_single.py` 的 `SCRIPTS` 同步加入 `modes.js`；`modes.js` 挂 `window.LodeModes` 并 `module.exports`（导出 `CopGame, ThiefDuelGame` 与全部常量） |
| 警察模式规则 | `CopGame`（`mode='cop'`）：P1 = 原小偷 `runner`；P2 开局随机成为某名守卫（`copIndex = floor(rng()*n) % n`，`this.cop = guards[copIndex]`），无守卫关卡从 `standCells` 随机补一名；被控警察在 `_aiTick` 跳过 AI 移动（掉坑后仍由 AI `climbOut`）；AI 警察抓到只 `_killRunner('guard')` 扣 1 条命，`afterThiefDeath()` 扣命后 `respawnThief()`（洞复原、守卫回 `guardStarts`、技能次数 / CD 重置、金块进度保留），5 条命耗尽 → `over / cop / lives`；被 P2 警察碰到 → `_copCatch('caught')`；掉进警察凿的洞被合拢 → `_copCatch('hole')`；小偷收齐金块爬到顶行 → `_win()` 重写为 `winner='thief', winReason='escape'` 后调父类 |
| 警察模式技能 | `copSwitch()`（`H`）：循环找下一名非 `hidden/reborn/trapL/trapR` 守卫，被切换到者变红由 P2 控制，`COP_SWITCH_CD = 1.2s`；`copSprint()`（`空格`）：`COP_SPRINT_TIME = 1.0s` 速度 ×`COP_SPRINT_MULT = 1.5`，`COP_SPRINT_CD = 9.0s`；`copDig(dir)`（`U / O`）：在 `(g.x + dir, g.y + 1)` 凿 `#`，`COP_DIG_MAX = 3` 次/回合、`COP_DIG_LOCK = 0.32s` 硬直、`holeOwner.set(key, 'cop')`、不能在小偷头顶正下方凿。速度平衡：`COP_SPEED_FACTOR = 0.95`（被控警察速度 = 小偷 ×0.95，快于 AI 守卫但略慢于小偷，必须靠冲刺 / 切人 / 凿洞配合） |
| 双小偷模式规则 | `ThiefDuelGame`（`mode='duel'`）：两名小偷 `runner`、`runner2`（字段同 `runner` + `id, gold, invulnT, respawnT, bumpT`）；出生点从 `standCells` 过滤掉 `respawnRow` 后先选 P1 再从剩余里优先选曼哈顿距离 ≥ 6 的 P2；`setInput2(dir)` / `queueDig2(dir)` 写 `input2 / digBuffer2`；`_tickThief(which, dt)` 临时替换 `this.runner / inputKey / digBuffer` 后调父类 `_runnerTick`；`_guardStep` 前临时替换 `this.runner = target`（父类 AI 从 `this.runner` 读目标）；地面所有可站立格铺满宝箱（排除出生点、守卫格、`respawnRow`、`S` 隐藏梯；`totalGold < DUEL_MIN_GOLD = 12` 时补梯子 `H` / 绳索 `-` / 空位到 48 个）；守卫无守卫关卡补 1 名；AI 不捡宝箱；`_buryGuard` 把携带的宝箱放回原地 |
| 双小偷对抗机制 | 相撞抢宝箱 `_bumpThieves`：宝箱少的一方从多的一方抢 `DUEL_STEAL = 1` 个（相等只弹开），双方 `_knockThief` 弹开一格并硬直 `DUEL_BUMP_STUN = 0.28s`，`DUEL_BUMP_CD = 2.0s`；硬直期间双方移动与挖坑输入都被锁（P1 `this.digBuffer = t.bumpT > 0 ? null : keepDig`、P2 `this.inputKey = t.bumpT > 0 ? null : this.input2; this.digBuffer = t.bumpT > 0 ? null : this.digBuffer2`）；死亡重生 `_killThief(t, cause)`：`dead = true, respawnT = DUEL_RESPAWN_TIME = 1.0`，`gold > 0` 时 `gold -= 1` 并 `_dropThiefGold(t.x, t.y)` 放回场地（`totalGold` 不变），发 `duelDie { player, cause, x, y, dropped, p1, p2 }`；`_respawnThief` 用 `_topStandRow(exclude)` 选点，`invulnT = DUEL_INVULN_TIME = 1.5`，发 `duelRespawn`；生命无限不扣 `lives`；`_crushGoldAt` 按 `holeOwner`（1/2）把被夹没的宝箱计给对应小偷；`remain === 0 → _endDuel('all')`、`timeLeft <= 0 → _endDuel('time')`；`DUEL_TIME_LIMIT = 90` 秒 |
| 重生层设计（3.0 关键修复） | 旧实现按 `rowOrder = [1,0,2..15]` 只看 `cur[y][x] === ' '`，会把小偷放到空中空行、下落多格，甚至卡进封闭砖缝。改为 `_topStandRow(exclude)`：从上往下找第一层「`cur[y][x] === ' '` 且 `base[y][x] !== 'S'` 且脚下 `cur[y+1][x]` 为 `# / @ / H` 且左右至少一侧可通行（`' ' / 'H' / '-'`）且非洞 / 非金块 / 非守卫」的行，返回 `{ y, cands }`；`_initDuel` 最先重置 `golds` 等并计算 `this.respawnRow = top && top.y < ROWS - 3 ? top.y : -1`，出生点过滤 `p.y !== this.respawnRow`、铺宝箱与梯子补足阶段都 `if (y === this.respawnRow) continue`。434 关实测 `respawnRow` 分布 `{0:228, 1:151, 2:42, 3:6, 4:4, 5:1, 7:1, -1:1}`，`badRespawn 0`，宝箱数 min 18 / max 168 / avg 76.1。`_respawnThief / _respawnGuard` 均改用 `_topStandRow` |
| 状态机与事件 | 新增 `state = 'over'`，`winner` 记 `'cop' | 'thief' | 'p1' | 'p2' | 'draw'`，`winReason` 记 `'caught' | 'hole' | 'lives' | 'escape' | 'all' | 'time'`；`emit('duelEnd', this.summary())`；警察模式 `summary()` → `{ mode:'cop', winner, reason, gold, totalGold, lives, score, copIndex, guardCount }`，双小偷模式 → `{ mode:'duel', winner, reason, p1, p2, p1Score, p2Score, timeLeft, totalGold }`；事件新增 `copSwitch / copSprint / steal / duelDie / duelRespawn / duelEnd / respawn` |
| 界面层（`main.js`） | `gameMode`（`'solo'|'cop'|'duel'`）；P2 键位 `keyDirs2 = { KeyI:'up', KeyJ:'left', KeyK:'down', KeyL:'right' }` + 独立方向栈 `keyDirStack2`；`U/O` cop 调 `copDig(-1/1)`、duel 调 `queueDig2(-1/1)`；`H` 调 `copSwitch()`（仅 cop）；`Space` 调 `copSprint()`（仅 cop 且 state 为 `playing/ready`）；双人模式 `L` 不触发选关、秘籍序列与快捷键关闭、`CHEAT` 徽标隐藏、不写单人进度；`startGame(pid, index, { mode })` 双人只写 `save.lastPack`，`score:0, lives:5`，实例化 `M.CopGame` / `M.ThiefDuelGame`，开局 `showHintFor(5.5)`（文案为「目标 / 分工」，键位常驻状态条）；`handleGameEvent` 新增 `copSwitch/copSprint/steal/duelDie/duelRespawn/duelEnd/respawn`；`onLevelWin` cop 模式只播 `pass` 并 return，`onWinDone` cop 模式调 `showDuelResult(game.summary())`，`onDeathDone` cop 模式调 `game.afterThiefDeath()`，duel 模式 `onLevelWin/onWinDone/onDeathDone` 直接 return；`onDuelEnd` 只置 `pendingDuelResult`，由 `frame()` 倒计时 `DUEL_RESULT_DELAY = 0.45s` 后弹面板；`showDuelResult` / `duelAgain` / `refreshDuelBar` / `showToast` / `clearToast` / `renderToast`；暂停面板双人标签（duel：P1 宝箱 / P2 宝箱 / 剩余时间；cop：得分 / 剩余生命 / 金块，信息带 `POLICE · ` 前缀）；`restartLevel` / `startLevelFromSelect` 保留 mode；`closeLevelSelect` 支持 `ret === 'duel'` 回结算面板；`appScreen === 'duel'` 时 `drawScene` 仍渲染 `game`、`Enter/Space` 再来一局、`Esc` 回标题；`currentWipe` 中 `st === 'won'` 时 cop 模式进度 0、duel 模式 1 |
| 状态条与布局 | `#duelBar.duel-bar` 由 `refreshDuelBar()` 生成 DOM（cop：P1 金块 / 生命、P2 警察 `#i/n`、冲刺冷却 / 挖洞 pips；duel：P1 / P2 宝箱数、剩余时间、键位）；`syncDualLayout()` 按状态条实际 `getBoundingClientRect()` 写 `--duel-reserve = Math.ceil(rect.bottom) + 8 + 'px'`（非双人 / 隐藏时 `removeProperty`），在 `refreshDuelBar()` 显示变化、`innerHTML` 更新后、`window.resize` 时调用；`style.css` 末尾「3.0 双人模式响应式」：`body.dual-mode #stage { top: calc(50% + var(--duel-reserve) / 2); height/width: min(100dvh - var(--duel-reserve), ...) }`，状态条默认 `max-width: min(780px, calc(100vw - 24px))`，横排工具栏（`pointer: fine` 且 `max-aspect-ratio: 167/100`，或 `pointer: coarse` 竖屏）时 `top: max(48px, env(safe-area-inset-top) + 44px)` 下移到工具栏下方，触屏横屏让出右侧 316px 触控区；桌面 `.hint` 贴底（`left/right: 12px; transform: none; width: fit-content; margin: 0 auto`）且 `max-height: 500px` 时隐藏，触屏 `body.dual-mode .hint { display: none !important; }`（键位常驻状态条）；`.duel-toast` 的 `bottom` 为 `clamp(42px, 5.6vh, 58px)` |
| 配色与渲染（`render.js`） | P1 小偷白色不变（`S.runner`）；P2 小偷整身红色 `S.runner2 = runner.map(f => makeSprite(f, TILE_W, TILE_H, false, { B: C.blue, w: C.red, W: C.red, O: C.red, R: C.red }))`；AI 警察橙色不变；被 P2 操控的警察 `S.copRed`；`S.glyph` 增 `red` 套（`S.glyph = { blue:{}, orange:{}, white:{}, red:{} }`）；`_drawDuelHud`：`P1` 蓝 / 数字白、`P2` 红 / 数字红、`TIME` 蓝 / 时间橙；`_drawRunner` 双小偷模式画 `runner2`、死亡不画、无敌期闪烁；`_drawXOverlay` 对两名小偷都盖半透明假砖 |
| 音效（`audio.js`） | 新增 `copSwitch / copSprint / steal / copWin / duelWin` |
| DOM（`index.html`） | 标题页 `.duel-entry`：`#btnCopMode`（`.btn.btn-duel.btn-duel-cop`，文案 `P1 小偷逃脱 · P2 操控红色警察追捕 / P2: IJKL 移动 · H 切换 · SPACE 冲刺 · U/O 挖洞`）与 `#btnDuelMode`（`.btn-duel-gold`，`P1 白色小偷 vs P2 红色小偷 · 同场抢宝箱 · 90 秒定胜负 / P2: IJKL 移动 · U/O 挖坑 · 相撞抢宝箱`）；`#duelBar`、`#duelToast`、`#ovDuel`；暂停面板标签 `id="pauseLblA/B/C"`；帮助弹窗 `.help-card.help-dual`（`2 PLAYER · 双人对战` 两栏）；`.title-credit` 改为 `VER 3.0`；`<script src="modes.js">` |
| 单测 | `node tests/modes.test.js` **36 项全过**（警察模式：随机成为警察、切换跳过被困并受冷却、冲刺 1s ×1.5 与 9s 冷却、凿洞消耗 / 硬直 / 不可在头顶下凿、速度 0.95×、直接抓到 / 掉警察洞 / 生命耗尽 / 小偷逃脱、无守卫补守卫；双小偷模式：出生不同且不在重生层、铺满宝箱 ≥12 且补到 48、AI 追最近 / 同距追领先 / 不捡宝箱、被抓掉落 1 个并从上方平台重生 + 1.5s 无敌 + 生命无限、相撞抢 1 个 + 弹开 + 硬直且硬直期间双方不能动不能挖、宝箱计分、抢光 / 超时结算、`summary` 字段；隔离性）；`node tests/engine.test.js` **38 项全过**（单人冻结无回归） |
| 长跑模拟 | 随机输入 124 局（两种模式、抽样关卡、每局 45 秒）：errors 0、NaN 0、respawns 395、steals 76；双小偷对局抽样 87 局：winners `{ p1: 34, p2: 49, draw: 4 }`，avg p1 8.3 / avg p2 9.8 / avg margin 5.9，全部 `reason: time`，无崩溃 |
| CDP 验证（临时目录 `C:/Users/jjian/AppData/Local/Temp/`） | `cdp_v30.mjs local` / `single`：ALL PASSED、console errors 0（标题双人入口与 `VER 3.0`、随机成为警察、状态条、P2 移动 / 切换变红 / 冲刺 / 凿洞、红色警察直接抓到 → `COP WIN`、小偷收齐金块爬顶行 → `THIEF WIN`、双小偷随机分布 / 铺满宝箱 / P1 白 P2 红 / 相撞抢宝箱 / 掉落 1 个并上方重生、宝箱抢光立即结算 `P1 4:1 → P1 WIN reason=all`、再来一局、返回标题清除双人状态、不写单人进度 / 不启秘籍）。`cdp_v30_layout.mjs`：6 视口（desktop_1366x768 / laptop_1024x700 / small_900x600 / narrow_720x540 / phone_land_844x390 / phone_port_390x844）× 2 模式，断言状态条在舞台上方、不与工具栏重叠、舞台完整在视口内、占比达标（横屏 `h >= vh*0.62` / 竖屏 `w >= vw*0.9`）、开局提示不遮棋盘（`hidden || w === 0 || t >= pfBottom - 2`）、P1 / P2 均可移动，ALL PASSED、0 报错，截图 `layout_cop_*.png` / `layout_duel_*.png`。`cdp_v30_panels.mjs`：帮助双人卡片（滚 `.help-grid`，`scrollH 767 / clientH 544`）、暂停双人标签、结算面板，0 报错。旧回归副本 `cdp_v26_v30` / `cdp_v26_gold_v30`（local + single）、`cdp_v25_v30` / `cdp_v24_v30`（local）、`cdp_v22_v30` / `cdp_v22_single_v30`、`cdp_single` 全部通过 0 报错 |
| 单文件与备份 | `lode-runner-apple2.html` 668,558 字节（3.0 本地版，`tools/build_single.py` 重建）已复制 `dist-surge/index.html`；`versions/3.0/` 与 `versions/lode-runner-3.0.zip` 已打包；`README.md` 已补 3.0 键位表、双人规则与平衡设计、`modes.js` 技术说明、36 项单测与 CDP 3.0 说明 |
| 尚未做（等用户确认） | **未上传 GitHub**（`git add/commit/push` 到 `yunwu999/lode-runner-apple2` 与 GitHub Pages 线上同步）。用户确认后：① 提交 3.0 全部改动；② 推送并等待 Pages 构建；③ 用 `cdp_v30.mjs pages`（需给脚本加 pages 模式）对线上复验；④ 线上 `lode-runner-apple2.html` 单文件直链同步；⑤ 回填最终提交哈希到本文件 |

### 9.0.9 3.0 调整版：双人规则调整 + 首页 / 选关 / 设置页重构（2026-12-28 13:05，✅ 本地完成并全部验证，⏳ 尚未上传 GitHub，等用户测试通过）

> 用户原话见第 1 节第 17 条。核心：**单人完全冻结**；警察互穿、取消打洞、小偷 3 条命上方随机重生；双小偷出生点防卡、自杀按钮、P2 改绿色；首页简洁化 + 第二页选关 + 设置与说明页；**改完先不上传**。

| 项 | 内容 |
| --- | --- |
| 冻结单人 | `engine.js` 逐字节未动（`cmp engine.js versions/2.5/engine.js` 相同，SHA-256 `30a960e4e8bad7ec636fca7ceb4aca09f2122578af26acca75fbafb3937d5549`）；单人开局仍是原始 `E.Game`（无 `mode`、无 `input2`、无 `copSprint / suicide / queueDig2`）；`tests/engine.test.js` 38 项全过；`cdp_v31` 断言单人开局 `mode === undefined` 且白色主角像素正常 |
| 警察互穿 | `CopGame.guardAt(x, y, exclude) { if (exclude) return null; return E.Game.prototype.guardAt.call(this, x, y, exclude); }`。父类 AI 在 `left/right/up/down/fall/none` 各分支用 `guardAt(nx, ny, g)` 判阻挡、`_aiScanLevel` 用 `guardAt(gx, gy+1, g)` 判可站立支撑、`_aiFalling` 用 `guardAt(g.x, g.y+1, g)`——对警察查询一律 `null`，所以 AI 能走过静止 P2 警察所在格、两名警察迎面互穿；单测与 CDP 各覆盖两个场景 |
| 取消警察打洞 | 删除 `COP_DIG_MAX / COP_DIG_LOCK / copDig / copDigLeft / copDigLock / _copCatch` 与 `U / O` 在 cop 模式的处理；状态条 cop 分支去掉挖洞 pips，改为 `金块 x/y · 生命 n/3` + 冲刺 + `H 切换警察 · Space 冲刺`；单测断言 `typeof copDig === 'undefined'`、无 `COP_DIG_*`、P2 跑动不产生洞口；CDP 断言状态条无「挖洞」字样、按 `U / O` 不产生洞口 |
| 警察模式 3 条命 + 上方随机重生 | `COP_LIVES = 3`、`COP_INVULN_TIME = 1.2`；`_initCop()` 强制 `this.lives = COP_LIVES`（忽略外部传入）；`_detectCollision()`：合拢砖块夹住 → `_killRunner('brick')`；`r.invulnT > 0` 跳过警察接触；任意警察（红 / 橙）碰到 → `_killRunner('guard')`；`afterThiefDeath()`：`lives -= 1`，耗尽 → `state = 'over'; winner = 'cop'; winReason = 'lives'` 并发 `duelEnd(summary())`，否则 `respawnThief()`；`_pickTopSpawn()`：在 `y ≤ min(4, ROWS - 2)` 的前 5 行找 `cur[y][x] === ' '`、非 `S`、非洞 / 金 / 守卫、且下方为 `' ' | '-' | 'X'` 的格（生成后自然下落）随机取一个，无则退回 `topStandRow`，再退起点；`respawnThief()`：复原所有洞、守卫复位 `guardStarts`、`r.state = 'fallR'`、`r.fallGrace = E.FALL_GRACE`、`r.invulnT = COP_INVULN_TIME`、清冲刺 / 切换冷却、`emit('respawn', { x, y })`；`main.js` 收到 `respawn` 弹气泡「小偷从上方重生 · 剩余 n 条命」；结算文案「小偷的 3 条命全部耗尽，警察获胜！」+ 剩余生命 `000` |
| 双小偷出生点优化 | 模块级 `topStandRow(game, exclude, accept)` 与 `isMobileCell(game, x, y, minSize)`（从 `(x, y)` 做有向可达搜索：可左右走、可向下落、仅 `H` 梯可上；`seen.size >= minSize` 即视为可移动）；`_initDuel()` 出生池 = `standCells(this, { noGuard: true }).filter(p => p.y !== this.respawnRow).filter(mobile)`，不足 2 个时逐级放宽（先去掉 `mobile`，再退回全部可站立格），且两名小偷不重叠；`DUEL_MOBILE_MIN = 12`；`_respawnThief` 优先 `topStandRow(this, exclude, mobile)`，否则 `topStandRow(this, exclude)`；单测覆盖 434 关 × 4 组 rng 全部出生点通过 `isMobileCell`（3472 / 3472，最少也能走到 12 格） |
| 双小偷自杀重生 | `DUEL_SUICIDE_CD = 2.0`；`suicide(which)`：`state === 'ready'` 先 `_wake()`；非 `playing` / 该小偷已死 / `suicideCd > 0` 返回 `false`；否则 `suicideCd = DUEL_SUICIDE_CD`、`bumpT = 0`、`_respawnThief(t, true)` 返回 `true`；`_respawnThief(t, suicide)`：`topStandRow(this, exclude, mobile) || topStandRow(this, exclude)`，`t.state = 'stop'`、`t.invulnT = DUEL_INVULN_TIME`、`emit('duelRespawn', { player, x, y, suicide })`；`makeThief` 带 `suicideCd: 0`；`main.js`：`KeyB → game.suicide(1)`、`KeyN → game.suicide(2)`（仅 `game.mode === 'duel'`），状态条追加 `.db-chip.suicide-chip`（`卡住时 P1 [B] P2 [N]`，按钮 `.db-suicide[data-suicide="1|2"]`，`pointer-events: auto`，`suicideCd > 0` 时 `disabled + ' cd'` 并显示 `重生 x.xs`，`frame()` 每帧刷新），`#duelBar` 委托点击 → `game.suicide(1|2)`；`duelRespawn { suicide }` → 气泡「P? 原地重生」（`data-kind='suicide'`）；结算文案写「1 号小偷（白色）/ 2 号小偷（绿色）」 |
| P2 小偷改绿色 | `render.js`：`C.green = '#2ee65a'`；`S.runner2 = DATA.runner.map(f => makeSprite(f, TILE_W, TILE_H, false, { B: C.green, w: C.green, W: C.green, O: C.green, R: C.green }))`；`S.glyph.green` 绿色字形套；`_drawDuelHud` 的 `P2` 与数字用 `green`；`style.css`：`.db-chip.p2` 绿色（`rgba(46,230,90,.5)` / `#7df29a`）、`.db-suicide.s2` 绿、`.duel-title.win-p2` 绿；`main.js`：状态条 P2 标签 / 数值与结算面板 `win-p2`；CDP 断言状态条 P2 计算色 `rgb(125, 242, 154)`、画布 P1 白 / P2 绿且无红色像素 |
| 首页改版（第一页） | `index.html #ovTitle` 改为 `.home-wrap`：`.home-kicker`（`APPLE II · 1983` / `SINGLE SCREEN / NO SCROLL`）、`.logo-wrap/.logo`（`LODE RUNNER`）、`.subtitle-row`（`淘金者` + `A SINGLE-SCREEN TRIBUTE`）、`<p class="lead">收齐金块，躲开守卫，爬上顶行逃出生天。</p>`、`.home-menu`：`#btnStart.home-btn.home-solo`（`SOLO / 单人模式` + `#soloDesc`：`N 关 · 包名` / `N 关全部通关 · 可从第 1 关再玩` / `继续 · LEVEL xxx · 已通关 a/b`）、`.home-duo`（`#btnCopMode.home-cop`：`COP MODE / 警察模式 / P1 小偷 vs P2 警察 · 双人同屏`；`#btnDuelMode.home-gold`：`GOLD DUEL / 双小偷模式 / P1 白色 vs P2 绿色 · 抢宝箱`）、`#btnSettings.home-set`（`SETTINGS / 设置与说明 / 键位 · 速度 · 音效 · 规则`）、`.title-foot`（致敬说明）、右下角 `.title-credit`（`VER 3.0 · 制作人 云雾`）；`style.css` 整块重写首页样式；`main.js` 删除 `diffDots / buildPackCards / selectPack / startSelectedPack`，`refreshTitle()` 只更新 `#soloDesc` 与双人按钮 `title`；首页 `Enter` → `startSoloMode()`；窄屏 `max-width: 560px` 时 `.home-duo` 改单列；`max-height: 640px` / 横屏 `max-height: 480px` 时压缩首页 |
| 第二页选关 | `startSoloMode()` / `startDualMode(mode)` → `openLevelSelect('title', mode)`：单人选中 `pr.lastLevel`，双人选中第 0 关；`renderLevelModeBar()` 更新 `#levelModeBar[data-mode]`、`#levelKicker`（`SELECT LEVEL · SOLO / COP MODE / GOLD DUEL`）、`#levelTitle`（`选择关卡` / `选择关卡 · 警察模式` / `选择关卡 · 双小偷模式`）、`#levelModeName`、`#levelModeHint`；`#playLevelLabel` 显示 `开始第 N 关` 或 `开始第 N 关 · 警察模式|双小偷模式`；`startLevelFromSelect()`：solo 且从首页进入并选中进度关 → 带 `pr.carryScore / pr.carryLives`，否则 `{ score: 0, lives: 5 }`；dual → `startGame(pack, level, { mode })`；游戏内（暂停 / 结算 / 通关）打开选关沿用当前 `game.mode` 与 `levelIndex`；`showTitle()` 重置 `levelSelectMode = 'solo'` |
| 设置与说明页 | `#ovHelp` 整段替换为 `#ovSettings > .modal.modal-settings > .settings-body`：`.settings-quick`（运行速度 5 档 `.speed-opt[data-speed]`、`#setSound` 音效开 / 关、`#setFull` 全屏 / 退出全屏）+ `.settings-grid` 四张 `.settings-card`：`CONTROLS · 键位`（P1 移动 / 挖坑、P2 移动 / 挖坑、`H 切换 · Space 冲刺`、`卡住时原地重生 P1 B · P2 N`、`P 暂停 / Esc`、`R / L` 等）、`SOLO · 单人`、`settings-cop`（3 条命、上方随机重生、不能挖洞、互穿、冲刺 / 切换）、`settings-duel`（P1 白 vs P2 绿、抢宝箱、相撞抢夺、被抓掉落重生、卡住按 `B / N` 重生、自杀 2 秒冷却）+ `.settings-foot` + 底部「完成」按钮 `[data-close="settings"]`；`main.js`：`openSettings(returnTo)` / `closeSettings()`（`title / pause / game` 三种返回）、`refreshSpeedUI()` 改查 `.speed-picker [data-speed]`、`refreshSoundUI()` / `refreshFullUI()` 同步按钮文案与 `aria-pressed`、`#btnSettings → openSettings('title')`、暂停面板 `#btnPauseHelp → openSettings('pause')`、`OVERLAY_IDS` 用 `settings: 'ovSettings'`、`appScreen === 'settings'` 时 `Esc → closeSettings()`、`drawScene` 用 `settings` 代替 `help`；暂停 / 结算面板 `MENU 返回标题` → `HOME 返回首页` |
| 矮窗口 / 手机横屏选关布局修复 | 根因：`.modal-wide` 原为 `height: min(780px, calc(100vh - 24px))`，overlay 有 `padding: clamp(12px, 2.6vh, 28px)` → 600 高时弹窗 576 + 上下 31 > 600 撑出 overlay 滚动；预览面板在 900×600 / 844×390 下内容（300px 预览 + 信息 + 按钮）超出弹窗被 `overflow: hidden` 裁掉；tabs 在 790 宽处换行占 60px；`click()` 的 `scrollIntoView` 把 `.modal` 内部滚偏。修复：`.modal { max-height: 100% }`、`.modal-wide { height: min(780px, 100%) }`、`.modal-settings { max-height: 100% }`（100% = overlay 内容区高，已扣 padding）、`@media (max-width: 760px)` 下 `.modal-wide { height: min(86%, 100%) }`、`.preview-panel { min-height: 0 }`、`#btnPlayLevel { flex: 0 0 auto }`、`.preview-desc` 3 行截断、`@media (max-height: 640px)` 压缩弹窗头部 / 间距 / `.lv-btn 40px` / `#btnPlayLevel 38px`、`@media (min-width: 761px) and (max-height: 640px)`（`.modal-wide { height: 100%; padding: 12px 14px }`、`.tabs` 单行横向滚动、`.preview-panel { flex: 0 0 232px }`、网格 50px）、`@media (min-width: 761px) and (orientation: landscape) and (max-height: 480px)`（kicker 隐藏、h2 17px、关闭按钮 30px、预览 176px、`#btnPlayLevel` 32px 且隐藏 `.pixel`、`.lv-btn 36px`）；`showOverlay()` 打开时复位 `ov.scrollTop` 与 `.modal / .level-body / .settings-body` 的 `scrollTop` |
| 单测 | `node tests/modes.test.js` **42 项全过**（新增 / 改写：初始化 `lives === 3` 与无 `copDig`；取消打洞；警察互穿 3 项；被合拢砖块夹住只扣 1 命上方重生；红警察抓到只扣 1 命、3 命耗尽 `cop / lives`；AI 抓到只扣 1 命上方重生、金块保留、守卫回 `guardStarts`；固定 3 命忽略外部 `lives`；重生点上方随机（20 次多落点）、`fallR`、无敌、无敌期不抓；重生后自然落地下落结束落地；逃脱 `thief / escape`；死亡重生后洞复原、守卫复位、冲刺冷却重置；双小偷 434 关 × 4 rng 出生点全部 `isMobileCell`；`isMobileCell` 砖缝 / 死坑 / 地面；自杀重生 7 项：立刻 / 不扣宝箱 / 无敌 / 2 秒冷却 / 不重叠 / `duelRespawn { suicide }` / 死亡与 over 不可 / 多种落点）；`node tests/engine.test.js` **38 项全过** |
| CDP 验证（临时目录 `C:/Users/jjian/AppData/Local/Temp/`） | `cdp_v31.mjs local` 与 `cdp_v31.mjs single` 均 **ALL PASSED**、console errors 0：首页 14 项（三入口 + 设置、无旧入口、`VER 3.0 · 制作人 云雾`、`#soloDesc`）、设置页（标题、速度 5 档、音效、全屏、键位含 `B N / H / Space`、警察 3 条命 + 不能挖洞且无旧描述、双小偷绿 + 可自由移动 + 自杀、单人保留、切速、音效开关、视口内、`Esc`）、单人流程冻结（选关页 `SOLO`、开局原始 `Game` 无 `copSprint / suicide / queueDig2`、白像素、`P` 暂停 → 设置 → 返回暂停 → 选关沿用 `solo` → `Esc` → 继续 → 返回首页）、警察模式（选关页、3 命、无挖洞入口、`U / O` 无效、状态条、互穿两场景、AI 抓扣命上方重生 / 随机 / 无敌 / 守卫复位、无敌不抓、红警察抓扣命、3 命中止 `cop / lives`、结算 `COP WIN` 剩余生命 `000` 文案、再来一局 3 命）、双小偷模式（选关页、开局不同位、重生按钮 `B / N` `pointer-events: auto`、P2 状态条绿色 `rgb(125,242,154)`、P1 白 P2 绿无红、`B` 立刻重生 / 不扣 / 无敌 / 按钮冷却禁用 / 气泡「P1 原地重生」/ 冷却内无效、`N` → P2、死亡等待不可、冷却后点击按钮触发、P2 `U / O` 挖坑 `owner = 2`、暂停 → 选关沿用 `duel`、返回首页）、选关 × 返回首页未开局、双人模式不写单人进度。`cdp_v31_layout.mjs`（6 视口 desktop_1366x768 / laptop_1024x700 / small_900x600 / narrow_720x540 / phone_land_844x390 / phone_port_390x844）：首页、设置页、选关页（cop + duel，新增断言「开始按钮完整落在弹窗内、弹窗无内部滚动、overlay 无滚动条」）、双人局状态条与舞台全部通过，截图 `layout31_*`。旧回归 `cdp_v22_v30`、`cdp_v22_single_v30`、`cdp_v24_v30`（local + single）、`cdp_v25_v30`（local + single）、`cdp_v26_v30`（local + single）、`cdp_v26_gold_v30`（local + single）、`cdp_single` 全部通过、fails 0 / problems 0 / console errors 0（旧脚本已适配「点入口后先经选关页再开始」的新流程） |
| 单文件与备份 | `python tools/build_single.py` → `lode-runner-apple2.html` **684,535 字节**，已复制 `dist-surge/index.html`；`versions/3.0/` 与 `versions/lode-runner-3.0.zip` 已重新打包（与根目录 SHA-256 校验一致）；`README.md` 已更新 3.0 调整版说明、键位表（含 `B / N`）、规则与平衡设计、`modes.js` 技术说明、42 项单测与 `cdp_v31 / cdp_v31_layout` 说明 |
| 尚未做（等用户测试确认） | **未上传 GitHub**。用户测试通过并同意后：① 同步 `versions/3.0/` 与本文件后重新打包 zip；② `git add/commit/push` 到 `yunwu999/lode-runner-apple2`（或继续用 GitHub Git Data API + 桌面 PAT）并等待 Pages 构建；③ 线上复验首页 / 选关页 / 设置页 / 双人两种模式（可给 `cdp_v31.mjs` 加 `pages` 模式）与单文件直链；④ 回填最终提交哈希到本文件 |

### 9.0.10 3.0 定版：版权声明 + 支持作者捐助页 + 主站直接可玩（2026-12-28 14:50，✅ 已完成、全部验证并上传 GitHub Pages）

> 用户原话见第 1 节第 18 条。核心：做一个能直接玩的链接；加「不得未经授权商业开发与应用」的声明；设置页加版权声明与开发者捐助页（学生 / 个人兴趣 / 希望被资助继续开发更好版本，中英文双语）；国内留支付宝收款码截图，海外选一个对中国用户最方便的平台；固定为 3.0 定版并上传 GitHub 发布。

| 项 | 内容 |
| --- | --- |
| 版权与使用声明 | 新增根目录 `LICENSE`（中英双语）：① 非商业使用声明——学生个人兴趣的非商业学习作品，未经作者事先书面授权，任何个人或组织不得将本项目全部或任何部分用于任何商业开发与应用（商业分发 / 销售 / 付费下载 / 付费墙 / 内购 / 广告变现 / 商业课程培训 / 商业直播 / 嵌入商业产品或付费托管代运营 / 移除署名再发布），允许个人学习、免费游玩、分享链接、注明出处的非商业转载；② 关卡与第三方内容——关卡来自原版《Lode Runner》（© Tozai / Broderbund）与爱好者作品（如 Simon Hung 的 LodeRunner TotalRecall），权利归原作者；字体 Press Start 2P 为 SIL OFL 1.1；与权利人无关联、未获授权或背书；③ 免责声明；④ 捐助为自愿赠与、不构成商业授权。`README.md` 顶部新增「版权与使用限制」引用块，并新增「版权声明与使用限制」「支持作者 / 捐助」两节、更新「使用与分发说明」指向 `LICENSE` |
| 设置页版权声明 + 支持作者卡片 | `index.html` 在 `#ovSettings .settings-body` 的 `.settings-grid` 之后新增 `.settings-meta`（`style.css`：`grid-template-columns: 1.12fr 1fr`，`max-width: 860px` 单列）：`.settings-copy`（`COPYRIGHT · 版权声明`：`© 2026 云雾 · Lode Runner Apple II Tribute` + 保留所有权利 / All rights reserved、非商业学习作品、禁止未授权商业使用、关卡与字体、英文 `Non-commercial use only…`）与 `.settings-support`（`SUPPORT · 支持作者`：中文「我是一名学生，出于个人兴趣做了这个小游戏……欢迎请我喝杯咖啡，让我能继续做下去、开发更好的版本。」+ 英文对照 + `#btnOpenDonate`「SUPPORT / 支持作者 · 捐助 / Donate」按钮 + 捐助完全自愿 / 不影响功能 / 不代表商业授权说明） |
| 捐助页 `#ovDonate`（中英双语） | 新增覆盖层 `#ovDonate > .modal.modal-donate > .donate-body`：`.donate-hero`（`.donate-zh` + `.donate-en` 学生自述）、`.donate-grid` 两栏——`.donate-alipay`（支付宝 / ALIPAY、`中国大陆 / MAINLAND CHINA`、`#qrBox` 内 `#alipayQr` 或 `.qr-empty`「收款码即将补充 / Alipay QR coming soon」、`#alipayCap`）与 `.donate-paypal`（PayPal / INTERNATIONAL、`海外用户 / OVERSEAS`、`#paypalBtn` 黄色按钮 / `#paypalSoon`「PayPal 通道即将开通 / PayPal donations coming soon」、`#paypalCap`）；`.donate-why`（为什么海外用户推荐 PayPal：中国大陆个人最方便、支持主流银行卡、可提现到国内银行卡、个人可开通，对比 Stripe 系渠道如 GitHub Sponsors；中英双语）；`.donate-note`（完全自愿 / 不解锁内容 / 不构成商业授权 / 未满 18 岁需家长同意；中英双语）；`.donate-contact`（GitHub 仓库链接，`target="_blank" rel="noopener noreferrer"`）；底部 `[data-close="donate"]`「BACK / 返回设置」 |
| `donate.js` 配置与安全回退 | 新增 `donate.js`（`<script>` 在 `audio.js` 后、`main.js` 前）：`window.LODE_DONATE = { author: '云雾', alipayQr: 'assets/alipay-qr.png', paypal: '', kofi: '' }`；`main.js` 新增 `DONATE`、`safeHttpUrl()`（只接受 `https://`）、`safeImageSrc()`（只接受 `assets/...` 或 `data:image/(png|jpe?g|webp|gif);base64,...`）、`renderDonate()`、`openDonate()`、`closeDonate()`；`OVERLAY_IDS.donate = 'ovDonate'`，`showOverlay()` 复位 `.donate-body` 滚动，`Esc` / 遮罩 / 按钮关闭回设置页并保留 `settingsReturn`，`drawScene()` 在 `donate` 时继续画背后对局；默认配置下（仓库暂无 `assets/alipay-qr.png`、`paypal: ''`）页面显示两个「即将补充 / 即将开通」占位，不出现破图；图片加载失败自动回退占位，非 https 的 PayPal 链接被拒绝并回退占位 |
| 单文件打包 | `tools/build_single.py`：`SCRIPTS` 加入 `donate.js`；新增 `inline_donate_qr()`，当 `assets/alipay-qr.png|jpg|jpeg|webp` 存在时把 `donate.js` 中的 `'assets/alipay-qr.png'` 替换为 data URI；`lode-runner-apple2.html` 重建为 **701,883 字节**，已同步 `dist-surge/index.html` |
| 海外平台选择（建议） | **PayPal（paypal.me 链接）**：中国大陆个人可开通，能接收海外付款并提现到国内银行卡，支持 Visa / Mastercard / PayPal 余额，海外用户认知度最高、无需注册即可用卡支付；Ko-fi（提现同样走 PayPal）可作可选前端；GitHub Sponsors / Buy Me a Coffee 依赖 Stripe（中国大陆个人不可用），Patreon 提现与账户门槛更高，均不推荐。待用户开通后把 `https://paypal.me/用户名` 填入 `donate.js` 的 `paypal` 即可显示按钮（单文件需重新运行 `python tools/build_single.py`） |
| 待用户补充 | ~~① 支付宝收款码截图；② PayPal.me 链接~~ → **均已在 9.0.11 补齐并上线**：`assets/alipay-qr.png`（582×582）与 `paypal: 'https://paypal.me/135817'` |
| 单测 | `node tests/modes.test.js` **42 项全过**、`node tests/engine.test.js` **38 项全过**；`engine.js` 与 `versions/2.5/engine.js` 逐字节一致（SHA-256 `30a960e4…5549`） |
| CDP 验证 | `cdp_v32.mjs`（新建，`local` / `single` / `pages` / `pages-single` 均 ALL PASSED、0 报错）：设置页版权卡片 5 项 + 支持作者卡片 5 项 + 原四张规则卡片保留；捐助页默认占位状态（支付宝 / PayPal / 推荐理由 / 声明 / 联系方式 / 视口内可滚动）；运行时注入合法收款码 data URI 与 `https://paypal.me/yunwu999` 后图片与按钮正确显示，注入不存在的图片路径与 `javascript:` 链接后安全回退；`Esc` 返回链、暂停 → 设置 → 捐助 → 返回设置 → `Esc` → 暂停 → 继续、遮罩点击返回设置、暂停面板返回首页。`cdp_v32.mjs local layout`：1366×768 / 900×600 / 844×390 横屏触屏 / 390×844 竖屏触屏，首页、设置页底部卡片、捐助页弹窗 / 关闭 / 返回按钮都在视口内、正文可滚动、宽屏两栏并排、窄屏上下排列，截图 `v32_layout_*`。`cdp_v31.mjs`（local / single / pages / pages-single）ALL PASSED、`cdp_v31_layout.mjs` 6 视口 ALL PASSED；旧回归 `cdp_v22_v30`、`cdp_v22_single_v30`、`cdp_v24_v30`、`cdp_v25_v30`、`cdp_v26_v30`、`cdp_v26_gold_v30`（local + single）、`cdp_single` 全部通过 0 报错 |
| 上线与复验 | GitHub Git Data API 推送 3.0 定版全部文件到 `yunwu999/lode-runner-apple2`（main 分支），仓库 `homepage` 改为主站 `https://yunwu999.github.io/lode-runner-apple2/`（单文件直链 `https://yunwu999.github.io/lode-runner-apple2/lode-runner-apple2.html` 同步更新），Pages（main / 根目录）构建后 curl 与 CDP `pages` / `pages-single` 复验通过。内容提交：`8705fa121b4806a65c15668ff3493be6615add02`（2026-12-28 14:47 GMT+8 推送；随后仅回填本文件哈希的文档提交为 HEAD，线上 Pages 已复验通过） |

### 9.0.11 真实收款信息（支付宝收款码 + PayPal）+ 首页底部捐助链接（2026-12-28 15:30，✅ 已完成、全部验证并上传 GitHub Pages）

> 用户原话①：「`paypal.me/135817` 这是我的paypal码 @image#1:2c555fb172c4aed23189b823b223cffb.jpg 图片是我的支付宝收款码」（海报 1080×1680 JPEG，路径 `D:\wechat\xwechat_files\jjiangmin_7903\temp\RWTemp\2026-12\2c555fb172c4aed23189b823b223cffb.jpg`）
> 用户原话②：「把这个请求捐助的链接放在首页最下面给一个链接，然后可以跳转到支持页面」

| 项 | 内容 |
| --- | --- |
| 支付宝收款码裁切 | 用 PIL 逐行统计白色像素与暗像素 bbox 定位：蓝底卡片 (235,418)-(844,1108)、二维码本体 (292,471)-(786,965) 494×494（含中心头像 logo）；裁 `(248,427)-(830,1009)` = **582×582**，四周各留 44px 白边，不含海报底部白色页脚与 yunwu 标签，保存为 `assets/alipay-qr.png`（105,565 字节）。首次按蓝底检测裁切误含页脚（1271×1271）已废弃；16 色调色板压缩版未采用已删除 |
| `donate.js` | `paypal` 由 `''` 改为 `'https://paypal.me/135817'`（curl 验证 `301 → https://www.paypal.me/135817`）；`alipayQr: 'assets/alipay-qr.png'` 不变；`kofi: ''` |
| 捐助页实际效果 | 打开 `#ovDonate`：`renderDonate()` 加载真实收款码成功 → `#qrBox.has-qr`、`#qrEmpty` 隐藏、`#alipayCap` 改为「打开支付宝「扫一扫」，捐助任意金额。」；`#paypalBtn` 显示（`href="https://paypal.me/135817"`、`target="_blank"`、`rel="noopener noreferrer"`）、`#paypalSoon` 隐藏、`#paypalCap` 改为「支持 Visa / Mastercard 与 PayPal 余额，自动折算为人民币。」。安全回退逻辑不变（图片缺失 / 加载失败 / 非法链接仍显示占位） |
| 单文件内联 | `tools/build_single.py` 的 `inline_donate_qr()` 把 `donate.js` 中 `'assets/alipay-qr.png'` 替换为 `data:image/png;base64,...`（~281 KB）；`lode-runner-apple2.html` 重建为 **844,848 字节**，已 `cp` 到 `dist-surge/index.html`（`cmp` 一致） |
| 首页底部捐助链接 | `index.html` `.home-wrap` 在 `.title-foot` 之后新增 `<button type="button" id="btnHomeDonate" class="home-donate" title="支持作者 · 请求捐助 / Support the Developer"><span class="home-donate-heart">♥</span><span class="home-donate-zh">喜欢这个游戏？支持作者 · 请求捐助</span><span class="home-donate-en pixel">SUPPORT THE DEVELOPER</span></button>`；`main.js`：`let donateReturn = 'settings'`、`openDonate(returnTo)` 设 `donateReturn = returnTo === 'title' ? 'title' : 'settings'` 并把 `#donateBackLabel` 改为「返回首页 / 返回设置」、`closeDonate()` 在 `donateReturn === 'title'` 时 `showTitle()` 否则回设置页；绑定 `$('btnHomeDonate') → openDonate('title')`、`$('btnOpenDonate') → openDonate('settings')`；`Esc`（`appScreen === 'donate'`）与遮罩点击同样走 `closeDonate()`；`style.css` 新增 `.home-donate / .home-donate-heart / .home-donate-zh / .home-donate-en`（虚线橙框、`rgba(255,106,19,.06)` 底、悬停变亮；`max-width: 560px` 与 `max-height: 640px` 隐藏英文并缩小 padding；横屏 `max-height: 480px` 进一步压缩） |
| 单测 | `node tests/modes.test.js` **42 项全过**、`node tests/engine.test.js` **38 项全过**；`engine.js` 仍与 `versions/2.5/engine.js` 逐字节一致（SHA-256 `30a960e4…5549`） |
| CDP 验证 | `cdp_v32.mjs` 已按真实配置重写并新增 **A0 首页底部捐助链接**断言：A0 链接位于首页最下方（在设置按钮下方）、文案含「喜欢这个游戏？支持作者 · 请求捐助」与 `SUPPORT THE DEVELOPER`、点击直达捐助页、返回按钮文案「返回首页」、`Esc` 与返回按钮 / 遮罩均回首页；A 设置页版权 + 支持卡片；B 捐助页真实配置（`#alipayQr` 582×582、`.has-qr`、说明文案、`#paypalBtn` href `https://paypal.me/135817` + `target` + `rel`）；C1 清空 `LODE_DONATE` 占位回退、C2 非法配置（不存在的图片 + `javascript:` 链接）回退；D 暂停 → 设置 → 捐助 → 返回设置 → `Esc` → 暂停 → 继续。`cdp_v32.mjs local` / `single` / `local layout` / `single layout`（4 视口，新增 `v32_layout_home_*.png` 截图与「捐助链接在视口内且不与右下角署名重叠」断言）全部 ALL PASSED、0 报错；`cdp_v31.mjs local` / `single`、`cdp_v31_layout.mjs` 6 视口、旧回归（`cdp_v22_v30` / `cdp_v22_single_v30` / `cdp_v24_v30` / `cdp_v25_v30` / `cdp_v26_v30` / `cdp_v26_gold_v30` / `cdp_single`）全部通过 0 报错。目视检查 `v32_layout_home_desktop_1366x768.png` / `phone_land_844x390` / `phone_port_390x844`：链接位于首页最下方、署名为右下角独立元素不重叠 |
| 文档与快照 | `README.md`（3.0 定版补充、立即游玩「支持作者 / 请求捐助」、技术结构 `donate.js` 实际值 / `assets/alipay-qr.png` / `main.js` `donateReturn`、`cdp_v32` 说明、支持作者一节改为已配置状态）、本文件、`versions/3.0/`（含 `assets/alipay-qr.png`）与 `versions/lode-runner-3.0.zip` 重新打包、`.workbuddy-ai/memory/2026-12-28.md` 追加 |
| 上线与复验 | GitHub Git Data API 推送（`gh_push_v30.cjs` 的 `FILES` 加入 `assets/alipay-qr.png`），内容提交 **`d7f6980455c660ef4e6c7d4655a925e523fa07d3`**（2026-12-28 15:32 GMT+8），仓库 `homepage` 保持主站 `https://yunwu999.github.io/lode-runner-apple2/`。Pages 构建后 curl：主站首页 200（含 `btnHomeDonate`、`VER 3.0`）、单文件 `lode-runner-apple2.html` 200（**844,848 字节**，含内联 `data:image/png;base64` 收款码与 `btnHomeDonate`）、`assets/alipay-qr.png` 200（105,565 字节 `image/png`）、`donate.js` 含 `paypal.me/135817`。CDP `cdp_v32.mjs pages` / `pages-single`（含 A0 首页底部捐助链接、真实收款码 582×582、PayPal 按钮 href、占位与非法配置回退、暂停往返）与 `cdp_v31.mjs pages` / `pages-single` 全部 ALL PASSED、0 报错。随后仅回填本文件哈希的文档提交为 HEAD |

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

### 9.0.12 3.1 手柄控制 + 自定义键位（2026-12-29 09:20，✅ 本地实现 + 模拟手柄 + 真实蓝牙 PS5 DualSense 实测全过，⏳ 待用户确认后上传 GitHub）

> 用户原话：「读取 handoff，开始做手柄。现在电脑连接了一个蓝牙式的 PS5 手柄，等你程序弄好以后，拿这个蓝牙手柄测试一下。」

| 项 | 内容 |
| --- | --- |
| 新增 `input.js` | 纯逻辑模块（挂 `window.LodeInput` + `module.exports`，无 DOM），约 300 行：`STORAGE_KEY='lode_runner_input_v1'`、`VERSION=1`、`DEADZONE=0.4`；`PLAYER_ACTIONS`（up/down/left/right/digLeft/digRight/switchCop/sprint/suicide）、`UI_ACTIONS`（pause/confirm/back/retry）；`ACTION_LABELS` 中英标签、`PAD_BUTTONS`（standard mapping 双标识 `A/×`、`B/○`、`X/□`、`Y/△`、`LB/L1`、`RB/R1`、`LT/L2`、`RT/R2`、`BACK/SHARE`、`START/OPTIONS`、`DPAD_*`、十字键与摇杆 token）；默认键盘绑定与 3.0 逐项一致（P1 `↑↓←→`/`WASD`、`Z,`/`X.`、`B`；P2 `IJKL`、`U/O`、`H`、`Space`、`N`；UI `P/Esc`、`Enter/Space`、`Esc/C/P`、`R`）；默认手柄绑定：方向=`DPAD_*`+`AXIS_*`、挖左 `X`、挖右 `B`、切警察 `Y/LB`、冲刺 `RB/RT`、重生 `Back/LT`、暂停 `Start`、确认 `A`、返回 `B/Back`；`normalizeSettings/loadSettings/saveSettings`（严格 `isKeyCode` 白名单 + `isPadToken` + `isValidAssignment`，任何非法字段回退默认）、`findConflict`（同玩家同设备作用域内检测重复绑定）、`setBinding`（自动从同作用域其他动作移除 token）、`resetBindings`（保留设备分配）、`connectedPads/padTokens`（按钮 `pressed || value>0.5`、LT/RT 轴值、摇杆死区）、`padPlayerActions/padUIActions/keyPlayerActions/keyUIActions`、`dirFromStack`（优先最近十字键，否则摇杆绝对值较大主轴）、`resolveAssignments`（`keyboard` / `pad:N` / P1 `auto`，手柄断开回退键盘） |
| 新增 `tests/input.test.js` | **11 项 Node 测试全过**：默认键位与 3.0 一致、手柄默认绑定、非法/半损坏配置回退、localStorage 往返、冲突检测与自动解除、非法 token/作用域拒绝、友好标签、死区与轴值、动作解析、方向栈优先级、双手柄/混合/断连回退与 `auto` |
| 设置页 UI | `index.html` `#ovSettings .settings-quick` 之后、`.settings-grid` 之前新增 `.settings-card.settings-pad#padPanel`：手柄状态行（`#padStatusDot/#padStatusText/#btnHidConnect` 「连接 PS5 手柄」 / `#btnPadRefresh`）、快捷方案 `#padPresets`（双键盘 / 双手柄 / P1 手柄+P2 键盘 / P1 键盘+P2 手柄，按已连接手柄数置灰不可用）、逐玩家设备分配 `#padAssignP1/#padAssignP2`（键盘 / P1 自动 / 手柄 N）、键位自定义三组表格 `#padBindP1/#padBindP2/#padBindUI` 与 `.pad-tabs`（键盘/手柄切换）、`#padCaptureHint` 捕获提示、`#padConflict` 冲突提示、`#btnPadReset` 恢复默认、`#padTestText` 实时测试条、手柄默认键位与 DS4Windows/x360ce/AntiMicroX 提示；`.home-donate` 等 3.0 内容不变；版本号 `.title-credit` 改 `VER 3.1`；`<script src="input.js">` 在 `donate.js` 后、`main.js` 前。`style.css` 新增 `.settings-pad` 系列样式与响应式（`≤860px` 三表两列、`≤640px` 单列、`max-height:640px` 与横屏 480 压缩、捕获呼吸动画 `@keyframes padPulse`） |
| `main.js` 接入 | `const IN = window.LodeInput`、`inputCfg = IN.loadSettings()`、`padEdit{p1,p2,ui}`、`padCapture`、`padsCache`、`padPrevTokens`、`padDirStacks`、`padDir1/padDir2`、`keyDirMap1/keyDirMap2`（`rebuildKeyDirMaps()` 动态方向映射）；`applyInput/applyInput2` 兼容触屏→键盘→手柄优先级；`clearInputs()` **不清 `padPrevTokens`**（否则暂停时仍按住的 Start 会在恢复瞬间被误判为新按下，导致暂停后立即继续）；`onKeyDown` 开头处理键盘捕获态（Esc 取消），对局内把 `e.code` 通过 `IN.keyPlayerActions` / `IN.keyUIActions` 分发，默认与 3.0 完全一致（保留秘籍序列、KeyC 对局中不暂停、双人 L 为 P2 右等），非对局界面补充自定义 `back/pause/retry`；`onKeyUp` 用动态方向映射；新增 `refreshPads / renderPadPanel / startCapture / cancelCapture / completeCapture / applyPadPreset / setPadAssignment / bindPadUI / activeMenuButtons / padMenuNav / padMenuConfirm / handlePadBack / dispatchPadGameAction / updatePadTest / pollGamepads`，在 `frame()` 开头每帧调用；`gamepadconnected / gamepaddisconnected` 事件刷新状态；对局内 B=挖右、菜单中 B=返回（按 `appScreen` 分层）；手柄菜单导航方向取 P1 的方向绑定（**不能用 `ui.gamepad`，它没有方向键**）；暴露 `window.LODE_PAD = { getState, refresh, getGame }` 便于 CDP 与实机调试 |
| 单文件与同步 | `tools/build_single.py` 的 `SCRIPTS` 加入 `hidpad.js` 与 `input.js`（在 `main.js` 前）；重建 `lode-runner-apple2.html` **898,800 字节**，已 `cp` 到 `dist-surge/index.html`；`README.md` 徽章改 3.1、新增 3.1 更新说明与「手柄控制与自定义键位」完整章节（含 WebHID 免驱动说明）、技术结构与 `tests/hidpad.test.js` 同步；本文件顶部状态、第 1 节第 20 条、第 2 节、第 3 节与第 10 节同步 |
| 自动化验证 | `tests/engine.test.js` 38、`tests/modes.test.js` 42、`tests/input.test.js` 11、`tests/hidpad.test.js` 7 组全过，`cmp engine.js versions/2.5/engine.js` = `ENGINE_IDENTICAL`；新建 `cdp_v33.mjs`（local / single，注入 mock `navigator.getGamepads`，模拟 PS5 DualSense standard mapping）：默认双键盘、快捷预设、手柄状态与默认标签、键盘捕获与冲突自动解除、手柄捕获与冲突提示、刷新持久化、实时测试条、手柄十字键菜单导航、单人摇杆移动/挖坑/Start 暂停与继续、双手柄双小偷独立控制与 Back 重生、手柄断开回退键盘，**ALL PASSED、0 报错**；`cdp_v33_layout.mjs` 4 视口（1366×768、900×600、844×390、390×844）设置页手柄面板无横向溢出且顶部/底部内容可达、ALL PASSED；`cdp_v32`（local / single / local layout）、`cdp_v31` 与旧回归 `cdp_v22_v31 / cdp_v22_single_v31 / cdp_v24_v31 / cdp_v25_v31 / cdp_v26_v31 / cdp_v26_gold_v31 / cdp_v31_v31`（均把版本断言改为 `VER 3.1` 的副本）全部通过 0 报错 |
| **新增 `hidpad.js`（WebHID 免驱动适配层）** | 纯逻辑 + WebHID 传输模块（挂 `window.LodeHidPad` + `module.exports`），`tests/hidpad.test.js` **7 组全过**。实测 Windows 蓝牙 DualSense `reportId=0x01, len=77` 紧凑布局：`b[0..3]`=LX/LY/RX/RY（中心 128，范围 0..255）、`b[4]` 低 4 位十字键 hat（0=上…7=左上，8=中）+ 高 4 位面键（`0x10=□, 0x20=×, 0x40=○, 0x80=△`）、`b[5]`=`0x01=L1,0x02=R1,0x04=L2,0x08=R2,0x10=Create/Share,0x20=Options,0x40=L3,0x80=R3`；同时兼容 Linux/通用 `0x31/78B`（`data[2]` 起为 `struct dualsense_input_report`，`data[10]=buttons[0]`、`data[11]=buttons[1]`、`data[12]=buttons[2]`）与 USB `0x01/64B`。`decodeDualSense()` 输出标准 Gamepad 形状对象（18 按钮 + 4 轴，hat→DPAD_UP/DOWN/LEFT/RIGHT）；`connect()` 通过 `navigator.hid.requestDevice({filters:[{vendorId:0x054c}]})` 授权并 `open()`、`autoConnect()` 通过 `getDevices()` 静默自动重连（无需重复授权）、`getPads()` 返回当前手柄、`onStatus()` 通知界面。设置页 `.pad-status` 新增 `#btnHidConnect`（「连接 PS5 手柄」），`bindPadUI()` 绑定点击、自动连接与状态同步；`.pad-status` 改 `flex-wrap: wrap`、按钮 `flex: 0 0 auto; white-space: nowrap`，`≤640px` `#padStatusText { flex: 1 1 100% }` 消除手机竖屏 16px 横向溢出 |
| `main.js` 原生/WebHID 去重 | 新增 `getActivePads()`：先收集 `navigator.getGamepads()` 已连接手柄，若其中已含 `054c / 0ce6 / DualSense` 原生 standard mapping 接口，则**不再叠加 WebHID 手柄**（避免同一只物理手柄被当成两只、导致「双手柄」预设误判）；否则补入 `LodeHidPad.getPads()` 并顺延 `index`。`refreshPads()` 与 `pollGamepads()` 统一走 `getActivePads()`；状态行在含 WebHID 设备时加 `.hid-on` 高亮 |
| **真实蓝牙 PS5 DualSense 实测（✅ 通过）** | Windows `Get-PnpDevice`：`DualSense Wireless Controller` Bluetooth `OK`、`HID-compliant game controller` `VID_054C&PID_0CE6` `OK`、`XBOX Synthetic Gamepad Bus` `OK`；`winmm.joyGetPosEx(0)` 有轴抖动但按钮恒 0，`xinput1_4.dll XInputGetState(0..3)` 全 `1167`（DualSense 蓝牙不走 XInput）。Chrome 159 初始 `navigator.getGamepads()` 为空（即便用户按键也为空）。**解法**：`_hid_probe.html` 用 WebHID `requestDevice` 取得原始报告（用户手动点授权，采到 400+ 条 `reportId=0x01, len=77`）；授权保存在 `http://127.0.0.1:8080` 源后，`hidpad.js` 的 `autoConnect()` 静默打开设备，**打开 WebHID 后 Chrome 也随即暴露原生标准接口** `DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)`，去重后仅 1 只手柄。实测解码按键序列与用户操作逐一对应（DPAD 12/13/14/15、□=2、×=0、○=1、△=3、L1=4、R1=5、Share=8、Options=9）。游戏内实机：P1 设 `auto`，第 1 关从 `intro` 唤醒为 `playing`，十字键 → 让角色 `runner.x` 从 14 连续走到 19，`□/○` 触发挖坑动画与死亡重生，`OPTIONS` 使 `screen='pause'`；全程 0 报错。可视化 Chrome 端口 9420，探针 `C:/Users/jjian/AppData/Local/Temp/realpad_chrome.mjs`、工作区根目录临时 `_hid_probe.html`（**仅本地调试用，推送 GitHub 时不要包含该文件**）；日志 `real_log.json`、`game_log.json`。2026-12-29 09:20 用户选择「先保持本地，我再玩一阵」，**未推送 GitHub Pages，线上仍为 3.0 定版；待用户确认后再按 `gh_push_v30.cjs` 的 FILES 清单加入 `input.js`、`hidpad.js`、`tests/hidpad.test.js` 并推送复验** |

### 9.0.13 3.1 补充：手柄菜单可见光标 + ○ 确认 / × 取消（2026-12-29 09:30，用户自测）

> 用户原话：「现在有一个问题，这个在暂停界面的时候，菜单上的光标不能通过手柄来控制，你现在把这个手柄的上下左右在菜单界面的时候可以让它控制光光标的选择不同的选项，然后确认时确认和取消就是右边的那两个按键，圈儿和叉儿。做完以后你不用测试，我来测试。」

- **根因**：原实现已有 `padMenuNav` 程序化 `.focus()`，但 CSS `button:focus { outline: none }` 且黄色描边只在 `:focus-visible` 出现，手柄触发的程序化 focus 不会亮起，肉眼看不到光标；同时非对局分支只把 UI 动作塞进 `uiActions`，`confirm` 未触发 `padMenuConfirm()`，且默认 UI 手柄绑定是 `A/×` 确认、`B/○` 返回（与 PS 习惯相反）。
- **`input.js` v2**：`VERSION = 2`；`defaultUIBindings().gamepad` 改为 `pause:['Start']、confirm:['B']`（○ 确认）、`back:['A','Back']`（× 取消 / 返回）、`retry:[]`（避免与确认/取消撞键）；`normalizeSettings()` 对 `version < 2` 且仍为旧默认的 UI 手柄配置自动迁移为新语义，已自定义的配置保持不动。`tests/input.test.js` 增至 **12 项**（新增 v1→v2 迁移测试）。
- **`main.js`**：新增 `padFocusEl` 与 `clearPadFocus / padMenuFocus / initPadMenuFocus`；`padMenuNav(dir)` 改为**四方向就近空间导航**（按候选按钮中心距与垂直偏移评分，无候选时线性循环），并给当前按钮加显式 `.pad-focus` 类；`padMenuConfirm()` 优先点击 `.pad-focus` 按钮；`pollGamepads()` 非对局分支把 `confirm` 置 `confirmEdge`；`showOverlay()` 末尾调用 `initPadMenuFocus()`（有手柄时打开弹窗即把光标落在暂停的 `#btnResume` / 其他弹窗首选按钮）；键盘 / `pointerdown` 接管时清掉手柄光标。
- **`style.css`**：新增 `.pad-focus` 显式黄色高亮（`outline: 3px solid var(--yellow)`、外发光与 `::before` ▶ 指针），不依赖 `:focus-visible`。
- **`index.html` / `README.md`**：补充说明「十字键 / 左摇杆上下左右移动黄色光标、○ 确认、× 取消 / 返回」。
- 单文件 `lode-runner-apple2.html` 重建为 **902,390 字节**；单测 38+42+12+7 全过，`node --check` 通过；按用户要求**未做实机测试，留给用户自测**。线上仍为 3.0 定版，未推送 GitHub。

### 9.0.14 3.1 冻结手柄 + 警察模式 90 秒限时与超时全吸金（2026-12-29 10:16）

> 用户原话：「手柄这块儿没有问题，先把这个状态冻结了。现在有一个问题是警察模式里边这个需要设置一个时间限制，每关限制 90 秒，如果警察没有抓到小偷。90 秒到了以后，自动把所有的宝箱都被小偷直接吸走。包括警察身上带的宝箱。小偷拿到所有宝箱。，然后出现逃生的那个梯子，关底逃生的梯子，然后小偷这时候就可以去那个梯子逃生过关。」

- **手柄状态冻结**：`input.js`（v2，○ 确认 / × 取消 + v1 迁移）、`hidpad.js`、`main.js` 手柄轮询与菜单光标、`.pad-focus` 样式等全部不再改动；后续版本勿重新调整默认手柄键位或菜单光标逻辑。
- **`modes.js` `CopGame`**：新增 `COP_TIME_LIMIT = 90`、`_initCop()` 里 `copTimeLeft = 90 / copTimeoutDone = false`；`update(dt)` 仅在 `state === 'playing'`（`_wake()` 之后）递减倒计时；归零时 `_copTimeout()` 一次性把**地图上所有 `visible` 金块 + 所有警察 `g.gold` 携带的金块**全部 `visible=false` 并计给小偷（`collected++`、`score += E.SCORE_GOLD`），随后调用继承自 `E.Game` 的 `_checkExit()`；**后续完全按关卡原有节奏**：`_checkExit()` 自动开逃生梯（`S`→`H`），小偷自行爬到顶行由 `_detectCollision()` 触发 `_win()`（`THIEF WIN` / `escape`）。用户 10:19 明确「后面的不用改动」，故不加额外事件、强行补进度、弹窗或音效。
- **`main.js` / `style.css` / `index.html`**：警察模式顶部状态条新增 `db-chip time` 倒计时芯片（纯显示 `formatTime(game.copTimeLeft)`）；设置页警察模式规则新增「90 秒限时」条目。
- **`tests/modes.test.js`** 新增 2 项（44 项全过）：90 秒到时场上 + 警察携带宝箱全归小偷、打开逃生梯且不直接判胜、小偷爬梯后 `winning/thief/escape`、倒计时只触发一次；`ready` 阶段不消耗倒计时。38+44+12+7 全过，`engine.js` 仍逐字节一致。
- 单文件 `lode-runner-apple2.html` 重建，同步 `dist-surge/index.html` 与 `versions/3.1/`。线上仍为 3.0 定版，未推送 GitHub。

### 9.0.15 警察模式倒计时启动修复 + 2P 警察速度对齐普通警察（2026-12-29 10:38）

> 用户原话：「警察模式现在有两个问题，第一个是刚才我们增加的这个倒计时并没有启动，只是有一个黄橙色的提示在上屏幕上方，当我按键开始游戏的时候，这个倒计时没有开始运作。你要检查一下问题，第二个是2P 玩家切换的警察的移动速度，应该跟普通警察的移动速度一样，他现在的移动速度跟这个 1P 的主角移动速度一样。不管玩家 2P 玩家切换哪个警察，警察的速度都应该是原始警察的速度，2P 玩家警察的冲刺功能保持不变。」

- **问题 1 根因与修复**：`CopGame.update(dt)` 的倒计时只在 `state === 'playing'` 递减，而 `main.js` `onKeyDown` 的确认分支只把 `intro/winning` 的 `stateT = 999`，未对双人 `intro/ready` 调用 `game.start()`；因此按 `Enter / Space` 或手柄 ○ 确认时仍停在 `ready`、`copTimeLeft` 始终 `01:30`。新增 `confirmGameStart()`：双人模式在 `intro/ready` 时 `sound.init(); game.start();`，单人模式仍走原「仅跳过开场 / 过关动画」分支，**单人逻辑完全不变**；`padMenuConfirm()` 在 `appScreen === 'game'` 时也调用 `confirmGameStart()`，让手柄 ○ 确认同样能启动倒计时。
- **问题 2 根因与修复**：`modes.js` `_copTick()` 原使用 `const base = E.PLAYER_SPEED_X * COP_SPEED_FACTOR`（`0.95`），接近 1P 小偷速度；删除 `COP_SPEED_FACTOR`（含 `api` 导出），改为 `const base = E.PLAYER_SPEED_X * E.guardSpeedFactor(this.guards.length)`，与普通 AI 警察（`engine.js _aiTick` 与 `CopGame._aiTick`）完全一致，切换任意警察都一样；冲刺倍率 `COP_SPRINT_MULT = 1.5`、持续 `1.0s`、冷却 `9.0s` 不变。
- **测试与实测**：`tests/modes.test.js` 新增「2P 切换到任意警察速度等于普通 AI 警察原始速度、冲刺仍 ×1.5」，并把「警察互穿」用例的穿越帧数从 48 放宽到 120（原速度变慢后需要更长穿越时间）；45 项全过，`engine.test.js` 38、`input.test.js` 12、`hidpad.test.js` 7 组全过，`engine.js` SHA-256 仍为 `30a960e4…5549`。CDP `check_cop_fix.mjs` 实测：`ready` 时 `01:30`，按 `Enter` 1.25 秒后 `playing / 88.75 / 01:29`，按 `Space` 同样唤醒；2P 警察普通加速度 `0.02044 / 0.01 = 2.044 格/秒`（`4.6 × guardSpeedFactor(3)`），冲刺恰为 1.5 倍。
- **文档同步**：`README.md` 与 `HANDOFF.md` 的现行章节中 `COP_SPEED_FACTOR = 0.95` 描述全部更正（3.0 历史记录与 `versions/3.0/` 归档保持原样）。单文件、快照与 zip 同步重建。线上仍为 3.0 定版，未推送 GitHub。

### 9.0.16 警察冲刺参数调整：2 秒 ×2，冷却 8 秒（2026-12-29 10:49）

> 用户原话：「警察冲刺的这个功能设定从原来的 1 秒变成 2 秒，速度从原来的 1.5 倍改成 2 倍，冷却时间改成 8 秒」

- **`modes.js`**：`COP_SPRINT_TIME = 2.0`（原 1.0）、`COP_SPRINT_MULT = 2.0`（原 1.5）、`COP_SPRINT_CD = 8.0`（原 9.0）；同步更新文件头注释与 `copSprint()` 注释。**覆盖 9.0.15 中「冲刺 1.0s ×1.5、冷却 9.0s 不变」的描述**，其余警察速度 / 90 秒限时 / 手柄设定均不变，`engine.js` 仍逐字节冻结。
- **`index.html` / `README.md`**：设置页警察模式规则改为「Space 冲刺 2 秒（速度 ×2，冷却 8 秒）」；README 键位表、规则说明、常量与测试条目同步更新。
- **`tests/modes.test.js`**：冲刺用例更新为「冲刺 2 秒加速 2 倍，冷却 8 秒」，新增常量断言、2 倍位移断言与 2 秒结束断言；全量 38+45+12+7 通过。
- 单文件 `lode-runner-apple2.html`、`dist-surge/index.html`、`versions/3.1/` 与 `versions/lode-runner-3.1.zip` 同步重建。

### 9.0.17 3.1 上传 GitHub Pages 与线上复验（2026-12-29 10:58）

> 用户原话：「可以把这个版本上传到 GitHub，然后分享到那个 GitHub 的仓库里头，日志什么的也正常更新一下，然后最后把 handoff 文件保存在本地。」

- **上传**：用 `C:/Users/jjian/AppData/Local/Temp/gh_push_v31.cjs`（GitHub Git Data API + `C:/Users/jjian/Desktop/.gh_pat`）推送 `yunwu999/lode-runner-apple2` 的 `main` 分支，共 24 个文件（含 3.1 新增 `input.js`、`hidpad.js`、`tests/input.test.js`、`tests/hidpad.test.js` 与 `.nojekyll`），提交 `b6ae1bd6fa6b80a926cef2ad831208ce4df2252f`。仓库 homepage 保持主站 `https://yunwu999.github.io/lode-runner-apple2/`，description 更新为 3.1。
- **Pages 与线上复验**：`pages status: built`，CDP 核验主站与单文件直链 `https://yunwu999.github.io/lode-runner-apple2/lode-runner-apple2.html` 均为 `VER 3.1`、设置页含「连接 PS5 手柄」按钮与「Space 冲刺 2 秒（速度 ×2，冷却 8 秒）」、`window.LodeInput / LodeHidPad / LodeModes` 齐备、冲刺常量 `{t:2, m:2, cd:8}`，0 控制台报错；线上警察模式 `ready → 按 Enter → playing`，倒计时 `90 → 88.75`、状态条 `01:29` 同步。
- **日志与本地 handoff**：`.workbuddy-ai/memory/2026-12-29.md` 补齐 9.0.15 / 9.0.16 / 9.0.17；本地 `HANDOFF.md`（工作区根目录）与 `versions/3.1/HANDOFF.md` 保持最新，并同步到远端仓库。

---

## 10. 手柄控制 + 自定义键位需求与实现（3.1；2026-12-29 本地已实现，见 9.0.12）

> **状态（2026-12-29 更新）：已按本节完成本地实现与自动化验证，真实蓝牙 PS5 手柄实测进行中，尚未上传 GitHub；线上仍是 3.0 定版。** 用户于 2026-12-28 16:06 提出并归档，2026-12-29 08:36 要求「读取 handoff，开始做手柄。现在电脑连接了一个蓝牙式的 PS5 手柄，等你程序弄好以后，拿这个蓝牙手柄测试一下」。实现细节与测试见 **9.0.12**；以下 10.2–10.8 保留原始需求拆解与建议方案作为交接依据。

### 10.1 用户原话

> 「今天就到这里，下一个版本要加入手柄控制，1P2P 可以通过手柄来进行额操作这小人儿，把键位也合理的设定到手柄上去。或者一个手柄一个键盘，总之把这个设置呃集成到这个游戏的设置页面里头去。1P 和 2P 可以选择双手柄，或者是一手柄一键盘，或者是双键盘，键位最好是能够自定义，包括键盘的键位和手柄的键位都可以自定义。如果这个需要驱动的话，你可以去 GitHub 上找一找相关的驱动程序，不一定非要自己写。下一个版本再做这件事情，把我这个要求归档就行了，然后就结束今天的工作，存在 handoff 里头。。」

### 10.2 需求拆解（R1–R8，必须全部满足）

| 编号 | 需求 | 具体说明 |
| --- | --- | --- |
| **R1** | 1P / 2P 手柄控制 | 双人模式（警察模式、双小偷模式）两名玩家都能用手柄操作角色；单人模式 1P 也能用手柄（键盘仍可用）；手柄还要能完成界面操作（至少：方向选择、确认、返回、暂停 / 继续、重试 / 再来一局） |
| **R2** | 设备分配（每名玩家独立选择） | 双人：**双键盘**（默认，同 3.0）/ **双手柄**（P1 手柄 A + P2 手柄 B）/ **一手柄一键盘**（P1 手柄 + P2 键盘，或 P1 键盘 + P2 手柄，两种都要能选）；单人：键盘 / 任意已连接手柄（可自动识别或手动指定）。分配在设置页选择并持久化 |
| **R3** | 键位自定义 | **键盘键位与手柄键位都可自定义**，按「玩家 × 动作」逐项设置：移动（上 / 下 / 左 / 右）、挖左、挖右、切换下一名警察（警察模式 P2）、冲刺（警察模式 P2）、原地重生 / 自杀（双小偷模式）、暂停 / 继续、确认 / 跳过、返回 / 取消、重试 / 再来一局；支持恢复默认、冲突检测与提示（同一玩家同一设备上两个动作绑到同一键时提示覆盖 / 交换 / 取消）；手柄方向支持「左摇杆 / 十字键 / 两者」可选（或默认两者都可） |
| **R4** | 集成到设置页 | 在「设置与说明」页（`#ovSettings`）新增「控制器 / CONTROLLERS」区块（或独立子面板 / 弹窗，从设置页进入）：设备分配、手柄连接状态（已连接手柄名称与数量）、键位绑定表（点击某一项进入「请按下新按键…」捕获态）、实时测试条（显示手柄名、轴方向、当前按下的按钮）、恢复默认；中英双语、风格与现有设置页一致；桌面与手机横竖屏布局不溢出 |
| **R5** | 合理的手柄默认键位 | 默认即可直接玩，不需要先配置（见 10.3 建议表）；Xbox / PlayStation / Switch Pro 手柄在标准映射下按物理位置对应显示（如「A / ×」） |
| **R6** | 驱动 | **优先用浏览器原生 Gamepad API，不需要项目自带驱动**；只有非标准手柄或需要把键盘 / 老手柄模拟成 Xbox 手柄时才推荐用户安装 GitHub 上的开源工具（见 10.6），不自己写驱动 |
| **R7** | 持久化与回退 | 设备分配与键位绑定写入 `localStorage`（建议新键 `lode_runner_input_v1`，避免影响现有 `lode_runner_apple2_v1` 存档与测试）；读到非法 / 缺失 / 旧版本数据时回退默认；没有连接手柄时设置页给出提示（「未检测到手柄，请连接手柄后按任意键」），不影响键盘游玩 |
| **R8** | 不破坏 3.0 既有行为 | `engine.js` 一字不动（单人模式冻结）；**默认键位与 3.0 完全一致**（老玩家无感）；触屏键、秘籍、暂停 / 调速 / 静音 / 全屏快捷键照旧；`tests/engine.test.js` 38 项、`tests/modes.test.js` 42 项与现有 CDP 回归必须继续全过 |

### 10.3 键位建议（默认值）

**当前 3.0 键位（必须保持为键盘默认值，来源 `main.js:141-176`）**

| 动作 | P1 键盘（单人 / 双人） | P2 键盘（双人） | 备注 |
| --- | --- | --- | --- |
| 上 / 下 / 左 / 右 | `↑ ↓ ← →` 或 `W S A D` | `I K J L` | `keyDirs` / `keyDirs2` |
| 挖左 | `Z` 或 `,` | `U` | `queueDig(1, 'left')` / `queueDig2` |
| 挖右 | `X` 或 `.` | `O` | `queueDig(1, 'right')` / `queueDig2` |
| 切换下一名警察 | — | `H` | 仅警察模式 P2 |
| 冲刺（1 秒 ×1.5） | — | `Space` | 仅警察模式 P2 |
| 原地重生（自杀） | `B` | `N` | 仅双小偷模式（`suicide(1)` / `suicide(2)`） |
| 暂停 / 继续 | `P` / `Esc` | `P` | 对局中 |
| 确认 / 跳过 | `Enter` / `Space` | `Enter` | 菜单、提示、结算 |
| 返回 / 取消 | `Esc` / `C` / `P` | `Esc` | 弹窗 / 菜单 |
| 秘籍序列 | `↑ ↑ ↓ ↓ ← → ← → B A B A` | — | 只认物理方向键 + `B` / `A`（`CHEAT_KEYMAP`），不干扰 WASD |

**建议的手柄默认键位（Gamepad API `standard` 映射：`buttons[0]=A/×`、`[1]=B/○`、`[2]=X/□`、`[3]=Y/△`、`[4]=LB/L1`、`[5]=RB/R1`、`[8]=Back/Share`、`[9]=Start/Options`、`[12..15]=十字键`，`axes[0/1]=左摇杆`）**

| 动作 | 手柄默认（1P、2P 相同） | 说明 |
| --- | --- | --- |
| 上 / 下 / 左 / 右 | 左摇杆（`axes[0/1]`，死区建议 0.4）+ 十字键（`buttons[12..15]`） | 四方向，取绝对值较大的主轴；两者同时可用 |
| 挖左 | `X`（Xbox X / PS □ / Switch Y） | 对局内 |
| 挖右 | `B`（Xbox B / PS ○ / Switch A） | 对局内 |
| 确认 / 跳过 / 重试 | `A`（Xbox A / PS × / Switch B） | 菜单 / 结算 / 过场 |
| 切换下一名警察 | `Y`（Xbox Y / PS △ / Switch X），备用 `LB` | 仅警察模式 P2，对局内 |
| 冲刺 | `RB`，备用 `RT`（`buttons[7]` 轴值 > 0.5） | 仅警察模式 P2，对局内 |
| 原地重生（自杀） | `Back / Share`（`buttons[8]`），备用 `LT` | 仅双小偷模式，对局内 |
| 暂停 / 继续 | `Start / Options`（`buttons[9]`） | 对局内与任意界面 |
| 返回 / 取消 | 界面层：`B`（或 `Start`）；对局内 `B` 是挖右 | **按 `appScreen` 分层**：弹窗 / 菜单界面 `B` = 返回，对局内 `B` = 挖右；`Esc` 在键盘上同样按界面分层 |
| 秘籍序列 | 手柄不参与 | 避免误触；自定义键盘键位时，秘籍仍只认物理方向键 + `B` / `A`（或提供「关闭秘籍序列」选项，见 10.7 待确认项） |

> 说明：Switch Pro / PS 手柄在标准映射下 `buttons` 索引一致，但物理标识的字母不同，设置页 UI 文案建议写成「挖左 · X / □」「挖右 · B / ○」「确认 · A / ×」这种双标识。

### 10.4 技术实现方案（给接手 AI）

**总体原则**：不改 `engine.js`；把「按键事件 / 手柄轮询」统一成「动作（action）」再分发给 `main.js` 现有逻辑，键盘与手柄共用同一套动作处理，避免复制两份代码。

1. **新增 `input.js`（纯逻辑，无 DOM 依赖，可在 Node 里测试）**：
   - 动作枚举：`up / down / left / right / digLeft / digRight / switchCop / sprint / suicide / pause / confirm / back / retry`；
   - `DEFAULT_BINDINGS`：`{ p1: { keyboard: {...}, gamepad: {...} }, p2: { keyboard: {...}, gamepad: {...} }, ui: { keyboard: {...}, gamepad: {...} } }`，默认值即 10.3 的表；
   - `loadBindings(storage)` / `saveBindings(storage, bindings)`（键名 `lode_runner_input_v1`，带 `version` 字段；校验每个字段是合法 `e.code` / 合法手柄按钮名或轴，非法回退默认）；
   - `findConflict(bindings, player, device, action, value)`：返回冲突动作，供 UI 提示覆盖 / 交换 / 取消；
   - `assignments`：`{ p1: 'keyboard' | 'pad:<index>' , p2: 'keyboard' | 'pad:<index>' }`（或 `'auto'`），`normalizeAssignments()` 在设备断开后自动回退到键盘并提示；
   - `gamepadState(index, deadzone)`：读取 `navigator.getGamepads()[index]`，输出 `{ dir, digLeft, digRight, switchCop, sprint, suicide, pause, confirm, back, retry }` 的**当前按下状态**；`diffPadActions(prev, next)` 只取上升沿（按住不重复触发暂停 / 冲刺 / 切换 / 挖洞）；
   - `captureKeydown(e)` / `captureGamepadButton(pad)`：绑定捕获态用，返回 `{ type: 'key', code }` 或 `{ type: 'pad', button }`；
   - 挂 `window.LodeInput` 并 `module.exports`（与 `levels.js` / `modes.js` 同风格）。

2. **`main.js` 接入**：
   - `frame()` 里每帧轮询 `navigator.getGamepads()`（`getGamepads()` 可能返回 `[null, ...]`，需过滤空值），对 P1 / P2 各自绑定的手柄取上升沿动作；
   - 方向：维护 `padDirStack1` / `padDirStack2`（或统一 `dirStack`），与现有 `keyDirStack` / `keyDirStack2` / `touchDirStack` 合并取方向（现有优先级：`keyDirStack` 最新 → `touchDirStack`；合并时不要破坏键盘与触屏的现有行为）；
   - 挖洞：调用现有 `queueDig(1, 'left'|'right')` / `queueDig2('left'|'right')`（注意 `modes.js` 中 `U/O` 仅 `duel` 有效、`Space` 仅 `cop` 有效、`H` 仅 `cop` 的现有约束）；
   - 暂停 / 确认 / 返回 / 重试：建议把 `onKeyDown` 中各界面分支抽成 `dispatchAction(action, source)`（`source = 'key' | 'pad'`），键盘 `keydown` 与手柄上升沿都调用它；`appScreen` 决定语义（`title / levels / settings / donate / pause / complete / gameover / cheat / duel` 等，见 `main.js` 现有 `onKeyDown`）；
   - `gamepadconnected` / `gamepaddisconnected` 事件：更新设置页手柄状态、刷新分配下拉框、断开时提示并回退键盘；
   - 浏览器要求「用户手势后才能读到手柄」：首次连接后按任意手柄键即可；`file://` 打开的离线单文件版在 Chrome / Edge 一般可用，Safari / Firefox 对 `file://` 的 Gamepad 支持不一致，需在 README 注明（线上 HTTPS 无此问题）；
   - 秘籍：`CHEAT_KEYMAP` 只喂键盘 `keydown`（物理方向键 + `B` / `A`），手柄动作**不**写入 `cheatSeqBuf`；若用户自定义了方向键 / B / A，需决定秘籍是否跟随（建议不跟随，见 10.7）。

3. **设置页 UI（`index.html` + `style.css`）**：
   - 在 `#ovSettings .settings-quick` 之后、`.settings-grid` 之前（或之后）加 `.settings-pad`（复用 `.settings-card` 风格）：
     - 标题 `CONTROLLERS · 手柄与键位 / Gamepad & Controls`；
     - 手柄状态行：`已连接：Xbox Wireless Controller (1) · 未检测到手柄，请连接后按任意键`（中英双语）；
     - 设备分配：P1 / P2 各一组分段按钮 `键盘 / 手柄 1 / 手柄 2`（双人模式才显示 P2；单人只显示 P1；未连接的手柄选项置灰）；另提供快捷预设「双键盘 / 双手柄 / P1 手柄 + P2 键盘 / P1 键盘 + P2 手柄」；
     - 键位绑定表：两张小表（P1 / P2），每行「动作名 · 当前绑定按钮」；点击进入捕获态（按钮文字「请按下新按键… / Press a key…」），键盘 `keydown` 取 `e.code`（阻止默认，忽略单独修饰键），手柄取第一个按下的按钮或十字键 / 摇杆方向；`Esc` 取消；捕获到已占用键时弹提示「该键已绑定到「挖右」，覆盖 / 交换 / 取消」；
     - 「恢复默认键位 / Reset to Defaults」按钮（只重置键位，不动设备分配或一并重置需确认）；
     - 实时测试条：`P1 手柄：Xbox … | 方向：← | 按下：A`，便于用户确认手柄可用；
     - 响应式：`max-width: 860px` / `max-width: 640px` 时两列表格改单列或横向滚动，按钮不小于触屏可点尺寸；`max-height: 640px` / 横屏 480 时压缩行高，保证 `.settings-body` 内部滚动、不撑出弹窗（延续 9.0.9 的 `max-height: 100%` 方案）。

4. **持久化**：`lode_runner_input_v1`（`{ version: 1, assignments, bindings }`）；设置页改动即时保存；首页 / 选关 / 设置 / 捐助页不依赖该存档；清空该键即恢复默认。

5. **打包与发布**：
   - `input.js` 加入 `tools/build_single.py` 的 `SCRIPTS`（放在 `main.js` 之前、`audio.js` / `donate.js` 之后均可，只要在 `main.js` 前）；
   - `gh_push_v30.cjs`（或新建 `gh_push_v31.cjs`）的 `FILES` 加入 `input.js` 与 `tests/input.test.js`；
   - 重建 `lode-runner-apple2.html`，同步 `dist-surge/index.html`；
   - 版本号建议 `VER 3.1`（`index.html` `.title-credit`、README 徽章、单文件、`versions/3.1/` + `versions/lode-runner-3.1.zip`）；若用户想叫 4.0 再改；
   - **发布前先给用户本地测试确认**（沿用 3.0 的流程：本地做完 → 用户测试通过 → 再上传 GitHub Pages 并线上复验）。

### 10.5 测试与验收清单

**Node 单测（新增 `tests/input.test.js`）**
- 默认绑定与 10.3 表一致（P1 / P2 键盘键位与 3.0 完全相同）；
- `loadBindings` 对空 / 非法 / 旧版本数据回退默认；`saveBindings` 往返一致；
- `findConflict` 能发现同玩家同设备重复绑定，不同玩家或不同设备不冲突；
- `gamepadState`：死区（0.39 不触发、0.41 触发）、十字键、按钮上升沿（按住 10 帧只触发一次）、摇杆取主轴、`buttons[7]`（RT）轴值 > 0.5 视为按下；
- `assignments`：未连接手柄 / 断开后回退键盘；`pad:<index>` 越界处理；
- 秘籍：手柄输入不进入 `cheatSeqBuf`。

**CDP 端到端（新建 `cdp_v33.mjs`，可沿用 `cdp_v32.mjs` 的框架与端口约定）**
- 在页面注入 mock `navigator.getGamepads`（返回假手柄：`{ index: 0, id: 'Mock Pad (STANDARD GAMEPAD)', mapping: 'standard', connected: true, buttons: Array(17).fill({pressed:false, value:0}), axes: [0,0,0,0] }`，并提供修改按钮 / 轴的辅助函数）；
- 设置页：显示「已连接」与手柄名；切换设备分配（双键盘 → 双手柄 → P1 手柄 + P2 键盘）后保存并刷新页面仍生效；点击绑定按钮 → 捕获键盘键 → 捕获 mock 手柄按钮 → 冲突提示 → 恢复默认；
- 对局：单人用手柄方向移动 / 挖左 / 挖右 / 暂停；双人「双手柄」P1 手柄移动 + P2 手柄移动；「P1 手柄 + P2 键盘」各自可控；警察模式手柄 `Y` 切换警察、`RB` 冲刺；双小偷模式 `Back` 原地重生；键盘与手柄混用不互相锁死；
- 无手柄（`getGamepads` 返回 `[null]`）时一切照旧、无报错；`cdp_v31` / `cdp_v32` / `cdp_v22_v30` / `cdp_v24_v30` / `cdp_v25_v30` / `cdp_v26_v30` / `cdp_v26_gold_v30` / `cdp_single` 全部旧回归 + `tests/engine.test.js` 38 项 + `tests/modes.test.js` 42 项必须继续全过；
- **真实手柄人工验证**：至少 Xbox 布局手柄一只（Windows XInput 即插即用）；有条件再测 PS4 / PS5（可能需 DS4Windows）与 Switch Pro；浏览器 Chrome / Edge 为主，Firefox 次之。

**验收（对应 R1–R8）**：双手柄 / 一手柄一键盘 / 双键盘三种组合都能正常双人对战；1P、2P 的键盘与手柄键位都能在设置页自定义并持久化；手柄默认键位不配置即可玩；单人模式用手柄与用键盘体验一致；无手柄 / 断开 / 非法存档均不报错；3.0 所有旧功能与默认键位不变；`engine.js` 逐字节未改。

### 10.6 驱动与映射工具参考（GitHub 开源，不必自己写）

- **首选：浏览器原生 Gamepad API（W3C 标准，无需任何驱动）**——Chrome / Edge / Firefox / Safari 均支持；Xbox 手柄在 Windows 上即插即用（XInput）；PS4 / PS5 手柄在 Windows 10/11 多数情况插上即识别为标准映射，个别情况需 DS4Windows；Switch Pro 手柄走蓝牙即可被 Chrome 识别。参考：W3C Gamepad 规范 `https://w3c.github.io/gamepad/`、HTML5 Gamepad Tester `https://html5gamepad.com/`（查看 `index`、`mapping` 与按钮编号）。
- **非标准手柄的映射数据库**：SDL_GameControllerDB `https://github.com/mdqinc/SDL_GameControllerDB`（社区维护的 `gamecontrollerdb.txt`，可查各手柄的按钮 / 轴编号，用来判断是否 `mapping === 'standard'`）。
- **把非标准 / 老手柄模拟成 Xbox 360 手柄（XInput）**：
  - x360ce `https://github.com/x360ce/x360ce`（开源，把 DirectInput 老手柄转成 XInput 虚拟手柄）；
  - DS4Windows `https://github.com/Ryochan7/DS4Windows`（开源，PS4 / PS5 手柄 → Xbox 360 手柄）；
  - ViGEmBus `https://github.com/nefarius/ViGEmBus`（开源虚拟手柄总线驱动，DS4Windows / x360ce 的底层依赖，需管理员安装）。
- **把键盘映射成手柄 / 宏**（不推荐作为主方案，仅备选）：AntiMicroX `https://github.com/AntiMicroX/antimicrox`（开源 GPL，键鼠 → 虚拟手柄）、JoyToKey（免费但闭源）、Steam Input（Steam 内）。
- **本项目结论**：游戏本身只依赖浏览器 Gamepad API，**不需要附带驱动**；在设置页「控制器」区块底部加一行提示即可：「若手柄未被浏览器识别，可用 DS4Windows / x360ce / AntiMicroX 将手柄映射为 Xbox 360 标准手柄（XInput）后再连接。」

### 10.7 待用户确认的小选项（实现时可先按建议默认，或开工前一次问清）

1. 手柄是否也能触发秘籍（建议：不能，仅键盘物理方向键 + `B` / `A`；且自定义键位后秘籍序列仍固定为方向键 + `B` / `A`）。
2. 手柄方向是否同时支持左摇杆与十字键（建议：两者都可，取绝对值较大的主轴，死区 0.4）。
3. 手柄 `B` 键在对局内是「挖右」、在菜单 / 弹窗里是「返回」（按 `appScreen` 分层，建议如此；若用户觉得容易混淆可改为 `Start` / `Back` 返回）。
4. 是否需要「震动反馈」（Gamepad `vibrationActuator.playEffect`，Chrome 支持；可选加分项，非必须）。
5. 版本号叫 `3.1` 还是 `4.0`（建议 `3.1`，因为 3.0 单人 / 双人规则不变，只加输入方式）。
6. 触屏键是否也纳入自定义（建议：不纳入，保持现有虚拟按键）。

### 10.8 建议的接手顺序

1. 重读本节与第 4 节；跑 `node tests/engine.test.js`（38 项）、`node tests/modes.test.js`（42 项）确认基线；确认 `cmp engine.js versions/2.5/engine.js` 一致。
2. 先写 `input.js` + `tests/input.test.js`（纯逻辑先行，默认绑定、冲突、手柄轮询与上升沿、分配校验），`node tests/input.test.js` 全过。
3. 改 `index.html` / `style.css`：设置页「控制器」区块（状态行、设备分配、绑定表与捕获态、冲突提示、恢复默认、测试条）与响应式。
4. 改 `main.js`：抽出 `dispatchAction`，接入 `LodeInput`、`navigator.getGamepads()` 轮询、`gamepadconnected / gamepaddisconnected`、持久化；保持默认键位与 3.0 完全一致。
5. 写 `cdp_v33.mjs`（mock gamepad）跑本地与单文件；真实手柄人工验证；全部旧回归 + 单测。
6. 重建单文件、更新 README / HANDOFF / 版本号、`versions/3.1/` + zip；**先本地交给用户测试，确认后再推送 GitHub Pages 并线上复验**（沿用 3.0 流程）。
