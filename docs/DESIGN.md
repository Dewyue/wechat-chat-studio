# 全局设计说明

本文档说明 **WeChat Chat Studio**（当前版本 `v0.1.6`）的整体产品定位、系统架构、工作台视觉与交互规范、画布与独立批注图层渲染系统、数据与安全边界，以及质量门禁设计。

具体手机截图像素测量表见 [phone-layout.md](phone-layout.md)，版本迭代计划见 [ROADMAP.md](ROADMAP.md)，第三方图标声明见 [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md)。

---

## 1. 产品定位与核心原则

### 1.1 定位

WeChat Chat Studio 是一个**零运行时依赖、纯本地静态运行**的微信风格单聊排版与 PNG 导出工具，用于制作明确标注的原创对话示意与界面原型。

项目不连接微信账号、不发送真实消息、不处理真实支付，与腾讯、微信或 Apple 无隶属关系。

### 1.2 设计原则

1. **工具退后，画布为主角**
   编辑器工作台采用克制的黑白灰中性色板，避免任何高饱和装饰色与画布内的微信绿气泡、红框/批注强调或用户上传图片争夺视觉焦点。
2. **数据规范化与渲染解耦**
   所有状态变更、草稿恢复与外部 JSON 导入必须先经过纯函数 `normalize()` 清洗，再由纯函数 `layout()` 计算几何位置，最后交给 `render()` 与 `drawAnnotations()` 分层绘制到 Canvas。排版逻辑不依赖 DOM，可在 Node.js 中直接单元测试。
3. **正文与批注严格分层**
   蓝字白边、黄笔刷、星星与红色波浪线均作为独立于 `messages` 的批注图层保存和渲染，仅通过消息索引锚定位置，**不改写聊天正文**，支持导入后单独修改文案或移除图层。
4. **显式阻断，不做静默降级**
   - 手机整屏模式下内容超出输入栏时，直接报错并引导切换“内容长图”或删减消息，不静默裁切、不强行缩放字号。
   - 未检测到设备本地苹方字体时，仅展示替代字体预览并禁用 PNG 导出，避免悄悄产出字形不符的成图。
   - 导出尺寸超出安全阈值时主动中止，避免浏览器内存溢出或产出空白图。
5. **本地优先与零外联**
   无后端服务、无 CDN、无外部字体或图片请求。草稿、头像和聊天图片全部留存在当前浏览器本地；导入阶段显式丢弃任何远端 URL 或脚本协议。
6. **合规边界代码化**
   字体零随仓、WeUI 图标 MIT 归属校验、画布底部“情景演绎”强制声明均通过代码与自动化测试/CI 强制约束，而非仅靠人工约定。

---

## 2. 系统架构与模块职责

### 2.1 技术选型

- **运行时**：原生 HTML5 + CSS3 + ES Modules（零 npm 运行时依赖，无需打包器即可直接由静态服务器提供服务）。
- **渲染引擎**：浏览器原生 Canvas 2D API + `Path2D` 矢量图标绘制。
- **构建与检查**：Node.js 20+ 原生 `node:test`、语法检查与脚本工具，支持将多文件源码内联打包为单文件离线 HTML 编辑器。

### 2.2 模块分工与单向数据流

```mermaid
flowchart LR
    UI["index.html / style.css\n工作台壳层与表单控件"] -->|用户输入 / 导入文件| APP["src/app.js\n状态管理 · 防抖队列 · 本地持久化"]
    APP -->|1. 启动探测| FONTS["src/fonts.js\n本机 PingFang SC 探测"]
    APP -->|2. 清洗与校验| LAYOUT["src/layout.js\nnormalize · wrapText · layout"]
    LAYOUT -->|规范化数据 + 几何计划| RENDER["src/render.js\n离屏 Canvas 2D 分层绘制"]
    FONTS -->|fontFamily & 导出门禁| RENDER
    ICONS["src/icons.js\nWeUI SVG 矢量路径"] -->|Path2D 绘制| RENDER
    ANNO["src/annotations.js\n独立批注 / 波浪线图层"] -->|覆盖层绘制| RENDER
    RENDER -->|原子拷贝| CANVAS["预览 Canvas / PNG 导出"]
    APP <-->|自动草稿| LS["localStorage\nwechat-chat-studio:v1"]
```

