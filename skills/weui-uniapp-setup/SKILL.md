---
name: weui-uniapp-setup
description: "为在 uni-app（微信小程序 / H5 / App）或 Vue 3 项目中集成 weui-uniapp-design 提供完整参考：45 个导出组件的 Props/Events/Slots/示例/平台差异、easycom 与入口配置、样式自定义、命令式弹层 API、复合组件结构约束与排错。当用户询问 weui-* 组件用法或某个组件的 API、要搭建 WeUI 风格页面、配置 easycom/样式、排查组件不渲染或弹层/样式失效时使用。"
agent_created: true
---

# weui-uniapp-design 集成与页面搭建

## 适用范围

只讲 `weui-uniapp-design` 怎么用、样式怎么改。不含组件库源码修改，也不含 WeUI 设计规范或设计稿评审（规范以 WeUI 官方为准）。

## 六条硬约束

| 编号 | 约束 |
| --- | --- |
| **R1** | uni-app 只通过 easycom 消费 `weui-uniapp-design/uni-app/*.vue`；命令式 API 从 `weui-uniapp-design/uni-app` 导入。不要在 uni-app 页面中导入根入口、`/vue` 或 `/ssr`。 |
| **R2** | 基础样式二选一：`weui/dist/style/weui.css`，或微信小程序 `useExtendedLib.weui`。两者不要同时引入。uni-app 下组件补充样式随 SFC 自带，无需再引 `index.css`；Vue 3 使用 `/ssr` 入口时才需要显式引入 `index.css`。 |
| **R3** | 命令式弹层依赖宿主组件：纯 Vue 3 在根组件挂一次 `<weui-overlay-host />`；uni-app 在需要命令式弹层的**页面模板内**挂载。多页宿主按挂载顺序成栈、栈顶生效，`navigateBack` 后自动回到上一页宿主。缺宿主时行为不一致（Dialog 抛错、Actionsheet/Picker 降级为取消、Toast 静默），见 `components-feedback.md`。 |
| **R4** | 复合结构按固定层级组合：表单控件区写 `<weui-cell-group form><weui-cells>…</weui-cells></weui-cell-group>`；`weui-checkbox-group` / `weui-radio-group` 自带分组与 Cells，不要再包 CellGroup。 |
| **R5** | 内置 `weui-*` 视觉修饰用语义 prop 表达（`form` / `checkbox` / `radio` / `after-title` / `access` / `link` / `primary` / `msg`），`ext-class` 只承载业务自定义 class。 |
| **R6** | `ext-class`、原生 `style`、`aria-*`、`data-*` 绑定到主视觉/交互锚点；`wrapper-class` 只用于有独立包装层的组件：clearable Input、swipe Cell、Actionsheet、Dialog、HalfScreenDialog、Picker、Toast。 |

## 参考索引

按任务加载，不要一次读完全部。

| 任务 | 读取 |
| --- | --- |
| 接入方式、入口选择、easycom、样式自定义、平台差异、排错 | `references/integration.md` |
| 基础展示：Button / Badge / Icon / Loading / Progress / Loadmore / Article / Flex / Footer | `references/components-basic.md` |
| 布局与导航：Cell / CellGroup / Cells / Grid / Panel / MediaBox / Preview / Agree / Navbar / Tabbar / Steps / Msg | `references/components-layout.md` |
| 表单：Form / Input / Textarea / Select / Checkbox / Radio / Switch / Searchbar / Uploader | `references/components-form.md` |
| 反馈与弹层：OverlayHost / Dialog / Actionsheet / HalfScreenDialog / Toast / Toptips / Picker / Gallery / Slideview；缺宿主时的降级行为 | `references/components-feedback.md` |
| 新建 uni-app 项目配置 | `assets/template-pages.json`（`pages.json` 模板，含 easycom 段；最小 easycom 片段见 `references/integration.md` §3.1） |

## 回答契约

1. **API 用表格**：名称 / 类型 / 默认值 / 说明；无默认值写 `—`。「必填」只表示 TS 类型要求，运行时不校验。
2. **示例可直接复制**：完整 `<template>` 片段，属性 kebab-case，事件用 `@event`。
3. **只讲真实差异**：两端行为一致时不要提「两端都支持」这类空话。
4. **弹层给两种用法**：声明式用 `v-model:visible`（不可写成 `v-model`），命令式用 `Dialog.show()` 等；两者不要在同一处混用。
5. **样式问题不臆造数值**：只讲改动方式（`ext-class`、变量覆盖）与波及范围，不给具体像素值。
6. **不编造 API**：参考文件未列出的 prop / slot / event 直接说明「未覆盖」，让用户查 `node_modules/weui-uniapp-design/dist/vue3/types/`。
7. **本地复制产物**：easycom 换成 `@/components/weui/$1.vue`，并复制整个产物目录（含 `.ts`），否则内部依赖解析失败。

## 维护与更新

- **事实来源**：组件源码接口 > `dist/uni-app/*.vue` 产物 > 在线文档 > 本 Skill。冲突时以源码为准并回写。
- **基准版本**：`weui-uniapp-design@0.3.10`；45 按 `index.ts` 导出计（`weui-picker-group` 为内部列组件，不单独导出）。
- **文档格式契约**：组件章节以 `## <weui-x>` 或 `**weui-x Props**` 开头；Props 四列表格首列 camelCase；事件 `**Events**：` + 反引号；插槽 `**Slots**：` 或「槽位 / 用途」表格。`extClass`、`wrapperClass`、`zIndex` 统一声明，不逐表重复。
- **校验**：`pnpm --filter weui-uniapp-design test`。`semantic-modifier-usage` 扫描 modifier 写法，`skill-api-consistency` 校验章节覆盖、Props/Events/Slots 与源码一致、description 组件数，并禁止本 Skill 出现非 WeUI 的尺寸单位。
