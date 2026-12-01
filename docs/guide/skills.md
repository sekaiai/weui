# Skills（AI 辅助开发）

项目内置一个名为 `weui-uniapp-setup` 的 Skill，为 AI 编程工具提供组件库的集成与使用参考：45 个导出组件的 API（Props / Events / Slots / 示例 / 平台差异）、接入与排错、WeUI 设计规范、easycom 配置。支持 Agent Skills 格式的工具（Claude Code、Trae、Cursor、WorkBuddy 等）会自动匹配并加载，无需手动粘贴文档。

## 安装

所有工具均支持**项目级**安装：把 `skills/weui-uniapp-setup/` 目录复制到对应工具的项目 Skills 目录，重启工具后自动发现。

| 工具 | 项目级目录 | 安装命令 |
| --- | --- | --- |
| Claude Code | `.claude/skills/` | `mkdir -p .claude/skills && cp -R skills/weui-uniapp-setup .claude/skills/` |
| Codex | `.codex/skills/` | `mkdir -p .codex/skills && cp -R skills/weui-uniapp-setup .codex/skills/` |
| Trae | `.trae/skills/` | `mkdir -p .trae/skills && cp -R skills/weui-uniapp-setup .trae/skills/` |
| WorkBuddy | `.workbuddy/skills/` | `mkdir -p .workbuddy/skills && cp -R skills/weui-uniapp-setup .workbuddy/skills/` |
| Cursor | `.cursor/skills/` | `mkdir -p .cursor/skills && cp -R skills/weui-uniapp-setup .cursor/skills/` |

## 使用

安装后，在对话中询问组件用法、API 细节、接入配置、样式规范或排查渲染问题时，AI 工具会根据 `SKILL.md` 的 description 自动加载，并按任务读取对应参考文件：

| 问题类型 | 读取文件 |
| --- | --- |
| 接入方式、入口选择、easycom、样式、平台差异、排错 | `references/integration.md` |
| 基础展示组件 API | `references/components-basic.md` |
| 布局、导航与结果页组件 API | `references/components-layout.md` |
| 表单组件 API | `references/components-form.md` |
| 反馈与弹层组件 API | `references/components-feedback.md` |
| 色彩、排版、间距、圆角、组件选型 | `references/design-spec.md` |
| uni-app 项目配置模板 | `assets/template-pages.json`、`assets/easycom-snippet.json` |

`SKILL.md` 还定义了六条硬约束（入口隔离、样式来源、弹层宿主、复合结构、语义化修饰、定制锚点）与回答契约：Props 用表格、示例可直接复制、标注平台差异、弹层同时给出声明式与命令式用法。

## 当前包入口约定

- Vue 3 / H5 默认从 `weui-uniapp-design` 导入，组件补充 CSS 自动加载；官方 `weui/dist/style/weui.css` 仍需由应用引入。
- SSR 或 Node 原生加载使用 `weui-uniapp-design/ssr`，该入口不加载 CSS。
- uni-app 使用 `weui-uniapp-design/uni-app/*.vue` 配置 easycom，命令式 API 从 `weui-uniapp-design/uni-app` 导入；不要从 Vue 3 根入口导入。

## 目录结构

```text
skills/weui-uniapp-setup/
├── SKILL.md                        # 定位、触发、硬约束、参考索引、回答契约
├── assets/
│   ├── easycom-snippet.json        # 最小 easycom 配置片段
│   └── template-pages.json         # 新项目的 pages.json 模板
└── references/
    ├── integration.md              # 安装、入口矩阵、样式、复合结构、平台差异、排错
    ├── components-basic.md         # 基础展示组件
    ├── components-layout.md        # 布局、导航、结果页组件
    ├── components-form.md          # 表单组件
    ├── components-feedback.md      # 反馈与弹层组件
    └── design-spec.md              # WeUI 设计规范与评审清单
```

## 维护约定

- **事实来源**：组件源码接口（`packages/components/src/**/*.vue`）优先于产物与文档；发现 Skill 与源码不一致时以源码为准并回写 Skill。
- **自动校验**：`pnpm --filter weui-uniapp-design test` 中的 `skill-api-consistency` 会比对 Skill 章节与源码的 Props / Events / Slots，并校验 description 里的组件数量；`semantic-modifier-usage` 会扫描 Skill 中的 modifier 写法。修改参考文件时保持既定的表格与 `**Events**` / `**Slots**` 格式。
- **同步范围**：组件增删或 props/events/slots 变更时，同步更新 `references/components-*.md`、`SKILL.md` 的组件数量、本页说明。
- **基准版本**：当前对齐 `weui-uniapp-design@0.3.10`。

## 注意事项

- 组件 API 以 Skill 内参考文档为准；若与已安装的发布版本不一致，以发布版本的类型声明为准。
- Skill 说明 `ext-class`、原生 `style` 与 `wrapper-class` 的定制边界；其中 `wrapper-class` 仅适用于真实存在结构包装层的组件。
- 修改 `skills/` 下的文件后，已安装到其他工具目录的副本需要重新复制才会生效。