| 模块 | 职责边界 | 设计要点 |
|---|---|---|
| `index.html` / `style.css` | 工作台语义结构与视觉样式 | 静态 DOM 骨架 + 动态消息/批注列表；三段响应式布局 |
| `src/app.js` | 应用编排、交互事件、持久化与导出 | 通过 `revision` 丢弃过期重绘，通过串行 `pending` 队列保证渲染顺序，通过离屏 `staging` Canvas 原子更新预览 |
| `src/layout.js` | Schema 规范化、文本换行与几何布局 | 纯函数、零 DOM 依赖；统一维护 `sourceGeometry`、`defaults`、`demo`，支持消息后留白 `spaceAfter` 与 `annotations` 清洗 |
| `src/render.js` | 图片预加载与 Canvas 2D 主流程绘制 | 按设计宽 `393px` 与导出倍率 `scale` 缩放绘制；强制像素上限与合规声明 |
| `src/annotations.js` | 独立批注与波浪线装饰层绘制 | 与聊天正文坐标解耦，支持 `caption`（黄笔刷 + 蓝字白边 + 星星）与 `wave`（红色波浪下划线） |
| `src/fonts.js` | 本机字体探测与字体栈定义 | 仅调用 `FontFace` + `local()`，不加载任何外部或随仓字体文件 |
| `src/icons.js` + `assets/weui/` | 聊天界面矢量图标 | 保存未修改的 WeUI Outlined SVG 源文件，同时在 JS 中内联路径以支持离线 Canvas 绘制 |
| `scripts/build-preview.mjs` | 单文件离线编辑器生成 | 内联 CSS、6 个核心 JS 模块与 `THIRD_PARTY_NOTICES.md` 注释，不打包任何字体 |
| `scripts/check-assets.mjs` | 仓库资产合规检查 | 扫描所有 `git ls-files` 跟踪文件，拦截字体文件、压缩包、二进制魔数与字体内嵌/链接 |

---

## 3. 工作台界面设计（Workbench UI）

### 3.1 信息架构与响应式布局

工作台采用“**顶栏全局动作 + 左侧参数与内容编辑 + 右侧所见即所得舞台**”的经典双栏结构：

1. **顶部工具栏（`header`）**
   - 固定高度 `62px`（移动端自适应换行），底部 `1px solid #e9e9e9` 分隔。
   - 左侧展示 `⌘` 符号标识、`Chat Studio` 标题及等宽版本号（移动端隐藏版本号以释放操作空间）。
   - 右侧集中放置项目级动作：`保存项目`（JSON）、`导入`（JSON）与唯一深色主按钮 `导出 PNG`。
2. **左侧编辑栏（`aside`）**
   - 桌面默认宽 `340px`，宽屏（`>= 1450px`）增宽至 `360px`，独立纵向滚动。
   - 按操作频率与职责分为四个区块：
     - **界面设置**：首屏直接暴露最高频的 4 项（画布模式、聊天标题、状态栏时间、导出倍率）；低频微调项（字号、行高、消息间距、气泡最大宽、顶部及输入栏开关、左右头像上传）折叠于原生 `<details>` 面板“排版与头像”中，减少首屏认知负担。
     - **对话内容**：消息条目垂直流式编辑，每条卡片顶部提供轻量工具行（方向选择、上移 `↑`、下移 `↓`、删除、纯文本的“红框”复选框），下方为自适应高度文本框或图片文件选择器；底部提供“添加时间”“添加图片”快捷入口。
     - **批注图层（`#annotationLayers`）**：独立列出项目中的批注与波浪线图层（标注对应消息序号），支持直接修改 `caption` 批注文案或逐项“移除图层”，不触碰聊天正文。
     - **底部说明区**：明确提示草稿仅存当前浏览器、建议保存项目文件及保留原创标识。
3. **右侧预览舞台（`article`）**
   - 顶条 `preview-head`（高 `45px`）左侧显示“预览”，右侧等宽字体实时回显最终导出像素尺寸（如 `1179 × 2566px`）；排版异常时显示“排版待调整”。
   - 中央 `.stage` 采用浅灰底（`#f5f5f5`）居中承托 Canvas；Canvas 始终以 `393px` 逻辑设计宽展示（小屏自动 `max-width: 100%`），配合 `1px` 细边框与极轻投影界定画布边缘。
   - 底部双状态栏：`#fontStatus` 持续报告苹方字体检测结果，`#status` 反馈自动保存、导出结果或错误提示；两者均设置 `role="status"` 以兼容屏幕阅读器实时播报。
