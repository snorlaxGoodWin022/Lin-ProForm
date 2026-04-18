# Lin-ProForm 功能完善方案

## 现状总结

### 已实现功能
- ProForm 主表单组件（JSON Schema 驱动）
- FormField 字段渲染器（15+ 控件类型）
- SearchForm 搜索表单（折叠/展开）
- useForm hook（表单状态管理）
- ExpressionEngine 表达式引擎（$and/$or/$eq 等 12 种操作符）
- 依赖图 + BFS 受影响字段计算
- 基础校验系统（7 种预设规则 + 自定义 validator）
- formatter 工具（日期/金额/枚举/脱敏）
- 示例页面（4 个 Demo）

### ProForm.md 中描述但未实现的功能

---

## 一、数组字段组件 ArrayField（优先级：高）

**对应 ProForm.md**: 难点3 - 表单数据的嵌套和数组处理

### 需要实现
1. **ArrayField.vue** 组件
   - 动态增减行，每行是一个子表单
   - 添加/删除按钮
   - 支持最大/最小数量限制（`minItems` / `maxItems`）
   - 每项使用唯一 ID 作为 key（非 index，避免删除错乱）

2. **类型扩展**
   - `FieldSchema` 增加 `itemSchema` 字段
   - `FieldType` 增加 `'array'` 类型

3. **校验支持**
   - 数组级别的校验（最少/最多几项）
   - 每项内部字段的校验

### 涉及文件
- 新建: `src/components/ProForm/ArrayField.vue`
- 修改: `src/types/index.ts` — 增加 array 相关类型
- 修改: `src/components/ProForm/FormField.vue` — 增加 array 渲染分支
- 修改: `src/hooks/useForm.ts` — 嵌套数据管理

---

## 二、嵌套对象支持（优先级：高）

**对应 ProForm.md**: 难点3 - 嵌套对象处理

### 需要实现
1. **路径表示法** — 支持 `user.name`、`user.address.city` 形式的字段名
   - `formData` 自动解析为嵌套对象
   - `getValues()` 返回嵌套结构
   - `setValues()` 接受嵌套结构

2. **ObjectField 组件**（可选方式）
   - `type: 'object'` + `fields` 子字段
   - 子表单嵌套渲染

3. **getNestedValue / setNestedValue 工具函数**

### 涉及文件
- 新建: `src/utils/nested.ts` — 嵌套数据读写工具
- 修改: `src/types/index.ts` — 增加 object 类型
- 修改: `src/hooks/useForm.ts` — 嵌套数据初始化和读取
- 修改: `src/components/ProForm/FormField.vue` — object 渲染

---

## 三、分步表单向导 StepsForm（优先级：高）

**对应 ProForm.md**: Q4 - 分步表单向导是怎么实现的

### 需要实现
1. **StepsForm.vue** 组件
   - 顶部步骤条（el-steps）
   - 根据当前步骤渲染对应字段
   - 上一步/下一步按钮
   - 已完成步骤可点击跳转

2. **Schema 结构**
   ```ts
   interface StepsFormSchema {
     steps: {
       title: string
       description?: string
       fields: FieldSchema[]
       skip?: Expression  // 条件跳过
     }[]
   }
   ```

3. **校验策略**
   - 下一步时校验当前步骤字段
   - 上一步不校验
   - 提交时校验所有步骤

4. **数据缓存**
   - sessionStorage 本地缓存（key = 表单 ID）
   - 支持保存草稿 / 恢复填写

5. **进度提示**
   - 步骤条显示总进度
   - 每步内部显示字段填写进度（已填/总数）

### 涉及文件
- 新建: `src/components/StepsForm/index.vue`
- 新建: `src/hooks/useStepsForm.ts`
- 修改: `src/types/index.ts` — StepsFormSchema 类型
- 修改: `src/index.ts` — 导出 StepsForm

---

## 四、数据转换系统 Transformer（优先级：中）

**对应 ProForm.md**: Q3 - 表单回显和编辑模式处理

### 需要实现
1. **字段级 transformer**
   - `FieldSchema` 增加 `transform` 和 `format` 配置
   - `transform`: 后端数据 → 表单数据（parse，回显用）
   - `format`: 表单数据 → 后端数据（serialize，提交用）

2. **内置转换器**
   - 日期：时间戳/ISO ↔ 格式化字符串
   - 数字：字符串 ↔ 数字
   - 数组：逗号分隔字符串 ↔ 数组
   - 枚举：值 ↔ label 显示

3. **全局转换钩子**
   - `beforeSubmit(values)` — 提交前统一转换
   - `afterFetch(values)` — 数据加载后统一转换

4. **编辑模式差异化校验**
   - `rules` 支持 `mode: 'create' | 'edit'` 配置
   - ProForm 增加 `mode` prop

### 涉及文件
- 新建: `src/utils/transformer.ts` — 转换器
- 修改: `src/types/index.ts` — transformer 类型
- 修改: `src/hooks/useForm.ts` — 集成转换
- 修改: `src/components/ProForm/index.vue` — mode prop + 提交时序列化

---

## 五、性能优化（优先级：中）

**对应 ProForm.md**: 难点1 - 复杂联动的性能优化

