# WeUI 设计规范（对齐 weui 2.6.x）

本文件说明 `weui-uniapp-design` 所用 WeUI 设计体系的取值与用法。数值取自 `weui/dist/style/weui.css` 的 CSS 变量与组件规则，可作为设计稿与代码评审的对照标准。

## 适用范围

| 章节 | 内容 | 是否与组件库相关 |
| --- | --- | --- |
| §1–§4、§7 | 色彩、排版、间距、圆角、样式自定义 | 相关，直接对应 `--weui-*` 变量 |
| §5 | 微信小程序平台规则（设计稿、导航栏、TabBar、可点区域） | 无关，小程序端通用规范 |
| §6 | 组件选型与页面结构 | 相关，映射到具体组件 |
| §8 | 评审自检清单 | 通用 |

---

## 一、色彩

### 1.1 品牌与链接

| 用途 | 色值 | CSS 变量 | 说明 |
| --- | --- | --- | --- |
| 品牌绿 | `#07C160` | `--weui-BRAND` | 主操作、选中态、TabBar 激活 |
| 文本绿 | `#06AE56` | `--weui-TEXTGREEN` | 绿色文字（如「已通过」） |
| 链接蓝灰 | `#576B95` | `--weui-LINK` | 文字链接；暗色为 `#7D90A9` |

> 常见误区：WeUI 2.x 的链接色**不是绿色**。把 `#06AE56` 当作 `--weui-LINK` 会让链接与「成功」语义混淆。

### 1.2 功能色

| 语义 | 色值 | CSS 变量 | 使用场景 |
| --- | --- | --- | --- |
| 红 / 危险 | `#FA5151` | `--weui-RED` | 删除、错误、必填校验 |
| 橙红 | `#FF6146` | `--weui-ORANGERED` | 强提醒（慎用） |
| 橙 | `#FA9D3B` | `--weui-ORANGE` | 待处理、需注意但不危险 |
| 黄 | `#FFC300` | `--weui-YELLOW` | 状态标记、警示徽标 |
| 绿 / 成功 | `#91D300` | `--weui-GREEN` | 成功、已完成 |
| 浅绿 | `#95EC69` | `--weui-LIGHTGREEN` | 消息气泡等弱提示 |
| 蓝 / 信息 | `#10AEFF` | `--weui-BLUE` | 信息提示 |
| 靛蓝 | `#1485EE` | `--weui-INDIGO` | 次级信息 |
| 紫 | `#6467F0` | `--weui-PURPLE` | 特殊强调 |

规则：

- 红色只表达错误与删除，不用于促销、折扣、强调。
- 橙色表达「需关注」，黄色表达「状态标记」，两者不要互换。
- 成功状态用 `--weui-GREEN`；品牌识别（按钮、开关、选中）用 `--weui-BRAND`。

### 1.3 前景色（文字与分割线）

| 级别 | 亮色值 | 暗色值 | CSS 变量 | 用途 |
| --- | --- | --- | --- | --- |
| FG-0 | `rgba(0,0,0,0.9)` | `rgba(255,255,255,0.8)` | `--weui-FG-0` | 主文字、标题 |
| FG-1 | `rgba(0,0,0,0.55)` | `rgba(255,255,255,0.5)` | `--weui-FG-1` | 描述、次要文字 |
| FG-2 | `rgba(0,0,0,0.3)` | `rgba(255,255,255,0.3)` | `--weui-FG-2` | 占位、弱提示 |
| FG-3 | `rgba(0,0,0,0.1)` | `rgba(255,255,255,0.1)` | `--weui-FG-3` | 分割线、禁用边框 |
| FG-4 | `rgba(0,0,0,0.15)` | `rgba(255,255,255,0.15)` | `--weui-FG-4` | 按下态背景 |
| FG-5 | `rgba(0,0,0,0.05)` | `rgba(255,255,255,0.1)` | `--weui-FG-5` | 极浅底色 |

### 1.4 背景色

