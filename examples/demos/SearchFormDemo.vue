<template>
  <div class="demo-page">
    <h2>搜索表单</h2>
    <p class="demo-desc">内置搜索表单组件，支持折叠展开、搜索重置、Enter 键搜索等常用功能。</p>

    <div class="demo-steps">
      <h3>验证步骤</h3>
      <el-steps direction="vertical" :active="3">
        <el-step title="折叠与展开" description="默认只显示 1 行字段，点击展开按钮查看更多搜索条件" />
        <el-step title="执行搜索" description="填写搜索条件后点击搜索，下方展示搜索参数" />
        <el-step title="重置表单" description="点击重置按钮，所有字段清空，搜索参数区域消失" />
      </el-steps>
    </div>

    <div class="demo-form">
      <h3>示例</h3>
      <SearchForm
        :schema="searchSchema"
        @search="handleSearch"
        @reset="handleSearchReset"
      />
      <div v-if="Object.keys(searchParams).length" class="search-result">
        搜索参数: {{ JSON.stringify(searchParams, null, 2) }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { SearchForm, type SearchSchema } from '../../src'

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

const searchParams = ref<Record<string, any>>({})

function handleSearch(values: any) {
  console.log('搜索:', values)
  searchParams.value = values
}

function handleSearchReset() {
  console.log('搜索重置')
  searchParams.value = {}
}
</script>

<style scoped>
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
