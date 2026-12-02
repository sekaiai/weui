# 接入、入口与平台差异

本文件解决「怎么装、从哪引、为什么这样写、出错怎么查」。组件逐个的 API 见 `components-*.md`。

## 1. 环境要求

| 项 | 要求 | 说明 |
| --- | --- | --- |
| Node.js | 18+ | 构建与产物解析 |
| Vue | 3.4+ | `peerDependencies` |
| uni-app | Vue 3 编译器版本 | 不支持 Vue 2 版 uni-app |
| Sass | 用到部分组件时需要 | `button`、`cell`、`checkbox`、`form`、`gallery`、`half-screen-dialog`、`input`、`media-box`、`searchbar`、`slideview`、`uploader` 这 11 个组件用 `<style lang="scss">`，缺 `sass` 会编译失败；只用其余组件不受影响 |
| weui | 随依赖自动安装 | `weui` 为基础样式包，不要手动锁旧版本 |

```bash
pnpm add weui-uniapp-design
```

## 2. 入口矩阵

组件库对外暴露多个子路径，用途不同，不要混用。

| 入口 | 产物形态 | 适用场景 | 是否自带补充样式 |
| --- | --- | --- | --- |
| `weui-uniapp-design` | 预打包 ESM | 纯 Vue 3 项目（Vite / Nuxt / SPA / VitePress） | 是（静态 CSS import） |
| `weui-uniapp-design/vue` | 同上，语义别名 | 同上，希望显式表达「Vue 产物」时 | 是 |
| `weui-uniapp-design/ssr` | 无 CSS 的 ESM | Node 直接加载、SSR 自行管理样式 | 否 |
| `weui-uniapp-design/index.css` | 组件补充样式 | 使用 `/ssr` 或自行控制加载顺序时显式引入 | — |
| `weui-uniapp-design/uni-app` | TS 入口 | uni-app 中导入命令式 API（`Dialog` / `Toast` / `Picker` 等） | 否（随 SFC 编译） |
| `weui-uniapp-design/uni-app/*.vue` | 扁平 SFC | uni-app easycom 规则 | 是（SFC 内 `<style>`） |
| `weui-uniapp-design/dist/uni-app/*` | 原始产物路径 | 兼容旧配置或需要拷贝产物的场景 | 是 |

选择规则：

- uni-app 页面 **只** 使用 `/uni-app/*.vue` 与 `/uni-app`，不要 import 根入口或 `/ssr`（会引入 Vue 3 预打包产物，与 easycom 组件产生两份运行时）。
- 纯 Vue 3 项目用根入口；Node / SSR 环境用 `/ssr`。
- 把产物复制到本地项目时，easycom 指向 `@/components/weui/$1.vue`，并复制整个产物目录（含 `.ts` 依赖文件）。

## 3. uni-app 接入三步

### 3.1 配置 easycom（`pages.json`）

```json
{
  "easycom": {
    "autoscan": true,
    "custom": {
      "^weui-(.*)": "weui-uniapp-design/uni-app/$1.vue"
    }
  }
}
```

`autoscan` 保持开启，便于项目自身组件仍被扫描。规则只需一条，标签名即 `weui-<文件名>`。

### 3.2 引入基础样式（`App.vue`）

```vue
<style>
@import 'weui/dist/style/weui.css';
</style>
```

微信小程序也可改用扩展库，二者**只能选一个**：

```json
{
  "useExtendedLib": {
    "weui": true
  }
}
```

### 3.3 挂载弹层宿主

命令式弹层通过宿主组件渲染。**宿主是页面级的**：uni-app 的 `App.vue` 不承担页面布局，只在 `App.vue` 挂载无法覆盖页面栈。

```vue
<!-- 需要命令式弹层的页面模板内 -->
<template>
  <view class="page">
    <!-- 页面内容 -->
    <weui-overlay-host />
  </view>
</template>
```

纯 Vue 3 应用则在根组件挂一次即可：

```vue
<template>
  <router-view />
  <weui-overlay-host />
</template>
```

