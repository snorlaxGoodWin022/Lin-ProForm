<template>
  <div class="demo-page">
    <h2>字段联动</h2>
    <p class="demo-desc">通过表达式引擎和依赖图实现字段间的条件显示、禁用等联动效果。</p>

    <div class="demo-steps">
      <h3>使用步骤</h3>
      <el-steps direction="vertical" :active="3">
        <el-step title="配置依赖关系" description="在字段上设置 dependencies 数组，声明该字段依赖哪些其他字段" />
        <el-step title="编写条件表达式" description="使用 visible 或 disabled 属性配置表达式，如 { $eq: ['type', 'person'] }" />
        <el-step title="自动联动更新" description="当依赖字段值变化时，引擎自动按拓扑排序更新受影响字段的状态" />
      </el-steps>
    </div>

    <div class="demo-form">
      <h3>示例</h3>
      <ProForm
        :schema="dependencySchema"
        @submit="handleSubmit"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ProForm, type FormSchema } from '../../src'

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

function handleSubmit(values: any) {
  console.log('联动表单提交:', values)
  alert('提交成功！\n' + JSON.stringify(values, null, 2))
}
</script>
