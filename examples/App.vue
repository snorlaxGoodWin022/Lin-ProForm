<template>
  <el-container class="app-container">
    <el-aside width="240px" class="app-aside">
      <div class="app-logo">
        <h1>ProForm</h1>
        <p>动态表单组件库</p>
      </div>
      <el-menu
        :default-active="activeDemo"
        class="app-menu"
        @select="handleSelect"
      >
        <el-menu-item index="basic">
          <el-icon><Document /></el-icon>
          <span>基础表单</span>
        </el-menu-item>
        <el-menu-item index="dependency">
          <el-icon><Connection /></el-icon>
          <span>字段联动</span>
        </el-menu-item>
        <el-menu-item index="search">
          <el-icon><Search /></el-icon>
          <span>搜索表单</span>
        </el-menu-item>
        <el-menu-item index="validation">
          <el-icon><CircleCheck /></el-icon>
          <span>自定义校验</span>
        </el-menu-item>
        <el-menu-item index="array">
          <el-icon><Plus /></el-icon>
          <span>数组字段</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-main class="app-main">
      <component :is="demoComponents[activeDemo]" />
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import { ref, type Component } from 'vue'
import { Document, Connection, Search, CircleCheck, Plus } from '@element-plus/icons-vue'
import BasicForm from './demos/BasicForm.vue'
import DependencyForm from './demos/DependencyForm.vue'
import SearchFormDemo from './demos/SearchFormDemo.vue'
import ValidationForm from './demos/ValidationForm.vue'
import ArrayForm from './demos/ArrayForm.vue'

const activeDemo = ref('basic')

const demoComponents: Record<string, Component> = {
  basic: BasicForm,
  dependency: DependencyForm,
  search: SearchFormDemo,
  validation: ValidationForm,
  array: ArrayForm,
}

function handleSelect(index: string) {
  activeDemo.value = index
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
}

.app-container {
  height: 100vh;
}

.app-aside {
  background-color: #001529;
  overflow-y: auto;
  border-right: none;
}

.app-logo {
  padding: 20px 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.app-logo h1 {
  color: #fff;
  font-size: 20px;
  margin-bottom: 4px;
}

.app-logo p {
  color: rgba(255, 255, 255, 0.45);
  font-size: 12px;
}

.app-menu {
  border-right: none;
  background-color: transparent;
}

.app-menu .el-menu-item {
  color: rgba(255, 255, 255, 0.65);
}

.app-menu .el-menu-item:hover {
  color: #fff;
  background-color: rgba(255, 255, 255, 0.06);
}

.app-menu .el-menu-item.is-active {
  color: #fff;
  background-color: #409eff;
}

.app-main {
  background-color: #f0f2f5;
  padding: 32px 40px;
  overflow-y: auto;
}

/* Demo 页面通用样式 */
.demo-page h2 {
  margin-bottom: 8px;
  color: #303133;
  font-size: 22px;
}

.demo-desc {
  margin-bottom: 24px;
  color: #909399;
  font-size: 14px;
}

.demo-steps {
  margin-bottom: 32px;
  padding: 24px;
  background: #fff;
  border-radius: 6px;
}

.demo-steps h3 {
  margin-bottom: 16px;
  color: #303133;
  font-size: 16px;
}

.demo-steps .el-steps {
  padding-left: 4px;
}

.demo-form {
  padding: 24px;
  background: #fff;
  border-radius: 6px;
}

.demo-form h3 {
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
  color: #303133;
  font-size: 16px;
}
</style>