### 需要实现
1. **表达式结果缓存**
   - `ExpressionEngine` 增加 Map 缓存
   - key = 表达式 JSON + 依赖值，value = 求值结果
   - 值不变时直接返回缓存

2. **剪枝优化**
   - 字段状态未变化时，跳过其下游依赖的更新
   - `updateFieldState` 返回 boolean 表示状态是否变化

3. **批量更新（debounce）**
   - 多次 `setFieldValue` 合并为一次更新
   - 使用 `nextTick` 或 `queueJob` 统一渲染

4. **异步校验优化**
   - `AbortController` 取消过期请求
   - debounce 500ms 后才触发校验
   - 快速输入时只保留最后一次校验

5. **虚拟滚动（可选）**
   - 50+ 字段时使用虚拟滚动
   - 可集成 `el-table-v2` 或第三方虚拟列表

### 涉及文件
- 修改: `src/utils/expression.ts` — 增加缓存
- 修改: `src/hooks/useForm.ts` — 剪枝 + 批量更新
- 新建: `src/utils/asyncValidator.ts` — 异步校验工具

---

## 六、校验系统增强（优先级：中）

**对应 ProForm.md**: 难点2 - 自定义校验规则的灵活性

### 需要实现
1. **校验时机配置**
   - `FieldSchema` 增加 `validateTrigger`: `'change' | 'blur' | 'submit'`
   - 各字段可独立配置

2. **错误消息模板**
   - 支持 `{{min}}`、`{{max}}`、`{{value}}` 占位符
   - 动态插入当前值

3. **更多预设规则**
   - `chinese`: 中文字符
   - `letter`: 英文字母
   - `plateNo`: 车牌号
   - `bankCard`: 银行卡号

### 涉及文件
- 修改: `src/utils/rules.ts` — 消息模板 + 新规则
- 修改: `src/types/index.ts` — validateTrigger 类型

---

## 七、查看模式 / 详情展示（优先级：中）

### 需要实现
1. **ProForm `mode` prop**
   - `'edit'` — 编辑模式（默认）
   - `'view'` — 查看模式，所有字段只读展示
   - `'create'` — 新建模式

2. **查看模式渲染**
   - 字段值用文本展示（非表单控件）
   - 支持 `formatter` 格式化显示
   - 枚举值显示 label 而非 value
   - 日期按 format 显示

### 涉及文件
- 修改: `src/components/ProForm/index.vue` — mode prop
- 修改: `src/components/ProForm/FormField.vue` — view 模式渲染

---

## 八、分组折叠（优先级：低）

### 需要实现
1. **FormSchema 增加 `groups` 配置**
   ```ts
   interface FormGroup {
     title: string
     fields: string[]  // 字段名列表
     collapsible?: boolean
     defaultCollapsed?: boolean
   }
   ```

2. **分组渲染** — 每组用 el-collapse-item 包裹

3. **默认只展开第一组**，优化大型表单首屏

### 涉及文件
- 修改: `src/types/index.ts` — FormGroup 类型
- 修改: `src/components/ProForm/index.vue` — 分组渲染

---

## 九、国际化 i18n（优先级：低）

**对应 ProForm.md**: 追问 - 如何处理表单的国际化

### 需要实现
1. **Schema 中使用 i18n key**
   - `label`、`placeholder` 支持 key 形式
   - 渲染时通过翻译函数转换

2. **内置消息国际化**
   - 校验消息、按钮文本等
   - 支持中文/英文

3. **provide/inject 注入翻译函数**

### 涉及文件
- 新建: `src/locale/index.ts` — 语言包 + t() 函数
- 修改: `src/components/ProForm/FormField.vue` — 翻译 label/placeholder
- 修改: `src/utils/rules.ts` — 校验消息翻译

---

## 十、循环依赖检测（优先级：低）

### 需要实现
1. **DAG 环检测**
   - 构建 `FieldGraph` 时检测循环依赖
   - 发现环时打印警告并阻止
   - 使用 DFS + 灰白黑标记法

2. **错误提示**
   - 控制台警告：哪些字段存在循环依赖
   - 建议修改方案

### 涉及文件
- 修改: `src/hooks/useForm.ts` — 构建依赖图时检测

---

## 实施优先级排序

| 优先级 | 功能 | 预计工作量 |
|--------|------|-----------|
| P0 | ArrayField 数组字段 | 1-2 天 |
| P0 | 嵌套对象支持 | 1 天 |
| P0 | StepsForm 分步表单 | 1-2 天 |
| P1 | Transformer 数据转换 | 1 天 |
| P1 | 性能优化（缓存/剪枝/批量更新） | 1 天 |
| P1 | 校验系统增强 | 0.5 天 |
| P1 | 查看模式 / mode 支持 | 0.5 天 |
| P2 | 分组折叠 | 0.5 天 |
| P2 | 国际化 i18n | 1 天 |
| P2 | 循环依赖检测 | 0.5 天 |

**建议先完成 P0 三个功能**，它们是 ProForm.md 中面试描述的核心卖点，且互相依赖（StepsForm 需要 ArrayField 支持，嵌套对象是基础能力）。
