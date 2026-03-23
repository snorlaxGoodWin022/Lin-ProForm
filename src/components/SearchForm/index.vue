<template>
  <div class="search-form">
    <el-form
      ref="formRef"
      :model="formData"
      :label-width="schema.labelWidth || '100px'"
      :label-position="schema.labelPosition || 'right'"
      inline
      :size="schema.size || 'default'"
    >
      <template v-for="(field, index) in schema.fields" :key="field.name">
        <el-form-item
          v-show="isFieldVisible(field, index)"
          :label="field.label"
          :prop="field.name"
        >
          <!-- Input -->
          <el-input
            v-if="field.type === 'input'"
            v-model="formData[field.name]"
            :placeholder="field.placeholder || `请输入${field.label}`"
            :disabled="disabled"
            clearable
            v-bind="field.props"
            @keyup.enter="handleSearch"
          />

          <!-- Select -->
          <el-select
            v-else-if="field.type === 'select'"
            v-model="formData[field.name]"
            :placeholder="field.placeholder || `请选择${field.label}`"
            :disabled="disabled"
            :multiple="field.props?.multiple"
            :filterable="field.props?.filterable"
            clearable
            v-bind="field.props"
          >
            <el-option
              v-for="option in field.options || []"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>

          <!-- Date -->
          <el-date-picker
            v-else-if="field.type === 'date'"
            v-model="formData[field.name]"
            type="date"
            :placeholder="field.placeholder || `请选择${field.label}`"
            :disabled="disabled"
            :format="field.format || 'YYYY-MM-DD'"
            :value-format="field.valueFormat || 'YYYY-MM-DD'"
            v-bind="field.props"
          />

          <!-- DateRange -->
          <el-date-picker
            v-else-if="field.type === 'daterange'"
            v-model="formData[field.name]"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :disabled="disabled"
            :format="field.format || 'YYYY-MM-DD'"
            :value-format="field.valueFormat || 'YYYY-MM-DD'"
            v-bind="field.props"
          />

          <!-- DateTime -->
          <el-date-picker
            v-else-if="field.type === 'datetime'"
            v-model="formData[field.name]"
            type="datetime"
            :placeholder="field.placeholder || `请选择${field.label}`"
            :disabled="disabled"
            :format="field.format || 'YYYY-MM-DD HH:mm:ss'"
            :value-format="field.valueFormat || 'YYYY-MM-DD HH:mm:ss'"
            v-bind="field.props"
          />

          <!-- DateTimeRange -->
          <el-date-picker
            v-else-if="field.type === 'datetimerange'"
            v-model="formData[field.name]"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            :disabled="disabled"
            :format="field.format || 'YYYY-MM-DD HH:mm:ss'"
            :value-format="field.valueFormat || 'YYYY-MM-DD HH:mm:ss'"
            v-bind="field.props"
          />

          <!-- Number -->
          <el-input-number
            v-else-if="field.type === 'number'"
            v-model="formData[field.name]"
            :placeholder="field.placeholder || `请输入${field.label}`"
            :disabled="disabled"
            :min="field.min"
            :max="field.max"
            controls-position="right"
            v-bind="field.props"
          />

          <!-- 自定义插槽 -->
          <slot
            v-else-if="field.slot"
            :name="field.slot"
            :value="formData[field.name]"
            :field="field"
            :disabled="disabled"
          />
        </el-form-item>
      </template>

      <!-- 操作按钮 -->
      <el-form-item class="search-buttons">
        <el-button type="primary" :loading="loading" @click="handleSearch">
          {{ schema.searchText || '搜索' }}
        </el-button>
        <el-button v-if="schema.resetButton !== false" @click="handleReset">
          {{ schema.resetText || '重置' }}
        </el-button>
        <el-button
          v-if="showCollapseButton"
          type="primary"
          link
          @click="toggleCollapse"
        >
          {{ collapsed ? '展开' : '收起' }}
          <el-icon class="el-icon--right">
            <ArrowDown v-if="collapsed" />
            <ArrowUp v-else />
          </el-icon>
        </el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, toRef } from 'vue'
import { ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import type { SearchSchema } from '../../types'
import { ExpressionEngine } from '../../utils/expression'

const props = withDefaults(
  defineProps<{
    schema: SearchSchema
    modelValue?: Record<string, any>
    loading?: boolean
  }>(),
  {
    modelValue: () => ({}),
    loading: false,
  }
)

const emit = defineEmits<{
  (e: 'search', values: Record<string, any>): void
  (e: 'reset'): void
  (e: 'update:modelValue', values: Record<string, any>): void
}>()

const formRef = ref()
const formData = reactive<Record<string, any>>({})
const collapsed = ref(true)
const expressionEngine = new ExpressionEngine()

// 每行显示的字段数（inline 模式下大约 3-4 个）
const fieldsPerRow = 3

// 是否显示展开/收起按钮
const showCollapseButton = computed(() => {
  if (!props.schema.collapse) return false
  return props.schema.fields.length > fieldsPerRow * (props.schema.collapseRows || 1)
})

// 计算字段是否可见
function isFieldVisible(field: any, index: number): boolean {
  // 检查字段自身的 visible 条件
  if (field.visible !== undefined) {
    const visible = expressionEngine.evaluate(field.visible as any, formData)
    if (!visible) return false
  }

  // 如果不折叠，全部显示
  if (!props.schema.collapse) return true

  // 如果已展开，全部显示
  if (!collapsed.value) return true

  // 折叠状态下，只显示前 N 行的字段
  const collapseRows = props.schema.collapseRows || 1
  return index < fieldsPerRow * collapseRows
}

// 初始化表单数据
function initFormData() {
  props.schema.fields.forEach((field) => {
    if (props.modelValue[field.name] !== undefined) {
      formData[field.name] = props.modelValue[field.name]
    } else if (field.value !== undefined) {
      formData[field.name] = field.value
    } else {
      formData[field.name] = undefined
    }
  })
}

// 监听 schema 和 modelValue 变化
watch(
  () => props.schema.fields,
  () => {
    initFormData()
  },
  { immediate: true }
)

watch(
  () => props.modelValue,
  (val) => {
    Object.assign(formData, val)
  },
  { deep: true }
)

// 监听表单数据变化
watch(
  formData,
  (val) => {
    emit('update:modelValue', { ...val })
  },
  { deep: true }
)

// 搜索
function handleSearch() {
  emit('search', { ...formData })
}

// 重置
function handleReset() {
  props.schema.fields.forEach((field) => {
    formData[field.name] = field.value ?? undefined
  })
  emit('reset')
  emit('update:modelValue', { ...formData })
}

// 切换展开/收起
function toggleCollapse() {
  collapsed.value = !collapsed.value
}

// 暴露方法
defineExpose({
  getValues: () => ({ ...formData }),
  setValues: (values: Record<string, any>) => {
    Object.assign(formData, values)
  },
  reset: handleReset,
})
</script>

<style scoped>
.search-form {
  margin-bottom: 16px;
}

.search-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.search-buttons {
  margin-left: auto;
}
</style>
