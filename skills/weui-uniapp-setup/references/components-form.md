# 表单组件

Form / Input / Textarea / Select / Checkbox / Radio / Switch / Searchbar / Uploader。

表单页的整体结构（CellGroup → Cells → Cell）见 `integration.md` §5。

所有组件都支持 `ext-class`（业务自定义 class），并接受原生 `style`、`aria-*`、`data-*`；下文表格不逐条列出 `ext-class`。

## `<weui-form>` 表单外壳

表单页的唯一定义结构：标题区、控件区、提示区、操作区、附加区都由组件内部固定生成。标题与描述是 **props**，不是 slot。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `—` | 标题 |
| desc | `string` | `—` | 描述 |
| textAlign | `'left' \| 'right'` | `—` | 标题文字区对齐，未传时居中 |
| bottomFixed | `boolean` | `false` | 底部操作区悬浮 |

**Slots**

| 槽位 | 用途 |
| --- | --- |
| `hd` | 标题区之前的自定义内容 |
| `default` | 控件区（`.weui-form__control-area`），唯一的控件入口 |
| `tips` | 操作区上方提示 |
| `opr` | 操作区（主按钮） |
| `tips-b` | 操作区下方提示 |
| `extra` | 底部附加区 |

底部四区固定按 `tips → opr → tips-b → extra` 顺序渲染，未提供时自动省略。**没有** `title`、`desc`、`footer`、`control` 槽位。

**示例**

```vue
<weui-form title="完善资料" desc="以下信息仅用于账号安全">
  <weui-cell-group form>
    <weui-cells>
      <weui-cell label="昵称">
        <weui-input v-model="form.nickname" placeholder="请输入昵称" />
      </weui-cell>
      <weui-cell label="手机号">
        <weui-input v-model="form.phone" type="number" placeholder="请输入手机号" />
      </weui-cell>
    </weui-cells>
  </weui-cell-group>
  <template #opr>
    <weui-button type="primary" display="block" @click="submit">保存</weui-button>
  </template>
  <template #tips>提交即表示同意服务条款</template>
</weui-form>
```

## `<weui-input>` 单行输入

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 绑定值（`v-model`） |
| placeholder | `string` | `—` | 占位文字 |
| type | `'text' \| 'number' \| 'idcard' \| 'digit' \| 'password' \| 'safe-password' \| 'nickname'` | `'text'` | 输入类型 |
| disabled | `boolean` | `false` | 禁用 |
| readonly | `boolean` | `false` | 只读 |
| maxlength | `number` | `140` | 最大长度，`-1` 不限制 |
| clearable | `boolean` | `false` | 显示清除按钮 |
| focus | `boolean` | `false` | 获取焦点 |
| autoFocus | `boolean` | `false` | 小程序 `auto-focus` 兼容入口，等同 `focus` |
| confirmType | `'send' \| 'search' \| 'next' \| 'go' \| 'done'` | `'done'` | 键盘右下角按钮 |

**Events**：`update:modelValue`、`input`、`change`、`focus`、`blur`、`confirm`、`clear`、`keyboardheightchange`、`nicknamereview`

**示例**

```vue
<weui-input v-model="phone" type="number" placeholder="请输入手机号" clearable />
<weui-input v-model="password" type="password" placeholder="请输入密码" />
```

**平台差异**：`safe-password` / `nickname` 仅微信小程序生效，H5 降级为普通文本输入；`password` 在 H5 映射为原生密码框；`focus` 在 H5 通过组件内 `ref.focus()` 实现。

## `<weui-textarea>` 多行输入

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 绑定值（`v-model`） |
| placeholder | `string` | `—` | 占位文字 |
| rows | `number` | `3` | 可见行数 |
| maxlength | `number` | `200` | 最大长度 |
| showCount | `boolean` | `true` | 显示字数统计 |
| label | `string` | `—` | 左侧标签 |
| disabled | `boolean` | `false` | 禁用 |
| warn | `boolean` | `false` | 警告配色 |
| primary | `boolean` | `false` | 内容顶部对齐 |
| vertical | `boolean` | `false` | 垂直布局（标签在上） |

**Events**：`update:modelValue`、`change`

```vue
<weui-textarea v-model="remark" placeholder="补充说明" :maxlength="500" :rows="4" />
```

## `<weui-select>` 下拉选择

原生 `<select>` 的 WeUI 样式封装，选项通过 `default` slot 传入。

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 绑定值（`v-model`） |
| placeholder | `string` | `—` | 占位项（渲染为禁用 option） |
| disabled | `boolean` | `false` | 禁用 |
| before | `boolean` | `false` | 选择器在左 |
| after | `boolean` | `false` | 选择器在右；提供 `label` 且未设 `before` 时自动启用 |
| label | `string` | `—` | 左侧标签 |

**Events**：`update:modelValue`、`change`

**Slots**：`default`（`<option>` 列表）

```vue
<weui-select v-model="city" label="城市" placeholder="请选择">
  <option value="bj">北京</option>
  <option value="sh">上海</option>
</weui-select>
```

**平台差异**：依赖原生 `<select>` / `<option>`，仅 H5（含 uni-app H5）可靠可用；微信小程序不支持原生 select，需要下拉选择时改用 `<weui-picker>`。