同一页面只需一个宿主。多个页面各自挂载时，宿主按挂载顺序形成栈，**当前栈顶生效**：

- `navigateTo` 打开新页面 → 新页面宿主入栈并接管命令式弹层；
- `navigateBack` 返回 → 新页面宿主出栈，上一页宿主自动恢复；
- 卸载非栈顶宿主（如关闭更早的页面）不影响当前宿主。

因此「每页都挂」是安全写法，返回上一页后 `Toast` / `Dialog` 仍能正常渲染。

### 3.4 导入命令式 API

```ts
import { Dialog, Picker, Toast, Toptips, Actionsheet, HalfScreenDialog, Gallery } from 'weui-uniapp-design/uni-app'
```

## 4. 样式自定义

组件库不自带设计规范：颜色、字号、间距、圆角全部来自 `weui.css` 的 `--weui-*` 变量，规范以 WeUI 官方为准。本节只说明**怎么改组件样式**。

### 4.1 三层入口

| 关注点 | 做法 |
| --- | --- |
| 基础类（`.weui-*`） | 由 `weui.css` 或小程序扩展库提供，业务只引一次 |
| 组件补充样式 | 已内联在 SFC `<style>` 中，随 easycom 编译；不要额外引 `index.css` |
| 主题色 | 覆盖 `--weui-*` 变量，见 §4.3 |
| 单组件微调 | `ext-class` + 业务 class，或原生 `style` |
| 全局覆盖 | 允许在应用级样式表覆盖 `.weui-*`，但需评估所有使用该类的组件 |

不要修改 `node_modules/weui` 或产物目录中的文件：升级或重新构建即丢失。

### 4.2 定制锚点与覆盖原则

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
.submit-btn { border-radius: 8px; height: 48px; }
.profile-cell { background: var(--weui-BG-2); }
```

| 做法 | 建议 | 原因 |
| --- | --- | --- |
| `ext-class` 追加业务 class | 推荐 | 不依赖内部结构 |
| 覆盖 `--weui-*` 变量 | 推荐（主题级） | 影响面可控、天然支持暗色 |
| 全局覆盖 `.weui-*` | 谨慎 | 影响所有使用该类的组件 |
| 修改 `node_modules/weui` / 产物目录 | 禁止 | 升级或重新构建即丢失 |
| `!important` | 仅覆盖第三方时 | 破坏层叠关系 |
| `:deep()` 深层选择器 | 谨慎 | 依赖内部 DOM，升级易碎 |

### 4.3 主题变量覆盖

```css
/* 纯 Vue 3 / H5 */
:root {
  --weui-BRAND: #1AAD19;
}

/* uni-app 小程序：写在应用级样式，作用于 page */
page {
  --weui-BRAND: #1AAD19;
}
```

改动品牌色后回归：按钮、开关、TabBar 激活态、选中态、链接文字。

## 5. 复合组件结构

### 5.1 为什么必须显式嵌套

easycom 只解析业务页面里出现的顶层 `weui-*` 标签。组件库内部使用显式 import，**业务侧仍需按组件职责组合**：

- `weui-cell-group`：只渲染 `.weui-cells__group` 外壳，负责 `form` / `primary` 分组样式，不接受 `title`、`footer`、`radio`、`checkbox`。
- `weui-cells`：完整内容容器，负责标题（`title`）、提示（`tips`）、主体（`default`）与 `form` / `radio` / `checkbox` / `after-title` 修饰。
- `weui-form`：表单页外壳，标题与描述来自 `title` / `desc` **props**，不是 slot。

正确层级：

```vue
<weui-cell-group form>
  <weui-cells title="个人信息">
    <weui-cell label="姓名" value="张三" />
    <weui-cell label="电话" value="138****1234" />
  </weui-cells>
