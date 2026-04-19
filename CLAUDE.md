# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

**ProForm** — 基于 Vue 3 + Element Plus + TypeScript 的动态表单组件库，以 npm 包形式发布。通过 JSON Schema 配置化生成表单，支持字段联动、自动校验、搜索表单折叠、数组字段（子表单嵌套）。

## 常用命令

```bash
pnpm install          # 安装依赖
pnpm dev              # 启动开发服务器（examples 演示页，访问 index.html）
pnpm build:lib        # 构建库产物（输出到 dist/，含 ESM + UMD + 类型声明）
pnpm build            # 类型检查 + 构建库
pnpm type-check       # 仅 vue-tsc 类型检查
```

无测试框架配置，项目当前没有单元测试。

## 架构

这是一个 **Vite 库模式** 项目，入口 `src/index.ts`，通过 `vite.config.ts` 中 `mode === 'lib'` 切换库构建配置。外部化 `vue` 和 `element-plus`，使用 `vite-plugin-dts` 生成类型声明。

路径别名：`@/` → `src/`

### 源码结构

```
src/
├── index.ts              # 库入口，导出组件/hooks/工具/类型，含 Vue 插件 install
├── types/index.ts        # 所有 TypeScript 类型定义
├── hooks/useForm.ts      # 核心 composable：表单状态、依赖图、表达式求值、校验
├── utils/
│   ├── expression.ts     # ExpressionEngine：$eq/$ne/$gt/$in/$and/$or/$not/$empty 等表达式求值
│   ├── rules.ts          # 预设校验规则（required/email/phone/idCard/url/integer/number）+ parseRules
│   └── formatter.ts      # 格式化工具（日期/金额/枚举/手机号脱敏等）
├── components/
│   ├── ProForm/
│   │   ├── index.vue     # 主表单组件，消费 useForm，渲染 el-form + el-row/col + FormField 列表
│   │   ├── FormField.vue # 字段渲染器：按 type 分发到对应 Element Plus 组件，处理 options/校验规则
│   │   └── ArrayField.vue # 数组字段：动态增删子表单项，递归嵌入 ProForm
│   └── SearchForm/
│       └── index.vue     # 搜索表单：inline 布局 + 折叠/展开 + 搜索/重置
examples/
├── main.ts               # 开发服务入口
├── App.vue               # 侧边栏导航演示页
└── demos/                # 5 个演示：BasicForm / DependencyForm / SearchForm / Validation / ArrayForm
```

### 数据流

1. 用户传入 `FormSchema`（JSON 配置）给 `<ProForm>`
2. `useForm` composable 初始化：构建依赖图（BFS 遍历）→ 初始化 `formData`（reactive）→ 计算所有字段 visible/disabled 状态
3. `FormField` 按字段 `type` 渲染对应 Element Plus 控件，值变更通过 `v-model` 双向绑定到 `formData`
4. 字段值变化 → `useForm.setFieldValue` → 沿依赖图 BFS 更新受影响字段的 visible/disabled
5. 提交时：`el-form.validate()` + ArrayField 递归校验子表单

### 关键设计

- **表达式引擎**：`ExpressionEngine` 类，无状态求值，支持嵌套逻辑组合。`visible`/`disabled` 字段接受 `Expression` 对象
- **依赖图**：`Map<string, Set<string>>`，BFS 拓扑遍历更新受影响字段
- **校验规则**：字符串预设名（`'required'`）或 `CustomValidationRule` 对象，`parseRules` 统一转换。不可见字段跳过校验
- **ArrayField 递归**：数组项内嵌完整 `ProForm` 实例，通过 `validateSubForms` 递归校验，`__id` 追踪项身份

### Schema 核心类型

- `FormSchema` → `{ fields: FieldSchema[], labelWidth, labelPosition, gutter, ... }`
- `FieldSchema` → `{ name, type, label, rules, visible, disabled, dependencies, options, asyncOptions, itemSchema, ... }`
- `SearchSchema` extends `FormSchema`，增加 `collapse`/`collapseRows` 折叠配置
- `Expression` → `{ $eq/$ne/$gt/$gte/$lt/$lte/$in/$nin: [field, value], $and/$or: Expression[], $not: Expression, $empty/$notEmpty: field }`

### 组件暴露的实例方法

ProForm 通过 `defineExpose` 暴露：`validate`, `resetFields`, `getValues`, `setValues`, `clearValidate`, `validateField`

### 构建产物

`dist/` 下输出：`pro-form.js`（ESM）、`pro-form.umd.cjs`（UMD）、`style.css`、`index.d.ts`（类型）