| 级别 | 亮色值 | 暗色值 | CSS 变量 | 用途 |
| --- | --- | --- | --- | --- |
| BG-0 | `#EDEDED` | `#111111` | `--weui-BG-0` | 页面底色 |
| BG-1 | `#F7F7F7` | `#1E1E1E` | `--weui-BG-1` | 次级背景、TabBar、ActionSheet |
| BG-2 | `#FFFFFF` | `#191919` | `--weui-BG-2` | 卡片、列表、弹窗 |
| BG-3 | `#F7F7F7` | `#202020` | `--weui-BG-3` | 灰底块、表单提示区 |
| BG-4 | `#4C4C4C` | `#404040` | `--weui-BG-4` | 深色浮层 |
| BG-5 | `#FFFFFF` | `#2C2C2C` | `--weui-BG-5` | 反色块 |

层次约定：页面 `BG-0` → 列表/卡片 `BG-2` → 分组内嵌 `BG-3`。不要用纯黑纯白硬编码，暗色模式下会失效。

### 1.5 暗色模式

WeUI 为同名变量提供亮/暗两套值，通过属性或系统偏好切换：

- 亮色：`body` / `.wx-root` 上的默认变量；
- 暗色：`body[data-weui-theme="dark"]`，以及 `@media (prefers-color-scheme: dark)` 下的 `body:not([data-weui-theme="light"])`；
- 遮罩：`--weui-OVERLAY` 亮色 `rgba(0,0,0,0.5)`，暗色 `rgba(0,0,0,0.8)`。

接入方式：

- **跟随系统**：不写任何代码。`weui.css` 已含 `@media (prefers-color-scheme: dark)`，系统切换时变量自动生效。
- **应用内手动切换**：在根节点写 `data-weui-theme`。属性值只需 `dark` 或 `light`，变量由 WeUI 提供，业务无需重复声明颜色。

```ts
// 切换暗色：设置属性即可
document.body.dataset.weuiTheme = 'dark'
// 恢复跟随系统：移除属性（不要设成 'system'）
delete document.body.dataset.weuiTheme
```

小程序没有 `document`，用 `page` 元素承载同一属性；`page` 上无法直接写属性时，改为在 `page` 选择器内覆盖变量（见 §7.3）。

规则：

1. 业务样式只用 `--weui-*` 变量，不写死 `#fff` / `#000` / `#333` 之类的中性色。
2. 自定义主题时同时给出亮暗两套值，且保持对比度：正文与背景对比 ≥ 4.5:1。
3. 不要用 `filter: invert()` 之类的方式「伪造」暗色，图标与图片会失真。
4. 小程序端变量来自基础样式或扩展库，覆盖时写在 `page` 级样式中，并确认优先级高于库样式。

---

## 二、排版

### 2.1 字体族

```css
font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
  "Helvetica Neue", Arial, sans-serif;
```

WeUI 基础样式已设置字体栈，业务不要逐组件覆盖；需要等宽数字时局部加 `font-variant-numeric: tabular-nums`。

### 2.2 字号

| 用途 | 字号 | 行高 | 依据 |
| --- | --- | --- | --- |
| 列表主文字 / 正文 / 按钮 | `17px` | `1.4117` | `.weui-cell`、`.weui-btn` |
| 分组标题 / 描述 / 提示 | `14px` | `1.4` | `.weui-cells__title`、`.weui-cells__tips` |
| 中等按钮、`xmini` 按钮 | `14px` | — | `.weui-btn_medium`、`.weui-btn_xmini` |
| 徽标数字 | `12px` | `1.2` | `.weui-badge` |
| TabBar 图标 | `10px` 基准（`2.8em`） | — | `.weui-tabbar__icon` |

规则：

- 正文不小于 `14px`，辅助信息不小于 `12px`；小于 `12px` 仅用于角标。
- 占位文字与输入内容同字号（`17px`），靠 `FG-2` 区分层级，不要靠缩小字号。
- 一屏内字号层级不超过 3 级。

### 2.3 字重

| 字重 | 数值 | 用途 |
| --- | --- | --- |
| Regular | 400 | 正文、描述、表单标签 |
| Medium | 500 | 按钮、标题、强调数字 |

WeUI 不使用 700；需要更强层级时用字号或颜色区分。

---

## 三、间距

