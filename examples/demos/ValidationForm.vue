<template>
  <div class="demo-page">
    <h2>自定义校验</h2>
    <p class="demo-desc">内置 7 种预设规则，支持自定义校验函数、跨字段校验和异步校验。</p>

    <div class="demo-steps">
      <h3>使用步骤</h3>
      <el-steps direction="vertical" :active="3">
        <el-step title="使用预设规则" description="在 rules 数组中使用字符串引用预设规则，如 'required'、'email'、'phone'、'idCard'" />
        <el-step title="自定义 validator" description="编写 validator 函数，接收 (value, formData) 参数，返回 boolean 或 string 错误信息" />
        <el-step title="跨字段校验" description="通过 formData 参数访问其他字段值，实现如密码确认、条件必填等跨字段校验" />
      </el-steps>
    </div>

    <div class="demo-form">
      <h3>示例</h3>
      <ProForm
        :schema="validationSchema"
        @submit="handleSubmit"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ProForm, type FormSchema } from '../../src'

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

function handleSubmit(values: any) {
  console.log('校验表单提交:', values)
  alert('提交成功！\n' + JSON.stringify(values, null, 2))
}
</script>
