---
name: weui-uniapp-setup
description: "为在 uni-app（微信小程序 / H5 / App）或 Vue 3 项目中集成 weui-uniapp-design 提供完整参考：45 个导出组件的 Props/Events/Slots/示例/平台差异、WeUI 设计规范（色彩/排版/间距/圆角）、easycom 与入口配置、命令式弹层 API、复合组件结构约束与排错。当用户询问 weui-* 组件用法或某个组件的 API、要搭建 WeUI 风格页面、配置 easycom/样式、排查组件不渲染或弹层/样式失效时使用。"
agent_created: true
---

# weui-uniapp-design 集成与页面搭建

面向组件库使用方的作业手册：先按「硬约束」写代码，再按「参考索引」取细节。

## 适用范围

- **适用**：在 uni-app（微信小程序 / uni-app H5 / App）或 Vue 3 项目中使用 `weui-uniapp-design`；搭建 WeUI 风格页面；核对组件 API；配置接入方式；排查渲染与样式问题。
- **不适用**：修改组件库源码本身。构建脚本、转换器与发布流程以 `packages/components/scripts/` 和仓库测试为准，本 Skill 不覆盖内部实现细节。

## 六条硬约束

违反任一条会直接导致页面异常，写代码前先确认。

| 编号 | 约束 |
| --- | --- |
| **R1** | uni-app 只通过 easycom 消费 `weui-uniapp-design/uni-app/*.vue`；命令式 API 从 `weui-uniapp-design/uni-app` 导入。不要在 uni-app 页面中导入根入口、`/vue` 或 `/ssr`。 |
| **R2** | 基础样式二选一：`weui/dist/style/weui.css`，或微信小程序 `useExtendedLib.weui`。两者不要同时引入。uni-app 下组件补充样式随 SFC 自带，无需再引 `index.css`；Vue 3 使用 `/ssr` 入口时才需要显式引入 `index.css`。 |
| **R3** | 命令式弹层依赖宿主组件：纯 Vue 3 在根组件挂一次 `<weui-overlay-host />`；uni-app 在需要命令式弹层的**页面模板内**挂载。多页宿主按挂载顺序成栈、栈顶生效，`navigateBack` 后自动回到上一页宿主。缺宿主时行为不一致（Dialog 抛错、Actionsheet/Picker 降级为取消、Toast 静默），见 `components-feedback.md`。 |
| **R4** | 复合结构按固定层级组合：表单控件区写 `<weui-cell-group form><weui-cells>…</weui-cells></weui-cell-group>`；`weui-checkbox-group` / `weui-radio-group` 自带分组与 Cells，不要再包 CellGroup。 |
| **R5** | 内置 `weui-*` 视觉修饰用语义 prop 表达（`form` / `checkbox` / `radio` / `after-title` / `access` / `link` / `primary` / `msg`），`ext-class` 只承载业务自定义 class。 |
| **R6** | `ext-class`、原生 `style`、`aria-*`、`data-*` 绑定到主视觉/交互锚点；`wrapper-class` 只用于有独立包装层的组件：clearable Input、swipe Cell、Actionsheet、Dialog、HalfScreenDialog、Picker、Toast。 |

## 参考索引

按任务加载对应文件，不要一次读完全部参考。跨类别页面（如表单页同时用到 Form / Cell / Button）按需组合。

| 任务 | 读取 |
| --- | --- |
| 首次接入、入口选择、easycom、样式、平台差异、排错 | `references/integration.md` |
| 基础展示：Button / Badge / Icon / Loading / Progress / Loadmore / Article / Flex / Footer | `references/components-basic.md` |
| 布局与导航：Cell / CellGroup / Cells / Grid / Panel / MediaBox / Preview / Agree / Navbar / Tabbar / Steps / Msg | `references/components-layout.md` |
| 表单：Form / Input / Textarea / Select / Checkbox / Radio / Switch / Searchbar / Uploader | `references/components-form.md` |
| 反馈与弹层：OverlayHost / Dialog / Actionsheet / HalfScreenDialog / Toast / Toptips / Picker / Gallery / Slideview；缺宿主时的降级行为 | `references/components-feedback.md` |
| 配色 / 字号 / 间距 / 圆角 / 主题覆盖 / 组件选型 | `references/design-spec.md` |
| 新建 uni-app 项目配置 | `assets/template-pages.json`（`pages.json` 模板，含 easycom 段；最小 easycom 片段见 `references/integration.md` §3.1） |

## 回答契约

1. **API 用表格**：列为「名称 / 类型 / 默认值 / 说明」；类型写联合字面量，无默认值写 `—`。标「必填」只表示 TypeScript 类型要求，组件运行时并不校验，漏传不会有警告。
2. **示例可直接复制**：给出完整 `<template>` 片段，属性一律 kebab-case，事件用 `@event`；不要给伪代码。
3. **标注平台差异**：只在确实存在差异时说明（例如 `openType` 仅小程序、Uploader 在 H5 用原生 file input）；无差异不要加「两端都支持」之类的空话。
4. **弹层给两种用法**：声明式用 `v-model:visible`（不可写成 `v-model`），命令式用 `Dialog.show()` 等；两者不要在同一处混用。
5. **样式问题给依据**：引用 WeUI CSS 变量名与具体 px 值，并说明改动会波及哪些组件。
6. **不编造 API**：参考文件未列出的 prop / slot / event，说明「文档未覆盖」，并指引用户以已安装版本的类型声明核对（`node_modules/weui-uniapp-design/dist/vue3/types/`）。
7. **本地复制产物的项目**：把 easycom 的 `weui-uniapp-design/uni-app/$1.vue` 换成 `@/components/weui/$1.vue`，并提醒连同产物目录里的 `.ts` 文件一起复制，否则组件内部依赖会解析失败。

## 维护与更新

- **事实来源优先级**：组件源码接口（`packages/components/src/**/*.vue`）> `dist/uni-app/*.vue` 产物 > 在线文档 > 本 Skill。发现冲突时以源码为准并回写本 Skill。
- **基准版本**：`weui-uniapp-design@0.3.10`（见 `packages/components/package.json`）。升级主/次版本后重新核对组件数量与 props。
- **触发更新的变更**：新增 / 删除 / 重命名组件；props、events、slots 变动；入口或 easycom 规则变化；平台差异随转换器调整。
- **同步清单**：`references/components-*.md` 四个文件、`references/integration.md`、`references/design-spec.md`，以及 `docs/guide/skills.md` 的目录表；组件总数只在 description 出现一次，增删组件时同步修改。
- **计数口径**：45 按 `packages/components/src/index.ts` 的导出组件计；`weui-picker-group` 是 Picker 的内部列组件，不单独导出，但产物中可用同名标签。
- **文档格式契约**（`skill-api-consistency` 测试依赖）：组件章节以 `## <weui-x>` 标题或 `**weui-x Props**` 子标题开头；Props 用四列表格，首列为 camelCase 名称；事件行以 `**Events**：` 开头、事件名用反引号包裹；插槽行以 `**Slots**：` 开头，或改用「槽位 / 用途」两列表格。`extClass`、`wrapperClass`、`zIndex` 已在 SKILL.md 与 `components-feedback.md` 统一声明，不需逐表重复。
- **校验命令**：`pnpm --filter weui-uniapp-design test`。其中 `semantic-modifier-usage` 扫描本 Skill 的 modifier 写法，`skill-api-consistency` 校验组件章节覆盖、Props / Events / Slots 与源码接口一致、以及 description 中的组件数量；改产物后再跑 `pnpm build:uni-app && pnpm check:uni-app`。