4. **移动端适配（`<= 760px`）**
   - 主区由 Grid 双栏切换为纵向 Flex，预览舞台通过 `order: -1` 置顶（高度 `65dvh`，最小 `350px`），下方为完整编辑区，确保小屏下仍可即时看到画布变化。

### 3.2 工作台视觉 Token

#### 色彩规范

| 语义角色 | 色值 | 用途 |
|---|---|---|
| 主背景 / 输入框底 | `#ffffff` | 顶栏、表单控件、次级按钮 |
| 侧栏 / 状态条底 | `#fafafa` | 左侧编辑栏、`#fontStatus`、`#status` |
| 预览顶条底 | `#fcfcfc` | `.preview-head` |
| 预览舞台底 | `#f5f5f5` | `.stage` 画布托底、按钮悬停态 |
| 分割线 | `#e9e9e9` / `#e5e5e5` | 区域边界、消息与批注卡片分隔 |
| 控件描边 | `#dedede` / `#e3e3e3` | 按钮、输入框、Canvas 边框 |
| 主文字 / 主按钮 | `#202020` | 页面主色、`导出 PNG` 按钮底色（悬停 `#3a3a3a`） |
| 常规正文 / 标题 | `#262626` / `#333333` / `#444444` | 输入值、按钮文字、分组标题 `h2` |
| 次要标签 | `#747474` / `#777777` | 表单标签、`summary`、字体状态栏 |
| 弱提示 / 元信息 | `#888888` / `#929292` / `#999999` / `#9a9a9a` | 尺寸数值、提示文案、版本号、状态条 |
| 键盘焦点环 | `#777777` | `:focus-visible` 统一 `2px solid` 外扩 `2px` |

#### 排版与控件规范

- **界面字体**：系统无衬线栈 `-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", sans-serif`，禁用 `font-synthesis` 避免伪粗体/伪斜体失真；版本号与像素尺寸使用 `ui-monospace, SFMono-Regular, monospace`。
- **字号阶梯**：基准 `13px`；产品名 `14px (600)`；分区标题 `12px (600)`；按钮与消息文本域 `12px`；表单标签/说明/状态条 `11px`；底部次级状态 `10px`。
- **控件几何**：表单与常规按钮最小高度 `32px–33px`，圆角 `6px–7px`；消息行内微型工具按钮最小高度 `25px`，默认无边框、悬停显现 `#ededed` 底色；禁用态统一 `opacity: 0.4`。

---

## 4. 画布视觉与排版系统（Canvas Design System）

### 4.1 坐标系与双画布模式

画布内部全部基于**逻辑设计宽 `393px`** 计算，再按导出倍率 `scale`（`1×` / `2×` / `3×` / `4×`，对应宽度 `393 / 786 / 1179 / 1572px`）通过 `ctx.scale(scale, scale)` 矢量绘制，保证文字、气泡圆角、WeUI 图标与批注笔刷在任意倍率下保持锐利。

| 模式 | 高度计算规则 | 底部输入栏位置 `composerTop` | 适用场景 |
|---|---|---|---|
| **手机整屏（`phone`）** | 按 `941×2048` 实测比例固定：`393 × 2048 / 941 ≈ 855.3px`（3× 导出精确为 `1179×2566px`） | `height - 393 × (2048 - 1837) / 941 ≈ 767.2px`（关闭 chrome 时为 `height - 32`） | 需要完整手机屏比例的示意截图；消息少时自然留白，超出则报错提示 |
| **内容长图（`long`）** | 随消息流向下动态伸展：`Math.ceil(y + (chrome ? 88 : 32))` | `height - 88`（关闭 chrome 时为 `height - 32`） | 多轮长对话完整展示 |

### 4.2 画布色彩规范

