# 基础展示组件

Button / Badge / Icon / Loading / Progress / Loadmore / Article / Flex / Footer。

所有组件都支持 `ext-class`（业务自定义 class），并接受原生 `style`、`aria-*`、`data-*`。下文不再逐条列出 `ext-class`。

## `<weui-button>` 按钮

主操作、次要操作与行内小按钮。整页主按钮用 `display="block"`。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| type | `'primary' \| 'default' \| 'warn'` | `'default'` | 视觉类型；`warn` 用于删除等危险操作 |
| size | `'default' \| 'medium' \| 'mini' \| 'xmini'` | `'default'` | 尺寸 |
| display | `'block' \| 'inline'` | `—` | `block` 占满整行，`inline` 行内排列 |
| cell | `boolean` | `false` | 行按钮模式 |
| disabled | `boolean` | `false` | 禁用 |
| loading | `boolean` | `false` | 加载中；文字仍然显示（WeUI 规范） |
| icon | `string` | `—` | `cell` 模式的图标图片地址 |
| vcode | `boolean` | `false` | 验证码按钮模式 |
| overlay | `boolean` | `false` | 半透明背景适配（用于图片/深色底） |
| marginReset | `boolean` | `false` | `mini` / `xmini` 取消水平居中 |
| openType | `string` | `—` | 小程序开放能力，如 `share`、`getPhoneNumber` |

**Events**：`click`

**Slots**：`default`（按钮文字）、`icon`（`cell` 模式图标区）

**示例**

```vue
<weui-button type="primary" display="block">提交</weui-button>
<weui-button type="warn" :loading="submitting">删除中</weui-button>
<weui-button size="mini" type="primary">小按钮</weui-button>
<weui-button cell icon="/static/icon-scan.svg">扫一扫</weui-button>
```

**平台差异**：`openType` 仅小程序生效，H5 忽略。

## `<weui-badge>` 徽章

数字角标或红点，通常放在 Cell footer、Tabbar 图标右上角。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| content | `string` | `''` | 徽章内容；空字符串渲染为红点 |
| ariaLabel | `string` | `—` | 无障碍标签，建议为纯数字内容补充语义 |

**示例**

```vue
<weui-badge content="99+" />
<weui-badge content="新" />
<weui-badge content="" />   <!-- 红点 -->
```

## `<weui-icon>` 图标

渲染 WeUI 内置图标字体中的图标；也用于消息页大图标（`msg`）。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| type | `string` | **必填** | WeUI 内置图标名，如 `success`、`warn`、`info`、`waiting` |
| size | `number \| string` | `—` | 尺寸；数字按 px 处理 |
| color | `string` | `—` | 颜色（CSS 颜色值） |
| msg | `boolean` | `false` | 消息页大图标样式 |

**示例**

```vue
<weui-icon type="success" size="64" color="#07C160" />
<weui-icon type="warn" msg />
```

## `<weui-loading>` 加载中

行内加载指示器，也用于按钮外的局部加载态。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| size | `number` | `20` | 尺寸（px） |
| color | `string` | `'#999'` | 文字与图标颜色 |
| text | `string` | `—` | 加载文字 |
| transparent | `boolean` | `false` | 透明背景 |

**Slots**：`default`（覆盖 `text`）

**示例**

```vue
<weui-loading text="加载中" />
<weui-loading size="40" transparent>正在识别…</weui-loading>
```

## `<weui-progress>` 进度条

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| percent | `number` | **必填** | 进度百分比，0–100 |
| showInfo | `boolean` | `true` | 显示右侧百分比文字 |
| showOperation | `boolean` | `true` | 显示取消按钮 |
| cancelText | `string` | `'取消'` | 取消按钮的无障碍文字 |
| strokeWidth | `number` | `—` | 进度条高度（px） |
| activeColor | `string` | `—` | 已完成部分颜色 |
| backgroundColor | `string` | `—` | 轨道颜色 |

**Events**：`cancel`

**Slots**：`operation`（自定义取消操作）

**示例**

```vue
<weui-progress :percent="60" active-color="#07C160" @cancel="abort" />
<weui-progress :percent="80" :show-info="false" :stroke-width="4" />
```

## `<weui-loadmore>` 加载更多

列表底部状态：加载中、分割线文案、三点等待。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| type | `'default' \| 'line' \| 'dot'` | `'default'` | `line` 为两侧分割线，`dot` 为三点 |
| text | `string` | `'正在加载'` | 文案 |
| showText | `boolean` | `true` | 是否显示文字 |

**示例**

```vue
<weui-loadmore />
<weui-loadmore type="line" text="没有更多了" />
<weui-loadmore type="dot" />
```

## `<weui-article>` 文章

长文本排版容器，内部使用 WeUI 文章样式（标题、段落、列表）。

**Props**：仅 `ext-class`。

**Slots**：`default`（文章内容）

```vue
<weui-article>
  <h1>标题</h1>
  <section>
    <p>正文段落。</p>
  </section>
</weui-article>
```

> 小程序端标签会被转换为 `view` / `text`，标题语义由 class 承担，不影响视觉。

## `<weui-flex>` / `<weui-flex-item>` 弹性布局

**weui-flex Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| direction | `'row' \| 'column' \| 'row-reverse' \| 'column-reverse'` | `'row'` | 主轴方向 |
| wrap | `'nowrap' \| 'wrap' \| 'wrap-reverse'` | `'nowrap'` | 换行 |
| justify | `'start' \| 'end' \| 'center' \| 'between' \| 'around' \| 'evenly'` | `'start'` | 主轴对齐 |
| align | `'start' \| 'end' \| 'center' \| 'baseline' \| 'stretch'` | `'center'` | 交叉轴对齐 |

**weui-flex-item Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| flex | `number` | `—` | 自定义 flex 值，未传时为 1 |

**Slots**：两者都只有 `default`

```vue
<weui-flex justify="between" align="center">
  <weui-flex-item>左侧</weui-flex-item>
  <weui-flex-item :flex="2">右侧占两倍</weui-flex-item>
</weui-flex>
```

## `<weui-footer>` 页脚

版权信息与底部链接。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| text | `string` | `—` | 版权文字 |
| links | `FooterLink[]` | `—` | `{ text, url }[]` 链接列表 |
| fixed | `boolean` | `false` | 固定在页面底部 |

**Slots**：`default`（完全自定义内容）

```vue
<weui-footer
  text="Copyright © 2026 Company"
  :links="[{ text: '关于我们', url: '/pages/about/about' }]"
/>
```