## `<weui-checkbox>` / `<weui-checkbox-group>` 复选框

**weui-checkbox Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `string` | 必填 | 标识值，`change` 事件回传 |
| label | `string` | `''` | 显示文字 |
| disabled | `boolean` | `false` | 禁用 |
| checked | `boolean` | `false` | 独立使用时的选中态（组内由 group 控制） |

**Events**（Checkbox）：`update:checked`、`change`

**Slots**（Checkbox）：`default`

**weui-checkbox-group Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string[]` | `[]` | 选中值数组（`v-model`） |
| disabled | `boolean` | `false` | 禁用全部子项 |
| title | `string` | `—` | 组标题 |
| tips | `string` | `—` | 底部提示 |
| form | `boolean` | `false` | 表单型分组 |
| ariaRole | `string` | `—` | 根元素 `aria-role` |

**Events**（CheckboxGroup）：`update:modelValue`、`change`

**Slots**（CheckboxGroup）：`title`、`default`、`tips`

```vue
<weui-checkbox-group v-model="hobbies" title="兴趣" tips="可多选">
  <weui-checkbox value="reading" label="阅读" />
  <weui-checkbox value="sports" label="运动" />
</weui-checkbox-group>
```

> 独立使用的单个复选框绑 `v-model:checked`；放进 group 后不要再单独绑定，由 group 的 `modelValue` 统一驱动。

## `<weui-radio>` / `<weui-radio-group>` 单选框

**weui-radio Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `string` | 必填 | 选项值 |
| label | `string` | `—` | 显示文字 |
| disabled | `boolean` | `false` | 禁用 |

**Events**（Radio）：`change`

**Slots**（Radio）：`default`

**weui-radio-group Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 当前选中值（`v-model`） |
| name | `string` | `''` | H5 原生 radio 的 name 分组名 |
| disabled | `boolean` | `false` | 禁用全部子项 |
| title | `string` | `—` | 组标题 |
| tips | `string` | `—` | 底部提示 |
| form | `boolean` | `false` | 表单型分组 |

**Events**（RadioGroup）：`update:modelValue`、`change`

**Slots**（RadioGroup）：`title`、`default`、`tips`

```vue
<weui-radio-group v-model="gender" title="性别">
  <weui-radio value="male" label="男" />
  <weui-radio value="female" label="女" />
</weui-radio-group>
```

## `<weui-switch>` 开关

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `boolean` | `false` | 开关状态（`v-model`） |
| label | `string` | `''` | 左侧说明文字 |
| disabled | `boolean` | `false` | 禁用 |
| cp | `boolean` | `false` | 品牌色样式 |

**Events**：`update:modelValue`、`change`

```vue
<weui-switch v-model="notifyEnabled" label="接收通知" />
```

> 小程序端渲染原生 `switch` 组件；需要与 Cell 组合时，把开关放进 `<weui-cell>` 的 `default` slot。

## `<weui-searchbar>` 搜索栏

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 搜索词（`v-model`） |
| placeholder | `string` | `'搜索'` | 占位文字 |
| cancelText | `string` | `'取消'` | 取消按钮文字 |
| searchButtonText | `string` | `—` | 搜索按钮文字；不传则不显示搜索按钮 |
| focus | `boolean` | `false` | 自动聚焦 |
| mode | `'filled' \| 'filled-grey' \| 'outlined' \| 'homepage'` | `'filled'` | 视觉模式 |
| words | `string` | `''` | 搜索框前缀词，用于 `filled` / `filled-grey` |
| showBackButton | `boolean` | `false` | 显示返回按钮 |
| homepageText | `string` | `''` | 首页模式展示文字（`homepage`） |
| showCamera | `boolean` | `true` | 首页模式是否显示拍照入口 |

**Events**：`update:modelValue`、`focus`、`blur`、`confirm`、`cancel`、`clear`、`search`、`back`、`camera`

```vue
<weui-searchbar v-model="keyword" placeholder="搜索商品" @search="onSearch" @cancel="onCancel" />
<weui-searchbar v-model="kw" mode="homepage" homepage-text="搜索商品" @search="onSearch" />
```

## `<weui-uploader>` 上传

**Props**

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| files | `UploaderFile[]` | `[]` | `{ url, status?, statusText? }[]`，由业务维护 |
| title | `string` | `—` | 标题 |
| tips | `string` | `—` | 提示文字 |
| count | `number` | `9` | 最大数量 |
| showHeader | `boolean` | `true` | 显示标题与提示区 |
| accept | `'image' \| 'file'` | `'image'` | 选择类型 |

**Events**：`select`（选中新文件）、`select-fail`、`preview`、`delete`、`exceed`（超出数量）

```vue
<weui-uploader
  :files="images"
  title="上传凭证"
  tips="最多 3 张，支持 jpg / png"
  :count="3"
  @select="onSelect"
  @delete="onDelete"
  @preview="onPreview"
  @exceed="onExceed"
/>
```

**平台差异**：H5 使用 `<input type="file">`；小程序调用 `uni.chooseImage` / `uni.chooseFile`，并支持长按删除。`files` 是受控数据，组件只发事件，不自行上传。