| 画布元素 | 色值 | 说明 |
|---|---|---|
| 聊天背景 | `#eeeeee` | `settings.background` 默认值 |
| 左侧气泡 | `#ffffff` | 固定白色，带左侧三角尾巴 |
| 右侧气泡 | `#95ed69` | `settings.green` 默认值，带右侧三角尾巴 |
| 正文 / 顶栏 / 图标 | `#111111` | WeUI 图标保留源 SVG 的 `0.9` 透明度 |
| 默认头像占位 | `#bdbdbd` | 未上传头像时填充中性灰圆角矩形 |
| 时间提示文字 | `#999999` | `12px` 水平居中 |
| 顶栏底部分割线 | `#dddddd` | `y = 96` 横贯全宽 |
| 底部输入区底色 | `#f7f7f7` | 输入框填充 `#ffffff`，提示语 `#bbbbbb` |
| 红框强调 / 红色波浪线 | `#ce343b` | 红框 `1.4px` 外扩 `2px` 圆角 `5px`；波浪线 `1.3px` 圆端正弦线 |
| 独立批注文字与描边 | `#039bd4` / `#ffffff` | `900` 特粗蓝字（支持 `\n` 多行）配 `4.5px` 圆形连接白边 |
| 独立批注笔刷与星星 | `#ffd45c` / `#ffd053` | 斜向主笔刷（`12px`）+ 3 道叠笔细节（`0.65` 透明度）+ 右上角四角星 |
| 合规声明文字 | `#666666` | `11px` 居中固定绘制于画布底端 `height - 15` |

### 4.3 画布绘制层级（Z-Order）

`src/render.js` 严格按以下 6 层自底向上绘制：

1. **背景层**：整幅填充 `settings.background`。
2. **顶部系统与导航层**（`chrome === true` 时绘制）：
   - 顶部状态栏（`y = 31`）：左侧时间 `17px / 500`，右侧信号/网络/电量字符近似绘制。
   - 导航栏（`y = 62–96`）：左 WeUI `back` 图标、居中聊天标题 `17px / 500`、右 WeUI `more` 图标、`y = 96` 细分割线。
3. **消息内容层**（`chrome` 开启时起始 `y = 110`，关闭时 `y = 16`）：
   - **时间提示**：高度 `35px`、上偏移 `8px`、推进 `51px`，居中绘制浅灰小字。
   - **头像**：`40.1 × 40.1px`，圆角 `4.5px` 裁剪；上传图片采用居中 `cover` 等比裁切，防止变形。
   - **文字气泡**：左右严格镜像对称，距画布边缘 `margin = 11.7px`，头像与气泡间距 `gap = 11.7px`；气泡圆角 `4.5px`，外侧 `y + 13` 至 `y + 23` 绘制 `5px` 宽三角尾巴；正文左内边距 `paddingX = 11.7px`，逐行垂直居中对齐 `lineHeight`。开启“红框”时叠加外扩描边。若消息设置了 `spaceAfter`，在常规 `messageGap` 后追加垂直留白以承托批注。
   - **图片消息**：按原图宽高比等比缩放，约束在 `imageWidth`（`72–220px`，默认 `220px`）× `500px` 设计像素内（不放大超小图）；未上传时渲染 `220 × 180` 灰色圆角占位提示。
4. **底部输入栏层**（`chrome === true` 时绘制）：
   - 位于 `composerTop`，高 `88px`，含白底圆角输入框（`x = 47, w = 260, h = 38, r = 8`）与 WeUI `voice`、`sticker`、`add2` 三个图标。
5. **独立批注图层（`drawAnnotations`）**：
   - 覆盖绘制在消息与输入栏之上，按 `after` 索引锚定对应消息行：
     - `wave`：按目标行 `line` 的字符起止区间（`start`、`length`）实时测量文字宽度，在字符基线下方绘制正弦波浪下划线（振幅 `1.4px`，周期系数 `3.3`）。
     - `caption`：在锚定消息的 `offset` 偏移处（支持负值以停靠在短消息或小图旁空白区，并支持 `\n` 多行）绘制斜向黄笔刷底纹、蓝字白边特粗说明及右上角四角星，横向自动限宽防止超出画布左右边界。
6. **合规标识层（不可关闭）**：
   - 始终位于 `y = height - 15` 居中绘制“情景演绎 · 原创对话示意，非真实学员反馈”，不提供隐藏开关。

### 4.4 字体与中文排版规则

- **本机苹方优先策略（`src/fonts.js`）**
  - 按 `PingFangSC-Regular` → `PingFang SC Regular` → `PingFang SC` 尝试通过 `FontFace` + `local()` 加载常规体（`weight: 400`），成功注册为内部别名 `ChatStudioPingFang` 后置于字体栈首位，确保 Canvas 测量与实际渲染一致。
  - 回退栈为 `"PingFang SC", -apple-system, BlinkMacSystemFont, "Noto Sans CJK SC", sans-serif`；未命中本地苹方时 `available = false`，工作台提示使用替代字体预览并锁定导出按钮。
