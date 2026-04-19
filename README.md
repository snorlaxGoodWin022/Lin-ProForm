# ProForm

基于 Element Plus 的 Vue 3 动态表单组件，支持配置化生成、自动校验、字段联动、搜索表单、数组子表单。

## 特性

- **配置化生成** — JSON Schema 自动生成表单，无需手写模板
- **15+ 控件类型** — input / password / textarea / number / select / radio / checkbox / switch / date / daterange / datetime / datetimerange / time / cascader / slider / rate / color
- **自动校验** — 7 种预设规则 + 自定义校验函数 + 跨字段校验 + 异步校验
- **字段联动** — 表达式引擎控制字段 visible / disabled，依赖图自动传播更新
- **搜索表单** — 独立 SearchForm 组件，支持折叠展开、搜索/重置
- **数组字段** — 动态增删子表单列表，递归校验
- **TypeScript** — 完整类型定义，导出 FormSchema / FieldSchema / Expression 等类型

## 安装

```bash
pnpm add pro-form element-plus
```

## 快速开始

### 全局注册

```ts
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import ProForm from 'pro-form'
import 'pro-form/style.css'

const app = createApp(App)
app.use(ElementPlus)
app.use(ProForm)
```

### 按需引入

```vue
<script setup lang="ts">
import { ProForm, SearchForm } from 'pro-form'
import 'pro-form/style.css'
</script>
```

---

## 基础表单

通过 `FormSchema` 描述表单结构，传入 `ProForm` 组件即可渲染。

```vue
<template>
  <ProForm :schema="schema" @submit="handleSubmit" />
</template>

<script setup lang="ts">
import { ProForm, type FormSchema } from 'pro-form'

const schema: FormSchema = {
  labelWidth: '120px',
  fields: [
    {
      name: 'username',
      type: 'input',
      label: '用户名',
      rules: ['required'],
      props: { maxlength: 20 },
    },
    {
      name: 'password',
      type: 'password',
      label: '密码',
      rules: ['required'],
    },
    {
      name: 'email',
      type: 'input',
      label: '邮箱',
      rules: ['required', 'email'],
    },
    {
      name: 'age',
      type: 'number',
      label: '年龄',
      min: 0,
      max: 150,
    },
    {
      name: 'gender',
      type: 'radio',
      label: '性别',
      options: [
        { label: '男', value: 'male' },
        { label: '女', value: 'female' },
      ],
    },
    {
      name: 'hobbies',
      type: 'checkbox',
      label: '爱好',
      options: [
        { label: '篮球', value: 'basketball' },
        { label: '足球', value: 'football' },
        { label: '游泳', value: 'swimming' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      label: '状态',
      options: [
        { label: '启用', value: 1 },
        { label: '禁用', value: 0 },
      ],
    },
    {
      name: 'birthday',
      type: 'date',
      label: '出生日期',
    },
    {
      name: 'description',
      type: 'textarea',
      label: '个人简介',
      props: { rows: 4, maxlength: 200 },
    },
  ],
}

function handleSubmit(values: Record<string, any>) {
  console.log('提交数据:', values)
}
</script>
```

`type: 'checkbox'` 且有 `options` 时渲染为多选组；无 `options` 时渲染为单个勾选框，通过 `props.label` 设置文案。

---

## 字段联动

通过 `visible` / `disabled` 表达式 + `dependencies` 声明依赖关系，字段值变化时自动更新关联字段的状态。

### 条件显示

选择「个人」时显示身份证号，选择「企业」时显示营业执照：

```ts
const schema: FormSchema = {
  fields: [
    {
      name: 'type',
      type: 'select',
      label: '类型',
      rules: ['required'],
      options: [
        { label: '个人', value: 'person' },
        { label: '企业', value: 'company' },
      ],
    },
    {
      name: 'idCard',
      type: 'input',
      label: '身份证号',
      rules: ['required', 'idCard'],
      // type 为 person 时才显示
      visible: { $eq: ['type', 'person'] },
      dependencies: ['type'],
    },
    {
      name: 'businessLicense',
      type: 'input',
      label: '营业执照',
      rules: ['required'],
      // type 为 company 时才显示
      visible: { $eq: ['type', 'company'] },
      dependencies: ['type'],
    },
  ],
}
```

### 数值比较联动

年龄小于 18 时显示监护人同意开关：

