# 布局、导航与结果页

Cell / CellGroup / Cells / Grid / Panel / MediaBox / Preview / Agree / Navbar / Tabbar / Steps / Msg。

复合结构的强制层级见 `SKILL.md` R4 与 `integration.md` §5。

所有组件都支持 `ext-class`（业务自定义 class），并接受原生 `style`、`aria-*`、`data-*`；下文表格不逐条列出 `ext-class`。

## `<weui-cell>` 单元格

列表行的基本单元：标题、描述、右侧值、箭头、开关、选择器、左滑删除。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `''` | 主标题 |
| label | `string` | `—` | 左侧标签（表单型布局常用） |
| subtitle | `string` | `—` | 副标题，渲染在标题与主体之间 |
| value | `string` | `''` | 右侧值文字 |
| desc | `string` | `—` | 描述文字 |
| icon | `string` | `—` | WeUI 图标名，或图片地址 / data URI |
| footer | `string` | `''` | 右侧底部文字 |
| access | `boolean \| string` | `false` | 带右箭头；传字符串时作为导航目标 |
| link | `boolean \| string` | `false` | 链接样式 + 右箭头；传字符串时作为导航目标 |
| url | `string` | `''` | 导航地址，仅在 `access` / `link` 为 `true` 时生效 |
| vcode | `boolean` | `false` | 验证码行样式 |
| warn | `boolean` | `false` | 警告配色 |
| uploader | `boolean` | `false` | 上传行样式 |
| readonly | `boolean` | `false` | 只读 |
| disabled | `boolean` | `false` | 禁用 |
| primary | `boolean` | `false` | 顶部对齐（多行内容） |
| wrap | `boolean` | `false` | 文字换行 |
| select | `boolean` | `false` | 选择器行样式 |
| selectBefore | `boolean` | `false` | 选择器在左 |
| selectAfter | `boolean` | `false` | 选择器在右 |
| active | `boolean` | `false` | 强制激活态 |
| hover | `boolean` | `true` | 点击反馈 |
| inline | `boolean` | `true` | 水平排列 |
| hasHeader | `boolean` | `true` | 渲染左侧区域 |
| hasBody | `boolean` | `true` | 渲染主体区域 |
| hasFooter | `boolean` | `true` | 渲染右侧区域 |
| iconClass | `string` | `—` | 左侧区域附加 class |
| bodyClass | `string` | `—` | 主体区域附加 class |
| footerClass | `string` | `—` | 右侧区域附加 class |
| ariaRole | `string` | `—` | 根元素 `aria-role` |
| isSwipe | `boolean` | `false` | 内置左滑删除 |
| swipeText | `string` | `'删除'` | 左滑按钮文字 |
| swipeType | `'default' \| 'warn'` | `'warn'` | 左滑按钮样式 |

**Events**：`click`、`navigate`、`navigate-error`、`swipe-click`（左滑按钮点击）

**Slots**：`icon`、`label`、`title`、`subtitle`、`default`、`footer`

**示例**

```vue
<weui-cell title="设置" access />
<weui-cell title="订单详情" link="/pages/order/detail" value="查看" />
<weui-cell label="姓名" value="张三" />
<weui-cell title="消息" is-swipe swipe-text="删除" @swipe-click="remove" />
```

**导航行为**：H5 渲染 `<a href>` 直接跳转；小程序调用 `uni.navigateTo`。传字符串给 `access` / `link` 时字符串即目标；只写 `access` / `link` 布尔值时使用 `url`。

**左滑选择**：单按钮删除用 `is-swipe`；需要多个操作按钮时改用 `<weui-slideview>`（见 `components-feedback.md`），不要叠加两种左滑。

## `<weui-cell-group>` 单元格组

纯分组外壳，只渲染 `.weui-cells__group` 并施加分组样式，不承担标题、提示与列表主体。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| form | `boolean` | `false` | 表单分组（配合 `weui-cells` 使用） |
| primary | `boolean` | `false` | 反色表单分组，需与 `form` 同时使用 |
| ariaRole | `string` | `—` | 根元素 `aria-role` |