| 间距 | 值 | 典型用途 |
| --- | --- | --- |
| 基础单位 | `4px` | 图标与文字、紧凑元素 |
| 小 | `8px` | 列表组间距（`.weui-cells` 的 `margin-top`） |
| 中 | `16px` | Cell 内边距（`.weui-cell` 的 `padding`）、页面左右留白 |
| 大 | `24px` | 区块间距、按钮上下留白 |

约定：

- 页面左右留白 `16px` 起；表单页主按钮与上方内容间距 `24px`。
- 同类列表连续排列时，组间距用 `8px`，不要手动叠加 margin。
- 不要出现 `13px`、`18px` 这类非 4 倍数间距。

### 组件关键尺寸（取自基础样式）

| 元素 | 尺寸 | 说明 |
| --- | --- | --- |
| Button（`default`） | 高 `48px` | `padding: 12px 24px` + `17px` 文字 |
| Button（`medium`） | 高 `40px` | `--weui-BTN-HEIGHT-MEDIUM` |
| Button（`xmini`） | 高 `28px`，圆角 `4px` | `padding: 4px 12px` |
| Cell（单行） | 约 `56px` | `padding: 16px` + `17px` 文字 |
| Switch | `52px × 32px`，圆角 `16px` | 原生 `switch` 在两端可能略有差异 |
| Badge | 圆角 `18px`，字号 `12px` | 胶囊形 |
| Dialog | 圆角 `12px`，左右距 `16px` | — |
| Toast | 圆角 `8px`，`padding: 28px 20px` | — |
| SearchBar | `padding: 10px 12px` | 高度由输入框决定 |
| Navbar item | `padding: 16px 0` + 顶部安全区 | 高度随安全区变化 |
| TabBar item | `padding: 8px 0` + 底部安全区 | 高度随安全区变化 |

> 导航栏与标签栏没有固定像素高度，均叠加安全区。设计稿标注固定高度时，需要在真机验证。

---

## 四、圆角

| 圆角 | 来源 | 用途 |
| --- | --- | --- |
| `2px` | 进度条 | 细条端点 |
| `4px` | `.weui-btn_xmini`、输入类 | 小按钮、输入框 |
| `8px` | `.weui-btn`、`.weui-toast` | 标准按钮、轻提示 |
| `12px` | `.weui-dialog` | 对话框 |
| `16px` | `.weui-switch` | 开关、半屏弹窗顶部 |
| `18px` | `.weui-badge` | 胶囊徽标 |

规则：同一屏内圆角不超过 3 种；不要给按钮加 `20px+` 圆角，会脱离 WeUI 的克制风格。

---

## 五、微信小程序平台规则

以下是微信平台通用约束，与组件库无关；H5 端不必遵循。

| 项 | 规则 |
| --- | --- |
| 设计稿 | 常见交付宽 `750px`（`@2x`）。`750rpx` 恒等于屏幕宽度，不是固定像素：375pt 屏上 `1rpx = 0.5px`，414pt 屏上约 `0.552px`。组件库与 `weui.css` 全部使用 `px`，rpx 只用于设计稿换算 |
| 导航栏 | 标题居中；左侧返回，右侧最多一个操作；不要自定义复杂布局 |
| TabBar | 2–5 个；图标 `24px` 双态；文字 `10px`；Tab 之间不跨路由栈跳转 |
| 可点区域 | 不小于 `44px`；Cell 自然满足约 `56px` |
| 安全区 | 底部固定元素使用 `env(safe-area-inset-bottom)`；Navbar/TabBar 已内置 |
| 字号 | 不小于 `12px`，避免系统字体放大后溢出 |
| 加载与空态 | 首屏加载用 `Loading`/`Loadmore`；空态与错误态用 `Msg` 或 `weui-msg` 结构 |

---

## 六、组件选型

