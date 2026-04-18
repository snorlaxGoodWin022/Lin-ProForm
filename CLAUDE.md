# CLAUDE.md

本文件为 Claude Code (claude.ai/code) 在此代码仓库中工作时提供指导。

## 项目概述

这是一个基于 Vue.js 实现的 **DynamicForm (动态表单)** 引擎的文档/知识库仓库。涵盖：

- 表单引擎开发经验的面试准备材料
- 完整的 Vue.js 组件实现示例
- 基于 JSON Schema 的表单架构设计模式

## 架构概览

DynamicForm 系统由三层组成：

1. **控件库 (底层控件库)** - 基础表单组件（Input、Select、DatePicker 等），具有统一的 props 接口
2. **渲染引擎 (渲染引擎)** - 解析 JSON Schema，处理布局、验证和递归渲染
3. **业务层 (业务层)** - 预构建的模板和配置工具

### 核心组件

| 组件 | 用途 |
|-----------|---------|
| `DynamicForm.vue` | 主表单组件，管理表单状态和依赖关系图 |
| `FormField.vue` | 字段渲染器，将字段类型映射到实际 UI 组件 |
| `ArrayField.vue` | 处理动态数组字段，支持添加/删除功能 |
| `FieldGraph.js` | 基于 DAG 的依赖关系管理，支持拓扑排序 |
| `ExpressionEngine.js` | 评估条件表达式（$and、$or、$eq 等） |

### Schema Structure

```json
{
  "fields": [{
    "name": "fieldName",
    "type": "input|select|date|number|switch|radio|checkbox|array",
    "label": "Display Label",
    "rules": ["required", "email", "phone", "idCard"],
    "props": {},
    "dependencies": ["otherField"],
    "visible": { "$eq": ["otherField", "value"] },
    "disabled": { "$or": [...] }
  }]
}
```

## 关键模式

### 字段依赖管理
- 使用 DAG（有向无环图）跟踪字段依赖关系
- 拓扑排序确保正确的更新顺序（A→B→C→D 链）
- 循环检测防止无限循环
- 带防抖的批量更新以提升性能

### 性能优化
- 表达式结果缓存
- 剪枝未更改的字段子树
- 50+ 字段表单的虚拟滚动
- 条件字段使用 `v-if` 而非 `v-show`
- 使用 AbortController 取消过期的异步验证

### 验证系统
- 预设规则：`required`、`email`、`phone`、`idCard`
- 可访问完整 formData 的自定义验证器函数
- 返回 Promise 的异步验证器
- 可配置的验证时机：onChange、onBlur、onSubmit