- **中文断行与避头尾规则（`wrapText`）**
  - 按 `\n` 保留用户手动换行；使用 `Array.from()` 按 Unicode 码点遍历，避免 Emoji 或代理对被拆断。
  - 当新字符导致行宽超过 `maxBubble - 2 × paddingX` 时触发软换行，并执行两项中文排版微调：
    - **避头**：若行首候选字符为收尾标点（`，。！？；：、）》」』】”’…～％%!?;:,.)`），将前一行末字符携带至下一行，避免标点孤立出现在行首。
    - **避尾**：若截断后前一行末字符为开括号或左引号（`（《「『【“‘(`），顺带携至下一行，避免开符号孤立在行尾。
- **单字与多行尺寸自适应**
  - 气泡宽取 `max(fontSize, 最长行实测宽) + 2 × paddingX`，单字消息自然紧凑包裹。
  - 气泡高取 `max(avatar, 行数 × lineHeight + 2 × paddingY)`，单行时与头像高度 `40.1px` 齐平，多行时向下平滑延展。

---

## 5. 数据模型、安全边界与状态管理

### 5.1 项目 JSON Schema（`version: 1`）

```json
{
  "version": 1,
  "settings": {
    "canvasMode": "phone",
    "width": 393,
    "avatar": 40.1,
    "margin": 11.7,
    "gap": 11.7,
    "messageGap": 16.7,
    "fontSize": 16.5,
    "lineHeight": 23.1,
    "paddingX": 11.7,
    "paddingY": 8.5,
    "maxBubble": 275,
    "background": "#eeeeee",
    "green": "#95ed69",
    "title": "备考答疑",
    "time": "9:23",
    "scale": 3,
    "chrome": true
  },
  "avatars": {
    "left": "data:image/png;base64,...",
    "right": "data:image/png;base64,..."
  },
  "annotations": [
    {
      "type": "caption",
      "after": 0,
      "text": "单独图层",
      "x": 70,
      "offset": 12,
      "size": 22,
      "line": 0,
      "start": 0,
      "length": 10
    }
  ],
  "messages": [
    {
      "side": "left",
      "type": "text",
      "text": "消息内容",
      "image": null,
      "highlight": false,
      "spaceAfter": 0,
      "imageWidth": 220
    }
  ]
}
```

### 5.2 输入校验与安全边界

所有数据入口（自动草稿、UI 变更、外部 JSON 导入）均经过 `normalize()` 与上传校验：

| 字段 / 维度 | 约束规则 | 设计目的 |
|---|---|---|
| `messages` 数量 | `<= 100` 条，非法结构直接抛错 | 防止异常文件拖垮排版与 Canvas 内存 |
| `spaceAfter` / `imageWidth` | `spaceAfter` 限 `0–120`（默认 `0`）；`imageWidth` 限 `72–220`（默认 `220`） | 为独立批注预留可控间距，并支持贴纸/配图小宽显示 |
| `annotations` 数量与范围 | 最多 `30` 条；`type` 限 `caption` / `wave`；`after` 限 `0–99`；`text` 截断 `36` 字符（支持多行）；`x` 限 `12–350`；`offset` 限 `-120–100`；`size` 限 `14–34`；`line`/`start` 限 `0–100`、`length` 限 `1–100` | 防止恶意或异常批注越界遮挡画布或导致绘制异常，同时支持短消息/图片旁自由定位与大号多行批注 |
| `fontSize` / `lineHeight` | `12–24` / `18–36`（越界自动 `clamp`） | 保证可读性与气泡基本比例 |
| `messageGap` / `maxBubble` | `4–40` / `160–285`（越界自动 `clamp`） | 防止气泡越过对侧头像区 |
| `scale` | `1–4`（越界自动 `clamp`） | 控制导出倍率范围 |
| 基准几何参数 | `width`、`avatar`、`margin`、`gap`、`paddingX`、`paddingY` 强制重置为默认值 | 防止外部 JSON 篡改基准坐标系 |
| `background` / `green` | 严格匹配 6 位十六进制色值，否则回退默认 | 防止非法颜色导致渲染异常 |
| `title` / `time` / `text` | 截断至 `40` / `10` / `3000` 字符 | 防止超长文本破坏界面与性能 |
| 图片与头像资源 | 上传仅允许 PNG / JPEG / WebP 且 `<= 5MB`；JSON 中仅允许对应图片 Base64 Data URI 且长度 `< 8×10^6`；导入 JSON 文件 `<= 30MB` | 拦截远端图片 URL、`javascript:` 协议与超大载荷，防止 SSRF/XSS/内存耗尽 |
| 整屏溢出与导出分辨率 | `contentBottom + 12 > composerTop` 抛错；`height × scale > 30,000` 或总像素 `> 60,000,000` 抛错 | 杜绝静默裁切与浏览器 Canvas 渲染崩溃 |