| 场景 | 推荐组合 |
| --- | --- |
| 设置 / 个人中心 | `Cells` + `Cell`（`access` / `switch` / `value`） |
| 登录 / 注册 | `Form` + `CellGroup(form)` + `Cells` + `Cell` + `Input` + `Agree` + `Button` |
| 信息采集表单 | 同上，多行用 `Textarea`，选项用 `CheckboxGroup` / `RadioGroup`，日期/地区用 `Picker` |
| 列表页 | `Cells` + `Cell`（含 `MediaBox` 用于图文）；分页用 `Loadmore` |
| 详情页 | `Preview`（键值信息）+ `Panel`（图文）+ 底部 `Button` |
| 结果页 | `Msg`（成功 / 失败 / 无权限）+ `Button` |
| 二次确认 | `Dialog.confirm()`；表单内联提示用 `Toptips` |
| 轻反馈 | `Toast`（成功 / 加载 / 警告）；页面级错误用 `Toptips` |
| 底部选择 | `Actionsheet`（文字项）/ `Picker`（滚动列） |
| 复杂说明 / 分享 | `HalfScreenDialog` |
| 图片查看 | `Gallery`（多图请配合 `uni.previewImage` 或自行切换 `src`） |

选择原则：

1. 能用 Cell 表达的信息不要用 Card 自绘。
2. 一屏只有一个主按钮（`type="primary"` + `display="block"`）。
3. 弹层层级从轻到重：`Toast` → `Toptips` → `Dialog` → `Actionsheet` → `HalfScreenDialog`。
4. 同级操作超过 3 个时改用 `Actionsheet`，不要堆按钮。

---

## 七、样式自定义

### 7.1 定制锚点

| 方式 | 作用位置 | 适用 |
| --- | --- | --- |
| `ext-class` | 组件主视觉/交互锚点 | 常规微调 |
| 原生 `style` | 同上（内联） | 一次性尺寸、间距 |
| `wrapper-class` | 外层包装/遮罩 | 仅 clearable Input、swipe Cell、Actionsheet、Dialog、HalfScreenDialog、Picker、Toast |
| 全局 `.weui-*` 覆盖 | 所有同类组件 | 主题级统一调整 |

```vue
<weui-button type="primary" ext-class="submit-btn">提交</weui-button>
<weui-cell title="姓名" ext-class="profile-cell" />
```

```css
.submit-btn {
  border-radius: 8px;
  height: 48px;
}
.profile-cell {
  background: var(--weui-BG-2);
}
```

### 7.2 覆盖原则

| 做法 | 建议 | 原因 |
| --- | --- | --- |
| `ext-class` 追加业务 class | 推荐 | 不依赖内部结构 |
| 覆盖 `--weui-*` 变量 | 推荐（主题级） | 影响面可控、天然支持暗色 |
| 全局覆盖 `.weui-*` | 谨慎 | 会影响所有使用该类的组件 |
| 修改 `node_modules/weui` | 禁止 | 升级即丢失 |
| 修改产物目录 / `_internal/` | 禁止 | 重新构建即丢失 |
| `!important` | 仅覆盖第三方时 | 破坏层叠关系 |
| `:deep()` 深层选择器 | 谨慎 | 依赖内部 DOM，升级易碎 |

### 7.3 主题变量覆盖

```css
/* 纯 Vue 3 / H5 */
:root {
  --weui-BRAND: #1AAD19;
  --weui-LINK: #576B95;
}

/* uni-app 小程序：写在应用级样式，作用于 page */
page {
  --weui-BRAND: #1AAD19;
}
```

修改品牌色后需要回归：按钮、开关、TabBar 激活态、选中态、链接文字。

---

## 八、评审自检清单

设计稿或代码提交前逐条确认：

- [ ] 颜色全部来自 `--weui-*` 变量，没有硬编码中性色。
- [ ] 一屏只有一个主按钮；危险操作使用 `warn` 且二次确认。
- [ ] 文字层级清晰：主文 FG-0、说明 FG-1、占位 FG-2。
- [ ] 间距为 4 的倍数，列表组间距 8，页面留白 ≥ 16。
- [ ] 圆角只用 4 / 8 / 12 / 16 / 18。
- [ ] 可点区域 ≥ 44px；列表项用 Cell 而非自绘 div。
- [ ] 加载态、空态、错误态齐全。
- [ ] 弹层有宿主、`v-model:visible` 正确、遮罩可关闭符合预期。
- [ ] 暗色模式下检查一遍：背景、文字、分割线、遮罩。
- [ ] 小程序真机检查安全区与键盘弹起布局。
