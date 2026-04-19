<template>
  <div class="array-field">
    <div v-if="field.label" class="array-field__label">{{ field.label }}</div>
    <div
      v-for="(item, index) in items"
      :key="item.__id"
      class="array-item"
    >
      <div class="array-item__header">
        <span class="array-item__index"># {{ index + 1 }}</span>
        <el-button
          v-if="!disabled"
          type="danger"
          link
          size="small"
          @click="handleRemove(index)"
        >
          删除
        </el-button>
      </div>
      <ProForm
        ref="subFormRefs"
        :schema="field.itemSchema!"
        :model-value="item"
        :show-submit="false"
        @change="(values: Record<string, any>) => handleItemChange(index, values)"
      />
    </div>

    <el-button
      v-if="showAddButton"
      class="array-field__add"
      @click="handleAdd"
    >
      <el-icon><Plus /></el-icon>
      添加{{ field.label }}
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import ProForm from './index.vue'
import type { FieldSchema } from '../../types'

interface ArrayItem extends Record<string, any> {
  __id: number
}

const props = withDefaults(
  defineProps<{
    field: FieldSchema
    modelValue?: any[]
    disabled?: boolean
  }>(),
  {
    modelValue: () => [],
    disabled: false,
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: any[]): void
}>()

let idCounter = 0

function ensureIds(items: any[]): ArrayItem[] {
  return items.map((item) => {
    if (item && typeof item === 'object' && '__id' in item) return item as ArrayItem
    return { ...item, __id: ++idCounter } as ArrayItem
  })
}

// 用 ref 管理，不监听 props 变化回写，避免循环
const items = ref<ArrayItem[]>(ensureIds(props.modelValue || []))

const showAddButton = computed(() => {
  if (props.disabled) return false
  if (!props.field.maxItems) return true
  return items.value.length < props.field.maxItems
})

function handleAdd() {
  const newItem: ArrayItem = { __id: ++idCounter }
  items.value = [...items.value, newItem]
  emit('update:modelValue', items.value)
}

function handleRemove(index: number) {
  items.value = items.value.filter((_, i) => i !== index)
  emit('update:modelValue', items.value)
}

function handleItemChange(index: number, values: Record<string, any>) {
  items.value = items.value.map((item, i) =>
    i === index ? { ...values, __id: item.__id } : item
  )
  emit('update:modelValue', items.value)
}

const subFormRefs = ref<any[]>([])

async function validateSubForms(): Promise<boolean> {
  const results = await Promise.all(
    subFormRefs.value.map((form) => form?.validate?.() ?? Promise.resolve(true))
  )
  return results.every(Boolean)
}

defineExpose({ validateSubForms })
</script>

<style scoped>
.array-field {
  width: 100%;
}

.array-item {
  padding: 16px;
  margin-bottom: 12px;
  background-color: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
}

.array-item__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.array-item__index {
  font-size: 13px;
  font-weight: 500;
  color: #909399;
}

.array-field__add {
  width: 100%;
  border-style: dashed;
}

.array-field__label {
  margin-bottom: 12px;
  font-size: 14px;
  color: #606266;
}
</style>
