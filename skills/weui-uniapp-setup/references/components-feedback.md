# 反馈与弹层组件

OverlayHost / Dialog / Actionsheet / HalfScreenDialog / Toast / Toptips / Picker / Gallery / Slideview。

所有组件都支持 `ext-class`（业务自定义 class），并接受原生 `style`、`aria-*`、`data-*`；下文表格不逐条列出 `ext-class`。部分弹层组件另有 `wrapper-class`，只作用于遮罩/包装层，适用范围见下方统一约定。

> **前置条件**：命令式调用依赖页面内的 `<weui-overlay-host />`（见 `integration.md` §3.3）。

缺少宿主时各 API 的行为并不一致，排查时先对照这张表：

| 行为 | API | 表现 |
| --- | --- | --- |
| 抛错 | `Dialog.show/alert/confirm`、`HalfScreenDialog.show` | Promise reject，错误信息 `WeuiOverlayHost is not mounted` |
| 降级为取消 | `Actionsheet.show`、`Picker.show` | resolve 取消结果（`index: -1` / `action: 'cancel'`） |
| 静默丢弃 | `Toast.*`、`Toptips.*`、`Gallery.show` | 不渲染，`Toast` 的 Promise 立即 resolve |

弹层组件的统一约定：

- `visible` 是显示字段，声明式写 `v-model:visible`，不要写 `v-model`。
- 都接受 `zIndex`，由宿主注入，业务通常不传。
- `wrapper-class` 仅 Actionsheet / Dialog / HalfScreenDialog / Picker / Toast 支持，作用于遮罩/包装层；其余组件只有 `ext-class`。


## `<weui-overlay-host>` 弹层宿主

命令式弹层的挂载点，本身不产生可见 UI。

**Props**：仅 `ext-class`。

页面内挂一次即可，放在内容之后：

```vue
<template>
  <view class="page">
    <!-- 页面内容 -->
    <weui-overlay-host />
  </view>
</template>
```

## `<weui-dialog>` 对话框

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 显示状态，声明式用 `v-model:visible` |
| title | `string` | `—` | 标题 |
| content | `string` | `—` | 内容文字 |
| buttons | `DialogButton[]` | `[]` | `{ label, type? }[]`；`type` 未指定时按位置自动分配 |
| maskClosable | `boolean` | `true` | 点击遮罩关闭 |
| mask | `boolean` | `true` | 显示遮罩 |
| btnWrap | `boolean` | `false` | 按钮纵向排列 |

**Events**：`update:visible`、`buttontap`（按钮项、索引）、`close`

**Slots**：`title`、`default`、`footer`

```vue
<weui-dialog
  v-model:visible="visible"
  title="删除确认"
  content="删除后不可恢复，是否继续？"
  :buttons="[{ label: '取消' }, { label: '删除', type: 'warn' }]"
  @buttontap="onButtonTap"
/>
```

**命令式**

```ts
import { Dialog } from 'weui-uniapp-design/uni-app'

const result = await Dialog.show({
  title: '请选择操作',
  content: '选择一个动作',
  buttons: [{ label: '取消' }, { label: '继续', type: 'primary' }],
})
// result.index === -1 表示遮罩关闭

const ok = await Dialog.confirm({ title: '提示', content: '确认删除？' })
const done = await Dialog.alert({ title: '提示', content: '保存成功' })
```

| 方法 | 返回 | 说明 |
| --- | --- | --- |
| `Dialog.show(options)` | `Promise<{ button, index }>` | 遮罩关闭时 `button` 为 `undefined`、`index` 为 `-1` |
| `Dialog.alert(options)` | `Promise<void>` | 单确认按钮，`confirmText` 默认「确定」 |
| `Dialog.confirm(options)` | `Promise<boolean>` | 确认 `true` / 取消或遮罩关闭 `false`；`maskClosable` 默认 `false` |

## `<weui-actionsheet>` 行动面板

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 显示状态，声明式用 `v-model:visible` |
| title | `string` | `—` | 标题 |
| items | `ActionsheetItem[]` | `[]` | `{ label, tips?, warn? }[]` |
| cancelText | `string` | `'取消'` | 取消项文字 |
| maskClosable | `boolean` | `true` | 点击遮罩关闭 |

**Events**：`select`（item、index）、`cancel`、`close`、`update:visible`

```ts
import { Actionsheet } from 'weui-uniapp-design/uni-app'

const { index } = await Actionsheet.show({
  title: '请选择',
  items: [{ label: '拍照' }, { label: '从相册选择' }, { label: '删除', warn: true }],
})
// 取消时 index 为 -1
```