### 5.3 并发渲染与持久化策略

- **无竞态重绘**：每次输入递增 `revision`，并挂载到串行 Promise 链 `pending` 上；异步加载图片或字体完成后若 `version !== revision` 直接跳过，避免慢任务覆盖新输入。
- **双缓冲离屏绘制**：先在离屏 `staging` Canvas 完整绘制，确认未溢出且未报错后，再一次性拷贝到页面可见 `#preview` Canvas，避免出错时清空或留下残影。
- **导出一致性**：点击“导出 PNG”后先 `await pending` 等待最新一帧渲染落地，再验证 `fontAvailable` 并调用 `canvas.toBlob(..., 'image/png')`。
- **草稿持久化**：每次成功重绘后自动写入 `localStorage['wechat-chat-studio:v1']`；草稿损坏时回退内置 `demo`，超出浏览器存储配额时保留画布并提示用户手动保存 JSON。

---

## 6. 资产合规与自动化质量门禁

### 6.1 WeUI 图标集成策略

- 上游来源：`weui/weui-icon`（`1.0.2`，MIT 许可），仅纳入未修改的 6 个 Outlined SVG（`back`、`more`、`voice`、`sticker`、`add2`、`keyboard`）存于 `assets/weui/`。
- `src/icons.js` 内联对应的 `width`、`height`、路径 `d`、`fill-rule` 与 `opacity`，使离线 Canvas 与单文件 HTML 无需异步请求 SVG 即可高保真绘制。
- `test/icons.test.js` 自动比对 `src/icons.js` 与 `assets/weui/*.svg`，防止手工同步漂移。

### 6.2 字体零随仓防线

三层机制共同防止任何字体文件或压缩包进入仓库：

1. `.gitignore` 排除常见字体与压缩包扩展名；
2. `scripts/check-assets.mjs` 遍历全部已跟踪文件，检测文件名后缀、字体二进制魔数（TTF/OTF/TTC/WOFF/WOFF2）、字体或二进制 Base64 Data URI 及 CSS `url()` 字体文件引用；
3. `.github/workflows/check.yml` 在每次 `push` 与 `pull_request` 上强制执行以下 3 项门禁：
   - `npm test`：覆盖布局对称性、中文避头尾换行、整屏/长图比例与溢出、图片等比缩放、独立批注与留白保留、输入安全清洗、Canvas 合规标识渲染、本地字体探测成功/失败分支、WeUI SVG 路径一致性；
   - `npm run check`：校验全部 `src/*.js`（含 `src/annotations.js`）语法；
   - `npm run check:assets`：校验仓库资产合规。

---

## 7. 当前限制与演进设计约束

### 7.1 当前设计边界（v0.1.6）

- 仅支持单聊布局，暂不支持群聊昵称行与系统通知条扩展样式。
- 独立批注图层目前已支持导入、文案编辑与单层移除，画布内交互式拖拽定位与新增批注控件仍待后续补齐。
- 顶部 iOS 状态栏为字符近似绘制，不代表精确复刻特定 iOS 版本。
- 多行行高（默认 `1.4×`）与最大气泡宽（设计宽 `70%`）目前为建议值，仍待更多真实多行截图校准。
- 不同操作系统与浏览器对彩色 Emoji 的字形渲染存在原生差异。

### 7.2 后续演进的架构约束

结合 [ROADMAP.md](ROADMAP.md)，后续功能扩展应保持以下设计边界：

- **批注交互增强**：继续沿用 `project.annotations` 独立数组与 `src/annotations.js` 独立绘制层，新增创建/拖拽能力时确保**永远不污染 `messages` 正文数据**。
- **多品牌主题配置**：应以独立配置预设注入 `settings`（如主色、Logo、授权 IP 贴纸），保持 `layout.js` / `render.js` 核心引擎品牌中立。
- **群聊与分页导出**：通过扩展消息对象可选字段（如 `senderName`）与分页切片器实现，保持向后兼容 `version: 1` 项目文件。