</weui-cell-group>
```

不要写 `<weui-cell-group>` 直接包 `<weui-cell>`：外壳缺少 `.weui-cells` 主体，圆角、分隔线和内边距都会错位。

### 5.2 Form 的槽位边界

`weui-form` 的槽位是固定集合（完整列表见 `components-form.md`），写错会被静默丢弃。两条容易踩的规则：

- 标题与描述是 `title` / `desc` **props**，不是 slot；没有 `title`、`desc`、`footer`、`control` 槽位。
- 底部四区固定按 `tips → opr → tips-b → extra` 顺序渲染，由组件内部 `v-if` 控制，未提供时自动省略。

完整示例见 `components-form.md` 的 `<weui-form>` 一节。

### 5.3 复选与单选

`weui-checkbox-group` / `weui-radio-group` 自带标题、Cells 主体和底部提示（`tips`，不再使用 `footer`），**不要**再套 `weui-cell-group`。

## 6. 平台差异

| 能力 | Vue 3 / H5 | uni-app 小程序 | 备注 |
| --- | --- | --- | --- |
| Cell / GridItem 导航 | `<a href>` 直接跳转 | 组件内调用 `uni.navigateTo` | H5 仍会 emit `navigate` |
| `access` / `link` 传字符串 | 作为导航目标 | 同左 | 仅布尔 `true` 时才回退到 `url` |
| Uploader 选择文件 | `input[type=file]` | `uni.chooseImage` / `uni.chooseFile` | 小程序支持长按删除 |
| Gallery 预览 | 自定义浮层 | `uni.previewImage` | 两端样式不同 |
| Msg 默认图标 | 渲染 `weui-icon` 组件 | 渲染图标 class 的 `text` 节点 | 依赖 WeUI 基础样式存在 |
| Button `openType` | 忽略 | 生效（`share` / `getPhoneNumber` 等） | — |
| Input `safe-password` / `nickname` | 降级为普通输入 | 生效 | 仅微信小程序 |
| Select | 原生 `<select>` 可用 | 原生标签不受支持 | 小程序请改用 `weui-picker` |
| 样式选择器 | 无限制 | WXSS 不支持属性选择器、`+` / `~` 兄弟选择器 | 业务样式同样受限 |
| 组件宿主 | 普通 DOM | 每个 SFC 注入 `virtualHost: true` | 业务无需重复配置 |

## 7. 排错表

| 症状 | 常见原因 | 处理 |
| --- | --- | --- |
| 页面原样显示 `<weui-button>` 标签 | easycom 未命中：`pages.json` 未配置、规则被覆盖、组件名拼错 | 核对 `custom` 规则与标签名，重启 dev server |
| 组件有结构但没有 WeUI 样式 | 基础样式未引入，或 `weui.css` 与扩展库重复引入 | 只保留一种引入方式 |
| 命令式 `Toast` / `Dialog` 无反应或报错 | 当前页面没有 `<weui-overlay-host />` | 在页面模板内挂载宿主；不同 API 的缺宿主行为见 `components-feedback.md` |
| 弹层出现两份、事件重复触发 | 页面同时 import 了 Vue 3 根入口 | 改为 `/uni-app` 入口 + easycom |
| `Toast.loading` 一直不消失 | `loading` 默认 `duration = 0`（不自动关闭） | 显式传 `duration` 或调用 `Toast.hide()` |
| 弹层 `v-model` 不生效 | 弹层用的是 `visible` 字段 | 写 `v-model:visible` |
| 表单出现双边框 / 间距错乱 | CellGroup 与 Cells 层级错误，或 CheckboxGroup 外多包了一层 | 按 §5 结构重排 |
| 小程序编译报 Sass 错误 | 未安装 `sass` | 安装 `sass` 后重新编译 |
| 复制产物到本地后组件报错找不到模块 | 只复制了 `.vue`，漏了同目录 `.ts` | 复制整个产物目录 |
| 小程序端样式整段失效 | 业务样式使用属性选择器或兄弟选择器 | 改为 class 选择器 |
| `weui-select` 在小程序空白 | 原生 `select` / `option` 不受支持 | 改用 `weui-picker` |

## 8. 验证方式

```bash
# uni-app 产物兼容性（标签转换、嵌套组件、WXSS 选择器）
pnpm --filter weui-uniapp-design check:uni-app

# 示例工程联调
pnpm dev:example:mp
pnpm dev:example:h5
```