## `<weui-half-screen-dialog>` 半屏弹窗

WeUI 官方半屏结构，含头部、描述、内容、提示与按钮区，支持头像/昵称与头部操作。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 显示状态，声明式用 `v-model:visible` |
| title | `string` | `—` | 标题 |
| subtitle | `string` | `—` | 副标题 |
| content | `string` | `—` | 内容文字（无 `default` slot 时使用） |
| desc | `string` | `—` | 辅助描述 |
| tips | `string` | `—` | 辅助提示 |
| buttons | `HalfScreenDialogButton[]` | `[]` | `{ label, type? }[]` |
| headerActions | `HalfScreenDialogAction[]` | `[]` | 头部右侧操作：`{ text?, icon?, type?, primary? }`，`type` 为 `icon` / `link` / `button` |
| attachmentText | `string` | `—` | 附加操作区文字 |
| avatar | `string` | `—` | 头部头像地址，设置后渲染头像 + 昵称 |
| nickname | `string` | `—` | 昵称，配合 `avatar` |
| variant | `'default' \| 'bottomFixed' \| 'large' \| 'grab'` | `'default'` | 变体样式 |
| showClose | `boolean` | `true` | 显示头部关闭按钮 |
| closeIcon | `string` | `—` | 关闭按钮图标，未传时按 `variant` 推导 |
| draggable | `boolean` | `true` | 下拉关闭，仅 `grab` 变体生效 |
| dragThreshold | `number` | `56` | 下拉关闭阈值（px） |
| maskClosable | `boolean` | `true` | 点击遮罩关闭 |
| mask | `boolean` | `true` | 显示遮罩 |
| btnWrap | `boolean` | `—` | 按钮纵向排列，未传时按按钮高度自动判断 |

**Events**：`update:visible`、`buttontap`、`actiontap`（头部操作）、`attachmenttap`、`close`

**Slots**：`header`、`title`、`action`、`default`、`footer`

```vue
<weui-half-screen-dialog
  v-model:visible="visible"
  title="分享给朋友"
  subtitle="选择一种分享方式"
  :header-actions="[{ text: '帮助', type: 'link' }]"
  :buttons="[{ label: '取消' }, { label: '分享', type: 'primary' }]"
  @buttontap="onButtonTap"
  @actiontap="onActionTap"
>
  弹窗正文
</weui-half-screen-dialog>
```

**命令式**：`HalfScreenDialog.show(options)` → `Promise<{ button, index }>`，`options` 与上表 props 同名，另支持 `extClass` / `wrapperClass`；遮罩关闭时 `index` 为 `-1`。

## `<weui-toast>` 轻提示

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 显示状态，声明式用 `v-model:visible` |
| content | `string` | `''` | 文字 |
| type | `'success' \| 'loading' \| 'warning' \| 'text'` | `'success'` | 类型 |
| duration | `number` | `—` | 时长 ms；未传时 `loading` 为 `0`（不自动关闭），其余 `2000` |
| mask | `boolean` | `true` | 透明遮罩，防止点击穿透 |

**Events**：`update:visible`、`close`

**命令式**

```ts
import { Toast } from 'weui-uniapp-design/uni-app'

Toast.success('保存成功')          // 2s 后自动关闭，Promise 在关闭时 resolve
Toast.loading('提交中…')           // 默认不自动关闭
Toast.hide()                       // 立即关闭当前提示
```

| 方法 | 说明 |
| --- | --- |
| `Toast.success(content, duration?)` | 成功提示，默认 2000ms |
| `Toast.loading(content, duration?)` | 加载提示，默认 `0`，需手动 `hide()` |
| `Toast.warning(content, duration?)` | 警告提示，默认 2000ms |
| `Toast.text(content, duration?)` | 纯文字，默认 2000ms |
| `Toast.hide()` | 关闭当前提示并触发队列下一条 |

多次调用会自动排队，前一条关闭后才显示下一条。

## `<weui-toptips>` 顶部提示

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 显示状态，声明式用 `v-model:visible` |
| content | `string` | `''` | 文字 |
| type | `'info' \| 'success' \| 'warn' \| 'error'` | `'warn'` | 类型 |
| duration | `number` | `2000` | 时长 ms，`0` 不自动关闭 |

**Events**：`update:visible`、`close`

**命令式**：`Toptips.show(options)`、`Toptips.warn(content, duration?)`、`Toptips.info(…)`、`Toptips.success(…)`、`Toptips.error(…)`，均返回 `void`。

## `<weui-picker>` / `<weui-picker-group>` 选择器