```ts
{
  name: 'parentConsent',
  type: 'switch',
  label: '监护人同意',
  visible: { $lt: ['age', 18] },
  dependencies: ['age'],
}
```

### 工作原理

- `dependencies` 声明当前字段依赖哪些字段
- 依赖字段值变化时，ProForm 通过 BFS 遍历依赖图更新所有受影响字段的 visible / disabled 状态
- 不可见的字段自动跳过校验

---

## 表达式语法

`visible` 和 `disabled` 接受 `Expression` 对象或布尔值。支持嵌套组合。

### 比较运算

```ts
{ $eq: ['fieldName', 'value'] }      // 等于
{ $ne: ['fieldName', 'value'] }      // 不等于
{ $gt: ['fieldName', 10] }           // 大于
{ $gte: ['fieldName', 10] }          // 大于等于
{ $lt: ['fieldName', 100] }          // 小于
{ $lte: ['fieldName', 100] }         // 小于等于
```

### 集合运算

```ts
{ $in: ['fieldName', ['a', 'b']] }   // 值在列表中（数组字段时判断交集）
{ $nin: ['fieldName', ['a', 'b']] }  // 值不在列表中
```

### 空值判断

```ts
{ $empty: 'fieldName' }              // 为空（undefined / null / '' / []）
{ $notEmpty: 'fieldName' }           // 不为空
```

### 逻辑组合

```ts
{ $and: [{ $eq: ['a', 1] }, { $eq: ['b', 2] }] }  // 全部满足
{ $or: [{ $eq: ['a', 1] }, { $eq: ['b', 2] }] }   // 任一满足
{ $not: { $eq: ['a', 1] } }                         // 取反
```

---

## 校验规则

### 预设规则

直接传字符串即可，共 7 种：

```ts
rules: ['required', 'email', 'phone', 'idCard', 'url', 'integer', 'number']
```

| 规则 | 说明 |
|------|------|
| `required` | 必填（自动生成「{label}不能为空」提示） |
| `email` | 邮箱格式 |
| `phone` | 手机号格式（1开头11位） |
| `idCard` | 身份证号格式 |
| `url` | URL 格式 |
| `integer` | 整数 |
| `number` | 数字（含小数） |

### 长度 / 范围限制

```ts
{
  name: 'password',
  type: 'password',
  label: '密码',
  rules: [
    'required',
    { min: 6, max: 20, message: '密码长度为 6-20 个字符' },
  ],
}
```

### 自定义校验函数

`validator` 接收当前值和完整表单数据，返回 `true` / 错误信息字符串 / `Promise`。

```ts
{
  name: 'confirmPassword',
  type: 'password',
  label: '确认密码',
  rules: [
    'required',
    {
      validator: (value, formData) => {
        if (value !== formData.password) {
          return '两次密码输入不一致'
        }
        return true
      },
    },
  ],
  dependencies: ['password'],  // password 变化时重新校验此字段
}
```

### 跨字段校验

结合 `dependencies` 声明依赖，当依赖字段变化时自动触发当前字段的重新校验。

```ts
{
  name: 'agreement',
  type: 'checkbox',
  label: '用户协议',
  props: { label: '我已阅读并同意用户协议' },
  rules: [
    {
      validator: (value) => value === true,
      message: '请勾选用户协议',
    },
  ],
}
```

---

## 搜索表单

`SearchForm` 是独立的搜索场景组件，使用 inline 布局，支持折叠展开。

```vue
<template>
  <SearchForm :schema="searchSchema" @search="handleSearch" />
</template>

<script setup lang="ts">
import { SearchForm, type SearchSchema } from 'pro-form'

const searchSchema: SearchSchema = {
  collapse: true,         // 开启折叠
  collapseRows: 1,        // 折叠时显示 1 行（约 3 个字段）
  labelWidth: '80px',
  fields: [
    { name: 'name', type: 'input', label: '姓名' },
    {
      name: 'status',
      type: 'select',
      label: '状态',
      options: [
        { label: '全部', value: '' },
        { label: '启用', value: 1 },
        { label: '禁用', value: 0 },
      ],
    },
    { name: 'department', type: 'select', label: '部门',
      options: [
        { label: '研发部', value: 'dev' },
        { label: '产品部', value: 'product' },
      ],
    },
    { name: 'dateRange', type: 'daterange', label: '创建时间' },
    { name: 'email', type: 'input', label: '邮箱' },
  ],
}

function handleSearch(values: Record<string, any>) {
  console.log('搜索:', values)
}
</script>
```

