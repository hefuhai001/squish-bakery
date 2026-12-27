# 捏捏烘焙屋 🍞

一个打开就能玩的解压小游戏：在浏览器里揉一揉、按一按、搓一搓，把六只软乎乎的手绘甜点捏到回弹，或者干脆捏碎。

整个项目没有构建步骤，也没有任何第三方依赖——画面全部由 Canvas 2D 实时绘制，音效全部由 Web Audio 实时合成，除了 `public/donation-qr.jpg` 这张赞赏码之外没有任何图片或音频素材。

![捏捏烘焙屋桌面端界面](tests/desktop.png)

## 怎么玩

操作很简单，一根手指（或者鼠标）就够了：

- **轻按回弹**：按住甜点，它会顺着你的手指陷下去；松手后按各自的材质慢慢弹回来，布丁还会晃两下。
- **长按或搓动捏碎**：按住不放，或者来回拖动，甜点会沿着不规则的裂纹一块块裂开，碎屑四处飞溅。
- **多指一起捏**：最多支持 4 个触点同时按压，触屏和鼠标都行。
- **键盘也能玩**：点一下画布让它获得焦点，然后按住空格键揉捏。
- **右上角按钮**：赞赏作者、分享海报、开关音效、把当前甜点恢复原样。
- **分享海报**：点「分享」会生成一张带当前甜点和二维码的海报，可以保存成图片，或者直接调用系统分享；扫码就能打开 [byds.hbox.uno](https://byds.hbox.uno)。

### 捏碎的过程

| 按住，凹陷变形 | 松手，裂纹蔓延 | 继续搓，碎成小块 |
| --- | --- | --- |
| ![按压中的猫咪吐司](tests/pressed.png) | ![出现裂纹的猫咪吐司](tests/broken.png) | ![被捏碎的猫咪吐司](tests/crushed.png) |

## 六种甜点

每一只都有自己的脾气，形状、软硬、碎裂方式和声音都不一样：

| 甜点 | 材质 | 手感 |
| --- | --- | --- |
| 猫咪吐司 | 松软海绵 `foam` | 大范围慢回弹，按下去软绵绵的，声音闷闷的 |
| 草莓蛋糕 | 绵密奶油 `cream` | 陷得深还会拉丝，湿润黏腻，碎的时候奶油会粘连 |
| 可颂面包 | 酥脆千层 `flake` | 浅浅一层脆壳，干爽的沙沙声，碎屑又细又碎 |
| 甜甜圈 | 脆糖软心 `glaze` | 软硬适中，糖衣黏黏地拉着 |
| 焦糖布丁 | 水润果冻 `jelly` | 陷得最深、弹得最欢，松手后还要晃一会儿 |
| 曲奇饼干 | 干脆硬壳 `cookie` | 几乎按不动，一掰就干脆地断开 |

![六种甜点插画](tests/models.png)

这些差异并不是写死在各个地方的：每种甜点的形状、变形参数、碎裂表现和音色，都统一收在 `materials.js` 的材质定义里。

## 分享海报

点一下右上角的「分享」，就会用 Canvas 现画一张海报：当前选中的甜点、名字和材质，再加上指向 [byds.hbox.uno](https://byds.hbox.uno) 的二维码。二维码也是纯 JS 现场生成的，没有调用任何外部服务。

<p>
  <img src="tests/share.png" alt="分享海报" width="300">
  <img src="tests/share-modal.png" alt="分享海报弹窗" width="520">
</p>

## 赞赏作者

点一下右上角的「赞赏」，会弹出微信赞赏码，扫码就能请作者喝杯奶茶。赞赏码是 `public/donation-qr.jpg`，弹窗支持点遮罩或按 Esc 关闭。

<img src="tests/tip-modal.png" alt="赞赏弹窗" width="420">

## 手机上也能捏

页面做了响应式适配，手机竖屏和横屏矮屏都能舒服地玩：

<p>
  <img src="tests/mobile.png" alt="手机竖屏界面" width="260">
  <img src="tests/mobile-crush.png" alt="手机上捏碎草莓蛋糕" width="260">
</p>

## 运行

不需要安装任何东西，直接用浏览器打开 `public/index.html` 就能玩（Chrome、Edge、Safari 等现代浏览器都可以）。

如果想用本地服务器，也很简单：

```bash
# 任选其一
npx serve public
python -m http.server 8000 -d public
```

然后打开 `http://localhost:8000`。

### 用 Docker 一键运行

如果机器上装了 Docker，也可以直接用 nginx 镜像把页面跑起来，不需要构建镜像：

```bash
docker compose up -d
```

`docker-compose.yml` 会把 `nginx.conf` 和整个 `public/` 目录只读挂载进 `nginx:1.30-alpine` 容器，以后往 `public/` 里加文件不用再改配置，改完代码刷新页面就能看到效果。容器只 `expose` 80 端口、不做宿主机端口映射，并接入已有的外部网络 `webnet`（`external: true`，compose 不会创建或删除它），由同一网络里的反向代理转发访问即可。玩完用 `docker compose down` 收工。

> 小提示：浏览器规定用户交互之后才允许播放声音，所以第一次点击或触摸之后音效才会响起来。

## 项目结构

```
public/         纯静态站点根目录，整个目录直接挂载给 nginx
  index.html      页面结构、图标与分享弹窗（内联 SVG）
  style.css       布局与响应式样式（含手机竖屏、横屏矮屏适配）
  materials.js    六种甜点的材质参数、音色配置与 Web Audio 合成
  bakery.js       甜点插画绘制（bake(kind, size) 生成高分辨率画布）
  lighting.js     基于模糊高度场的烘焙光照（pastryLight）
  fracture.js     不规则 Voronoi 碎裂、碎块飞散与碎屑粒子
  game.js         主循环：输入处理、软体变形、音效触发、UI 交互
  qr.js           零依赖二维码生成（字节模式、M 级纠错、版本 1-10）
  share.js        分享海报绘制、保存与系统分享
  tip.js          赞赏弹窗的打开与关闭
  donation-qr.jpg 微信赞赏码
nginx.conf      nginx 站点配置（gzip、静态资源缓存）
docker-compose.yml  一键启动配置：nginx:1.30-alpine 挂载运行，expose 80 并接入 webnet
tests/          基于 Chrome DevTools 协议的自动化检查，以及截图/音频产物
```

## 实现上的一些想法

- **软体变形**：`game.js` 对每个按压点做径向衰减的逆向位移采样，再叠一层随位移变化的高光，让凹陷和挤压看起来更真实；整张画布还会按总压深轻微缩放。
- **碎裂系统**：`fracture.js` 用抖动网格生成共享边界的 Voronoi 单元，飞散距离、旋转和碎屑形态由材质决定。碎块和投影只烘焙一次，之后逐帧复用，所以碎得再多也不卡。
- **烘焙光照**：`lighting.js` 用三种模糊半径构造高度场，在屏幕空间里算漫反射、高光和遮蔽，让每一层甜点都圆润有体积感。
- **二维码与海报**：`qr.js` 自己实现了 Reed-Solomon 纠错、掩码评分和矩阵排布，`share.js` 再把甜点插画、文字和二维码画到 750×1120 的海报画布上，支持下载 PNG 和 Web Share 系统分享。
- **程序化音效**：`materials.js` 用带通滤波噪声加调频包络，合成按压、摩擦、碎裂、松手四类声音。持续摩擦声会跟着手指速度变化；碎裂声每次手势最多响一次，避免"机关枪"式的重复。

## 自动化检查

`tests/check.cjs` 会启动无头 Chrome，模拟桌面端和移动端的交互，检查变形、碎裂、重置和音效触发次数，同时把上面这些截图和音频文件输出到 `tests/` 目录：

```bash
node tests/check.cjs
```

注意：脚本里写死了 Windows 下的 Chrome 路径（`C:/Program Files/Google/Chrome/Application/chrome.exe`），换到其他环境时记得先改一下。运行后会更新 `tests/` 下的 `*.png` 和 `materials.wav`。