官方半屏结构：左上关闭按钮、标题/描述区、列选择区、底部确认按钮。不复用 `HalfScreenDialog` 模板。

**weui-picker Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 显示状态，声明式用 `v-model:visible` |
| columns | `PickerColumn[]` | `[]` | `{ options: PickerOption[], index? }[]` |
| title | `string` | `''` | 标题 |
| desc | `string` | `—` | 标题下的描述 |
| showClose | `boolean` | `false` | 显示左上角关闭按钮，模板写 `show-close` |
| closeText | `string` | `—` | 关闭按钮文字；未传时依次回退到 `cancelText`、`'关闭'` |
| cancelText | `string` | `—` | 旧版取消文字兼容别名，`closeText` 优先 |
| confirmText | `string` | `'确定'` | 确认按钮文字 |
| maskClosable | `boolean` | `true` | 点击遮罩关闭 |

`PickerOption`：`{ label, value: string | number, disabled? }`

**Events**：`change`（列索引与值）、`confirm`、`cancel`、`close`、`update:visible`

```ts
import { Picker } from 'weui-uniapp-design/uni-app'

const result = await Picker.show({
  title: '选择城市',
  columns: [{ options: [{ label: '北京', value: 'bj' }, { label: '上海', value: 'sh' }] }],
})
// result.action 为 'confirm' | 'cancel'；取消时 indexes / values 为空数组
```

**平台差异**：两端均为 WeUI 半屏结构；小程序端列项转为原生 `view` 节点，支持单列、多列、禁用项与触摸滚动。

**weui-picker-group Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| options | `PickerOption[]` | `[]` | 单列选项 |
| index | `number` | `0` | 初始选中索引 |

**Events**：`change`

该组件是 Picker 内部的单列区域，通常只在自定义弹窗里复用；直接使用时应配合 `weui-picker` 的弹层结构。

## `<weui-gallery>` 图片预览

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 显示状态，声明式用 `v-model:visible` |
| src | `string` | `—` | 图片地址 |
| showDelete | `boolean` | `false` | 显示删除按钮 |
| deleteText | `string` | `'删除'` | 删除按钮的无障碍标签 |
| maskClosable | `boolean` | `true` | 点击遮罩关闭 |

**Events**：`update:visible`、`delete`、`hide`

**命令式**

```ts
import { Gallery } from 'weui-uniapp-design/uni-app'

const { close, promise } = Gallery.show({ src: '/static/photo.png', showDelete: true })
const action = await promise   // 'delete' | 'hide'；'delete' 后需手动 close()
```

**平台差异**：小程序端调用 `uni.previewImage` 系统预览；H5 端使用组件自定义浮层（背景图 `contain` 定位，避免远程图片未加载时布局塌陷）。

## `<weui-slideview>` 滑动操作

需要多个操作按钮时使用；单按钮删除可直接用 `weui-cell` 的 `is-swipe`。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| buttons | `SlideButton[]` | `[]` | `{ text, type?, width? }[]` |
| show | `boolean` | `false` | 展开状态（`v-model:show`） |
| disabled | `boolean` | `false` | 禁用滑动 |

**Events**：`update:show`、`buttonclick`（button、index）、`close`

**Slots**：`default`（被滑动的行内容）

```vue
<weui-slideview :buttons="[{ text: '取消', type: 'default' }, { text: '删除', type: 'warn' }]" @buttonclick="onAction">
  <weui-cell title="可左滑的会话" />
</weui-slideview>
```

## 命令式 API 速查

| API | 返回 | 典型用途 |
| --- | --- | --- |
| `Dialog.show(options)` | `Promise<{ button, index }>` | 自定义按钮弹窗 |
| `Dialog.alert(options)` | `Promise<void>` | 单按钮提示 |
| `Dialog.confirm(options)` | `Promise<boolean>` | 二次确认 |
| `Actionsheet.show(options)` | `Promise<{ item, index }>` | 底部动作菜单 |
| `HalfScreenDialog.show(options)` | `Promise<{ button, index }>` | 半屏表单/说明 |
| `Toast.success/loading/warning/text` | `Promise<void>` | 轻提示（自动排队） |
| `Toast.hide()` | `void` | 关闭当前轻提示 |
| `Toptips.show/warn/info/success/error` | `void` | 顶部提示 |
| `Picker.show(options)` | `Promise<{ action, indexes, values }>` | 滚轮选择 |
| `Gallery.show(options)` | `{ close, promise }` | 图片预览 |

所有方法都要求当前页面已挂载宿主；`weui-close` 事件属于宿主内部协议，业务侧不要监听或转发。