支持输入框 Enter 键触发搜索，重置按钮将所有字段恢复默认值。

---

## 数组字段（子表单）

`type: 'array'` 的字段可以动态增删子表单项。每项是一个独立的 `ProForm` 实例，通过 `itemSchema` 定义子表单结构。

```vue
<template>
  <ProForm :schema="schema" @submit="handleSubmit" />
</template>

<script setup lang="ts">
import { ProForm, type FormSchema } from 'pro-form'

const schema: FormSchema = {
  labelWidth: '120px',
  fields: [
    {
      name: 'title',
      type: 'input',
      label: '表单标题',
      rules: ['required'],
    },
    {
      name: 'contacts',
      type: 'array',
      label: '联系人',
      maxItems: 5,
      minItems: 1,
      itemSchema: {
        labelWidth: '100px',
        fields: [
          {
            name: 'name',
            type: 'input',
            label: '姓名',
            rules: ['required'],
          },
          {
            name: 'phone',
            type: 'input',
            label: '手机号',
            rules: ['phone'],
          },
          {
            name: 'email',
            type: 'input',
            label: '邮箱',
            rules: ['email'],
          },
          {
            name: 'role',
            type: 'select',
            label: '角色',
            options: [
              { label: '负责人', value: 'leader' },
              { label: '成员', value: 'member' },
              { label: '顾问', value: 'advisor' },
            ],
          },
        ],
      },
    },
  ],
}

function handleSubmit(values: Record<string, any>) {
  // 提交时去除内部 __id 字段
  const cleaned = {
    ...values,
    contacts: values.contacts?.map(({ __id, ...rest }: any) => rest),
  }
  console.log(cleaned)
}
</script>
```

数组字段说明：

- `maxItems` / `minItems` 控制项数范围，达到上限时添加按钮自动隐藏
- 子表单的校验独立执行，提交时递归校验所有子表单
- 每项内部通过 `__id` 追踪身份，提交时可按需去除

---

## 异步选项

select / radio / checkbox / cascader 支持通过 `asyncOptions` 异步加载选项列表。

```ts
{
  name: 'city',
  type: 'select',
  label: '城市',
  asyncOptions: async (formData) => {
    const res = await fetch(`/api/cities?province=${formData.province}`)
    return res.json()
  },
}
```

`asyncOptions` 接收当前表单数据作为参数，返回 `Promise<SelectOption[]>`。组件挂载时自动调用一次。

---

## 自定义插槽

当内置控件类型不满足需求时，可通过 `slot` 字段指定插槽名，自行渲染内容。

```vue
<template>
  <ProForm :schema="schema" @submit="handleSubmit">
    <template #customField="{ value, field, disabled, onChange }">
      <el-input-number
        :model-value="value"
        :disabled="disabled"
        @change="onChange"
      />
    </template>
  </ProForm>
</template>

<script setup lang="ts">
const schema: FormSchema = {
  fields: [
    {
      name: 'amount',
      type: 'input',
      label: '金额',
      slot: 'customField',  // 指定插槽名
    },
  ],
}
</script>
```

插槽 props：`{ value, field, disabled, onChange }`

---

## 表单实例方法

通过 `ref` 获取表单实例，调用暴露的方法。

```vue
<template>
  <ProForm ref="formRef" :schema="schema" :show-submit="false" />
  <el-button @click="submit">手动提交</el-button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { FormInstance } from 'pro-form'

const formRef = ref()

async function submit() {
  const valid = await formRef.value?.validate()
  if (valid) {
    const values = formRef.value?.getValues()
    console.log(values)
  }
}
</script>
```

可用方法：

| 方法 | 说明 |
|------|------|
| `validate()` | 校验全部字段（含子表单），返回 `Promise<boolean>` |
| `validateField(props?)` | 校验指定字段 |
| `resetFields()` | 重置所有字段为初始值 |
| `clearValidate(props?)` | 清除校验状态 |
| `getValues()` | 获取全部字段值 |
| `setValues(values)` | 批量设置字段值 |

---

## Schema 配置参考

