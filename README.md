# ProForm

基于 Element Plus 的 Vue 3 动态表单组件，支持配置化生成、自动校验、字段联动。

## 特性

- 🚀 **配置化生成** - JSON Schema 自动生成表单
- 📦 **15+ 控件类型** - input/select/date/radio/checkbox/switch/number/cascader 等
- ✅ **自动校验** - 预设规则 + 自定义规则，支持异步校验
- 🔗 **字段联动** - visible/disabled 表达式，依赖自动更新
- 🔍 **搜索表单** - 折叠展开、搜索/重置按钮
- 📡 **异步选项** - select 等支持异步加载 options
- 💪 **TypeScript** - 完整类型定义

## 安装

```bash
npm install pro-form element-plus
# 或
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

## 使用示例

### 基础表单

```vue
<template>
  <ProForm :schema="schema" @submit="handleSubmit" />
</template>

<script setup lang="ts">
import { ProForm, type FormSchema } from 'pro-form'

const schema: FormSchema = {
  fields: [
    {
      name: 'username',
      type: 'input',
      label: '用户名',
      rules: ['required'],
    },
    {
      name: 'email',
      type: 'input',
      label: '邮箱',
      rules: ['required', 'email'],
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
  ],
}

function handleSubmit(values: any) {
  console.log('提交数据:', values)
}
</script>
```

### 字段联动

```vue
<template>
  <ProForm :schema="schema" @submit="handleSubmit" />
</template>

<script setup lang="ts">
const schema = {
  fields: [
    {
      name: 'type',
      type: 'select',
      label: '类型',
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
      // 条件显示：type === 'person'
      visible: { $eq: ['type', 'person'] },
      dependencies: ['type'],
    },
    {
      name: 'businessLicense',
      type: 'input',
      label: '营业执照',
      rules: ['required'],
      // 条件显示：type === 'company'
      visible: { $eq: ['type', 'company'] },
      dependencies: ['type'],
    },
  ],
}
</script>
```

### 搜索表单

```vue
<template>
  <SearchForm :schema="searchSchema" @search="handleSearch" />
</template>

<script setup lang="ts">
import { SearchForm, type SearchSchema } from 'pro-form'

const searchSchema: SearchSchema = {
  collapse: true,        // 支持折叠
  collapseRows: 1,       // 折叠时显示 1 行
  fields: [
    { name: 'name', type: 'input', label: '姓名' },
    { name: 'status', type: 'select', label: '状态', options: [...] },
    { name: 'dateRange', type: 'daterange', label: '时间' },
  ],
}

function handleSearch(values: any) {
  console.log('搜索:', values)
}
</script>
```

### 自定义校验

```vue
<script setup lang="ts">
const schema = {
  fields: [
    {
      name: 'password',
      type: 'password',
      label: '密码',
      rules: [
        'required',
        { min: 6, max: 20, message: '密码长度为 6-20 个字符' },
      ],
    },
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
      dependencies: ['password'],
    },
  ],
}
</script>
```

## Schema 配置

### FormSchema

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| fields | FieldSchema[] | - | 字段配置 |
| labelWidth | string \| number | '100px' | 标签宽度 |
| labelPosition | 'left' \| 'right' \| 'top' | 'right' | 标签位置 |
| inline | boolean | false | 行内表单 |
| size | 'large' \| 'default' \| 'small' | 'default' | 尺寸 |
| disabled | boolean | false | 禁用所有字段 |
| gutter | number | 20 | 栅格间隔 |

### FieldSchema

| 属性 | 类型 | 说明 |
|------|------|------|
| name | string | 字段名 |
| type | FieldType | 控件类型 |
| label | string | 标签文本 |
| value | any | 默认值 |
| placeholder | string | 占位文本 |
| rules | ValidationRule[] | 校验规则 |
| options | SelectOption[] | 选项列表 |
| visible | boolean \| Expression | 显示条件 |
| disabled | boolean \| Expression | 禁用条件 |
| dependencies | string[] | 依赖字段 |
| props | object | 传给组件的属性 |
| slot | string | 自定义插槽名 |

### 支持的字段类型

| 类型 | 说明 |
|------|------|
| input | 输入框 |
| password | 密码框 |
| textarea | 文本域 |
| number | 数字输入框 |
| select | 下拉选择 |
| radio | 单选框 |
| checkbox | 复选框 |
| switch | 开关 |
| date | 日期选择 |
| daterange | 日期范围 |
| datetime | 日期时间选择 |
| datetimerange | 日期时间范围 |
| time | 时间选择 |
| cascader | 级联选择 |
| slider | 滑块 |
| rate | 评分 |
| color | 颜色选择 |

### 预设校验规则

| 规则名 | 说明 |
|--------|------|
| required | 必填 |
| email | 邮箱格式 |
| phone | 手机号格式 |
| idCard | 身份证格式 |
| url | URL 格式 |
| integer | 整数 |
| number | 数字 |

### 表达式语法

```ts
// 等于
{ $eq: ['fieldName', 'value'] }

// 不等于
{ $ne: ['fieldName', 'value'] }

// 大于/小于
{ $gt: ['fieldName', 10] }
{ $lt: ['fieldName', 100] }

// 包含
{ $in: ['fieldName', ['value1', 'value2']] }

// 为空/不为空
{ $empty: 'fieldName' }
{ $notEmpty: 'fieldName' }

// 逻辑组合
{ $and: [{ $eq: ['a', 1] }, { $eq: ['b', 2] }] }
{ $or: [{ $eq: ['a', 1] }, { $eq: ['b', 2] }] }
{ $not: { $eq: ['a', 1] } }
```

## 开发

```bash
# 安装依赖
pnpm install

# 启动开发服务
pnpm dev

# 构建库
pnpm build:lib

# 类型检查
pnpm type-check
```

## License

MIT
