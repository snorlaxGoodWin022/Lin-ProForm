<template>
  <div class="app">
    <h1>ProForm 示例</h1>

    <!-- 基础表单示例 -->
    <section class="demo-section">
      <h2>1. 基础表单</h2>
      <ProForm
        :schema="basicSchema"
        @submit="handleBasicSubmit"
        @reset="handleReset"
      />
    </section>

    <!-- 字段联动示例 -->
    <section class="demo-section">
      <h2>2. 字段联动</h2>
      <ProForm
        :schema="dependencySchema"
        @submit="handleDependencySubmit"
      />
    </section>

    <!-- 搜索表单示例 -->
    <section class="demo-section">
      <h2>3. 搜索表单</h2>
      <SearchForm
        :schema="searchSchema"
        @search="handleSearch"
        @reset="handleSearchReset"
      />
      <div class="search-result">
        搜索参数: {{ JSON.stringify(searchParams, null, 2) }}
      </div>
    </section>

    <!-- 自定义校验示例 -->
    <section class="demo-section">
      <h2>4. 自定义校验</h2>
      <ProForm
        :schema="validationSchema"
        @submit="handleValidationSubmit"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ProForm, SearchForm, type FormSchema, type SearchSchema } from '../src'

// 基础表单配置
const basicSchema: FormSchema = {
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
      props: { maxlength: 20 },
    },
    {
      name: 'email',
      type: 'input',
      label: '邮箱',
      rules: ['required', 'email'],
    },
    {
      name: 'phone',
      type: 'input',
      label: '手机号',
      rules: ['phone'],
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

// 字段联动配置
const dependencySchema: FormSchema = {
  labelWidth: '120px',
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
      visible: { $eq: ['type', 'person'] },
      dependencies: ['type'],
    },
    {
      name: 'businessLicense',
      type: 'input',
      label: '营业执照',
      rules: ['required'],
      visible: { $eq: ['type', 'company'] },
      dependencies: ['type'],
    },
    {
      name: 'age',
      type: 'number',
      label: '年龄',
      min: 0,
      max: 150,
    },
    {
      name: 'parentConsent',
      type: 'switch',
      label: '监护人同意',
      visible: { $lt: ['age', 18] },
      dependencies: ['age'],
    },
  ],
}

// 搜索表单配置
const searchSchema: SearchSchema = {
  collapse: true,
  collapseRows: 1,
  labelWidth: '80px',
  fields: [
    {
      name: 'name',
      type: 'input',
      label: '姓名',
    },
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
    {
      name: 'department',
      type: 'select',
      label: '部门',
      options: [
        { label: '研发部', value: 'dev' },
        { label: '产品部', value: 'product' },
        { label: '运营部', value: 'operation' },
      ],
    },
    {
      name: 'dateRange',
      type: 'daterange',
      label: '创建时间',
    },
    {
      name: 'email',
      type: 'input',
      label: '邮箱',
    },
  ],
}

// 自定义校验配置
const validationSchema: FormSchema = {
  labelWidth: '120px',
  fields: [
    {
      name: 'password',
      type: 'password',
      label: '密码',
      rules: [
        'required',
        {
          min: 6,
          max: 20,
          message: '密码长度为 6-20 个字符',
        },
      ],
    },
    {
      name: 'confirmPassword',
      type: 'password',
      label: '确认密码',
      rules: [
        'required',
        {
          validator: (value: string, formData: any) => {
            if (value !== formData.password) {
              return '两次密码输入不一致'
            }
            return true
          },
          message: '两次密码输入不一致',
        },
      ],
      dependencies: ['password'],
    },
    {
      name: 'agreement',
      type: 'checkbox',
      label: '用户协议',
      props: { label: '我已阅读并同意用户协议' },
      rules: [
        {
          validator: (value: boolean) => {
            return value === true
          },
          message: '请勾选用户协议',
        },
      ],
    },
  ],
}

// 搜索参数
const searchParams = ref({})

// 事件处理
function handleBasicSubmit(values: any) {
  console.log('基础表单提交:', values)
  alert('提交成功！\n' + JSON.stringify(values, null, 2))
}

function handleReset() {
  console.log('表单已重置')
}

function handleDependencySubmit(values: any) {
  console.log('联动表单提交:', values)
  alert('提交成功！\n' + JSON.stringify(values, null, 2))
}

function handleSearch(values: any) {
  console.log('搜索:', values)
  searchParams.value = values
}

function handleSearchReset() {
  console.log('搜索重置')
  searchParams.value = {}
}

function handleValidationSubmit(values: any) {
  console.log('校验表单提交:', values)
  alert('提交成功！\n' + JSON.stringify(values, null, 2))
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.app {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

h1 {
  margin-bottom: 40px;
  color: #303133;
}

h2 {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
  color: #606266;
}

.demo-section {
  margin-bottom: 40px;
  padding: 24px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

.search-result {
  margin-top: 16px;
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 4px;
  font-family: monospace;
  font-size: 14px;
  white-space: pre-wrap;
}
</style>