### FormSchema

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `fields` | `FieldSchema[]` | — | 字段配置（必填） |
| `labelWidth` | `string \| number` | `'100px'` | 标签宽度 |
| `labelPosition` | `'left' \| 'right' \| 'top'` | `'right'` | 标签位置 |
| `inline` | `boolean` | `false` | 行内表单 |
| `size` | `'large' \| 'default' \| 'small'` | `'default'` | 尺寸 |
| `disabled` | `boolean` | `false` | 全局禁用 |
| `gutter` | `number` | `20` | 栅格间隔（px） |

### FieldSchema

| 属性 | 类型 | 说明 |
|------|------|------|
| `name` | `string` | 字段名（必填） |
| `type` | `FieldType` | 控件类型（必填） |
| `label` | `string` | 标签文本 |
| `value` | `any` | 默认值 |
| `defaultValue` | `any` | 默认值（备选） |
| `placeholder` | `string` | 占位文本 |
| `rules` | `ValidationRule[]` | 校验规则 |
| `options` | `SelectOption[]` | 选项列表 |
| `asyncOptions` | `(formData) => Promise<SelectOption[]>` | 异步加载选项 |
| `visible` | `boolean \| Expression` | 条件显示 |
| `disabled` | `boolean \| Expression` | 条件禁用 |
| `readonly` | `boolean` | 只读 |
| `dependencies` | `string[]` | 依赖字段列表 |
| `props` | `Record<string, any>` | 传给 Element Plus 组件的属性 |
| `formItemProps` | `Record<string, any>` | 传给 `el-form-item` 的属性 |
| `slot` | `string` | 自定义插槽名 |
| `span` | `number` | 栅格占列数 |
| `min` | `number` | 最小值（number/slider/rate） |
| `max` | `number` | 最大值（number/slider/rate） |
| `step` | `number` | 步长 |
| `precision` | `number` | 小数精度 |
| `format` | `string` | 日期显示格式 |
| `valueFormat` | `string` | 日期绑定值格式 |
| `itemSchema` | `FormSchema` | 数组字段的子表单 schema |
| `maxItems` | `number` | 数组字段最大项数 |
| `minItems` | `number` | 数组字段最小项数 |

### SearchSchema

继承 `FormSchema`（去掉 `inline`），额外属性：

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `collapse` | `boolean` | `false` | 开启折叠 |
| `collapseRows` | `number` | `1` | 折叠时显示的行数 |
| `searchButton` | `boolean` | `true` | 显示搜索按钮 |
| `resetButton` | `boolean` | `true` | 显示重置按钮 |
| `searchText` | `string` | `'搜索'` | 搜索按钮文案 |
| `resetText` | `string` | `'重置'` | 重置按钮文案 |

### ProForm Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `schema` | `FormSchema` | — | 表单配置（必填） |
| `modelValue` | `Record<string, any>` | `{}` | 双向绑定的表单值 |
| `initialValues` | `Record<string, any>` | `{}` | 初始值 |
| `showSubmit` | `boolean` | `true` | 显示底部提交/重置按钮 |
| `submitText` | `string` | `'提交'` | 提交按钮文案 |
| `resetText` | `string` | `'重置'` | 重置按钮文案 |
| `loading` | `boolean` | `false` | 提交按钮加载状态 |

### ProForm Events

| 事件 | 参数 | 说明 |
|------|------|------|
| `submit` | `values: Record<string, any>` | 校验通过后提交 |
| `reset` | — | 重置表单 |
| `update:modelValue` | `values: Record<string, any>` | 表单值变化 |
| `change` | `values: Record<string, any>` | 表单值变化 |

### 支持的字段类型

| 类型 | 控件 |
|------|------|
| `input` | 输入框 |
| `password` | 密码框 |
| `textarea` | 文本域 |
| `number` | 数字输入框 |
| `select` | 下拉选择 |
| `radio` | 单选框组 |
| `checkbox` | 复选框组 / 单个勾选框 |
| `switch` | 开关 |
| `date` | 日期选择 |
| `daterange` | 日期范围 |
| `datetime` | 日期时间选择 |
| `datetimerange` | 日期时间范围 |
| `time` | 时间选择 |
| `cascader` | 级联选择 |
| `slider` | 滑块 |
| `rate` | 评分 |
| `color` | 颜色选择 |
| `array` | 数组字段（动态子表单） |

---

## 开发

```bash
pnpm install        # 安装依赖
pnpm dev            # 启动开发服务器（examples 演示页）
pnpm build:lib      # 构建库产物
pnpm build          # 类型检查 + 构建
pnpm type-check     # 类型检查
```

## License

MIT