**Slots**：`default`（通常是 `<weui-cells>`）

```vue
<weui-cell-group form primary>
  <weui-cells title="个人信息">
    <weui-cell label="姓名" value="张三" />
    <weui-cell label="手机" value="138****1234" />
  </weui-cells>
</weui-cell-group>
```

> CellGroup 不接受 `title`、`footer`、`radio`、`checkbox`；这些职责都在 `weui-cells` 上。

## `<weui-cells>` 列表容器

负责列表标题、主体与底部提示，并把修饰类统一收敛到语义 prop。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `—` | 列表标题 |
| tips | `string` | `—` | 底部提示 |
| form | `boolean` | `false` | 表单型列表（无外边距、白底） |
| radio | `boolean` | `false` | 单选列表修饰 |
| checkbox | `boolean` | `false` | 多选列表修饰 |
| afterTitle | `boolean` | `false` | 标题右侧留出操作位 |

**Slots**：`title`、`default`、`tips`

```vue
<weui-cells title="列表标题" tips="底部说明" form>
  <weui-cell title="行一" value="内容" />
  <weui-cell title="行二" value="内容" />
</weui-cells>
```

## `<weui-grid>` / `<weui-grid-item>` 九宫格

**weui-grid Props**：仅 `ext-class`；Slots：`default`

**weui-grid-item Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| icon | `string` | `—` | 图标地址（URL / base64） |
| label | `string` | `—` | 文字 |
| url | `string` | `—` | 跳转地址 |

**Events**：`click`、`navigate`

**Slots**：`icon`、`label`、`default`

```vue
<weui-grid>
  <weui-grid-item icon="/static/icon-1.png" label="功能一" url="/pages/a/a" />
  <weui-grid-item icon="/static/icon-2.png" label="功能二" url="/pages/b/b" />
</weui-grid>
```

**平台差异**：小程序自动 `uni.navigateTo`；H5 端组件只 emit `navigate`，需自行处理跳转。

## `<weui-panel>` 面板

图文列表分组容器。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `—` | 头部标题 |
| type | `'default' \| 'access'` | `'default'` | `access` 时头部带箭头 |
| footerText | `string` | `—` | 底部「更多」文字 |
| footerHref | `string` | `'javascript:void(0);'` | 底部链接地址 |

**Events**：`footer-click`

**Slots**：`header`、`default`、`footer`

```vue
<weui-panel title="图文列表" type="access" footer-text="查看更多" @footer-click="loadMore">
  <weui-media-box thumb="/static/thumb.jpg" title="标题" desc="描述" />
</weui-panel>
```

## `<weui-media-box>` 媒体列表项

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| type | `'text' \| 'cells'` | `'text'` | `text` 为图文，`cells` 为列表行 |
| thumb | `string` | `—` | 缩略图 |
| title | `string` | `—` | 标题 |
| desc | `string` | `—` | 描述 |
| href | `string` | `—` | 链接地址（非 `cells` 模式） |

**Events**：`click`（无 `href` 时）

**Slots**：`hd`、`default`

```vue
<weui-media-box type="text" thumb="/static/avatar.png" title="标题" desc="描述文字" />
```

## `<weui-preview>` 信息预览

键值对信息页，常用于订单、审批详情。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `—` | 标题 |
| headerLabel | `string` | `—` | 头部标签文字 |
| items | `PreviewItem[]` | `[]` | `{ label, value }[]` |
| buttons | `PreviewButton[]` | `[]` | `{ text, type?, url? }[]` |

**Events**：`buttontap`（参数为按钮项与索引）

**Slots**：`header`、`default`、`footer`

```vue
<weui-preview
  title="订单详情"
  :items="[{ label: '订单号', value: '123456' }, { label: '金额', value: '¥99.00' }]"
  :buttons="[{ text: '返回', type: 'default' }, { text: '确认', type: 'primary' }]"
  @buttontap="onButtonTap"
/>
```

