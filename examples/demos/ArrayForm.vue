<template>
  <div class="demo-page">
    <h2>数组字段</h2>
    <p class="demo-desc">支持动态增减的子表单列表，每项是一个独立的子表单，可配置最大/最小项数。</p>

    <div class="demo-steps">
      <h3>验证步骤</h3>
      <el-steps direction="vertical" :active="3">
        <el-step title="添加联系人" description="点击添加联系人按钮，新增一个子表单，填写姓名、手机号、邮箱、角色" />
        <el-step title="数量限制" description="最多添加 5 项，达到上限后添加按钮自动隐藏；删除某项后按钮重新出现" />
        <el-step title="子表单校验" description="子表单中姓名为必填，手机号和邮箱有格式校验，未通过时无法提交" />
      </el-steps>
    </div>

    <div class="demo-form">
      <h3>示例</h3>
      <ProForm
        :schema="arraySchema"
        @submit="handleSubmit"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ProForm, type FormSchema } from '../../src'

const arraySchema: FormSchema = {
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
      rules: [
        { required: true, message: '至少添加一个联系人' },
        { min: 1, message: '至少添加一个联系人' },
      ],
      itemSchema: {
        labelWidth: '100px',
        fields: [
          {
            name: 'name',
            type: 'input',
            label: '姓名',
            rules: ['required'],
            props: { maxlength: 20 },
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

function handleSubmit(values: any) {
  // 去除数组项中的内部 __id 字段
  const cleaned = {
    ...values,
    contacts: values.contacts?.map((item: any) => {
      const { __id, ...rest } = item
      return rest
    }),
  }
  console.log('数组字段表单提交:', cleaned)
  alert('提交成功！\n' + JSON.stringify(cleaned, null, 2))
}
</script>
