<template>
  <div class="demo-page">
    <h2>基础表单</h2>
    <p class="demo-desc">通过 JSON Schema 配置快速生成表单，支持 15+ 种控件类型。</p>

    <div class="demo-steps">
      <h3>使用步骤</h3>
      <el-steps direction="vertical" :active="3">
        <el-step title="定义 Schema" description="创建 FormSchema 对象，配置 fields 数组，每个字段指定 name、type、label 等属性" />
        <el-step title="传入组件" description="将 schema 作为 prop 传给 ProForm 组件，组件自动解析并渲染表单" />
        <el-step title="监听事件" description="监听 submit 事件获取表单数据，监听 reset 事件处理重置逻辑" />
      </el-steps>
    </div>

    <div class="demo-form">
      <h3>示例</h3>
      <ProForm
        :schema="basicSchema"
        @submit="handleSubmit"
        @reset="handleReset"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ProForm, type FormSchema } from '../../src'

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

function handleSubmit(values: any) {
  console.log('基础表单提交:', values)
  alert('提交成功！\n' + JSON.stringify(values, null, 2))
}

function handleReset() {
  console.log('表单已重置')
}
</script>