## `<weui-agree>` 协议勾选

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `boolean` | `false` | 勾选状态（`v-model`） |
| disabled | `boolean` | `false` | 禁用 |
| warn | `boolean` | `false` | 警告态 |
| animate | `boolean` | `false` | 触发抖动动画（配合 `warn` 提示未勾选） |

**Events**：`update:modelValue`、`change`

**Slots**：`default`（协议文案，可含链接）

```vue
<weui-agree v-model="agreed">
  已阅读并同意《用户协议》
</weui-agree>
```

> 协议需要可点击时，在 `default` slot 内使用平台各自的链接元素（H5 用 `<a>`，小程序用 `<navigator>`），或让整行触发打开协议详情页；不要依赖组件内不存在的链接行为。

## `<weui-navbar>` / `<weui-navbar-item>` 顶部导航

**weui-navbar**：仅 `ext-class`；Slots：`default`

**weui-navbar-item Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| active | `boolean` | `false` | 是否选中 |

**Events**：`click`；Slots：`default`

```vue
<weui-navbar>
  <weui-navbar-item :active="tab === 0" @click="tab = 0">选项一</weui-navbar-item>
  <weui-navbar-item :active="tab === 1" @click="tab = 1">选项二</weui-navbar-item>
</weui-navbar>
```

## `<weui-tabbar>` / `<weui-tabbar-item>` 底部标签栏

**weui-tabbar Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| fixed | `boolean` | `false` | 固定底部 |

**weui-tabbar-item Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| icon | `string` | `—` | 默认图标 |
| activeIcon | `string` | `—` | 选中态图标 |
| text | `string` | `—` | 文字 |
| active | `boolean` | `false` | 是否选中 |
| badge | `string \| number` | `—` | 徽标内容 |
| showDot | `boolean` | `false` | 红点模式 |

**Events**：`click`；**Slots**：`icon`、`default`

```vue
<weui-tabbar fixed>
  <weui-tabbar-item icon="/static/home.png" active-icon="/static/home-on.png"
    text="首页" :active="tab === 0" @click="switchTab(0)" />
  <weui-tabbar-item icon="/static/mine.png" active-icon="/static/mine-on.png"
    text="我的" :active="tab === 1" badge="3" @click="switchTab(1)" />
</weui-tabbar>
```

## `<weui-steps>` 步骤条

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| steps | `StepItem[]` | 必填 | `{ title, desc? }[]` |
| current | `number` | `0` | 当前步骤索引（从 0 开始） |
| direction | `'horizontal' \| 'vertical'` | `'horizontal'` | 排列方向 |

```vue
<weui-steps
  :steps="[
    { title: '提交申请', desc: '填写基本信息' },
    { title: '审核中', desc: '预计 1 个工作日' },
    { title: '完成' },
  ]"
  :current="1"
/>
```

## `<weui-msg>` 结果页

成功、失败、无内容等整页状态。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| type | `string` | `—` | 图标类型（WeUI 内置图标名） |
| iconSize | `number` | `—` | 图标尺寸（px） |
| title | `string` | `—` | 主标题 |
| desc | `string` | `—` | 描述 |
| descPrimary | `string` | `—` | 次级描述（较弱层级） |
| buttons | `MsgButton[]` | `[]` | `{ text, type?, url? }[]` |
| tips | `string` | `—` | 底部提示 |

**Events**：`buttontap`

**Slots**：`icon`、`default`、`tips`、`footer`

```vue
<weui-msg
  type="success"
  title="操作成功"
  desc="内容已保存"
  :buttons="[{ text: '返回首页', type: 'primary', url: '/pages/index/index' }]"
/>
```

**平台差异**：H5 端图标由 `weui-icon` 组件渲染；小程序端改为带图标 class 的文本节点，依赖 WeUI 基础样式已引入。需要完全自定义图标时用 `icon` slot。
