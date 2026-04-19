<template>
  <el-form
    ref="formRef"
    :model="formData"
    :label-width="schema.labelWidth || '100px'"
    :label-position="schema.labelPosition || 'right'"
    :inline="schema.inline"
    :size="schema.size || 'default'"
    :disabled="schema.disabled"
    v-bind="$attrs"
  >
    <el-row :gutter="schema.gutter || 20">
      <template v-for="field in visibleFields" :key="field.name">
        <el-col :span="field.span || (schema.inline ? undefined : 24)">
          <FormField
            ref="formFieldRefs"
            v-show="isFieldVisible(field)"
            :field="field"
            v-model="formData[field.name]"
            :disabled="isFieldDisabled(field)"
            :form-data="formData"
            @change="handleFieldChange(field.name, $event)"
          >
            <!-- 传递插槽 -->
            <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
              <slot :name="slotName" v-bind="slotProps" />
            </template>
          </FormField>
        </el-col>
      </template>
    </el-row>

    <!-- 底部按钮 -->
    <el-form-item v-if="showSubmit" class="form-footer">
      <el-button type="primary" :loading="loading" @click="handleSubmit">
        {{ submitText }}
      </el-button>
      <el-button @click="handleReset">
        {{ resetText }}
      </el-button>
      <slot name="footer" :form-data="formData" :validate="validate" />
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { watch, toRef,ref} from 'vue'
import type { FormSchema } from '../../types'
import { useForm } from '../../hooks/useForm'
import FormField from './FormField.vue'

const props = withDefaults(
  defineProps<{
    schema: FormSchema
    modelValue?: Record<string, any>
    initialValues?: Record<string, any>
    showSubmit?: boolean
    submitText?: string
    resetText?: string
    loading?: boolean
  }>(),
  {
    modelValue: () => ({}),
    initialValues: () => ({}),
    showSubmit: true,
    submitText: '提交',
    resetText: '重置',
    loading: false,
  }
)

const emit = defineEmits<{
  (e: 'submit', values: Record<string, any>): void
  (e: 'reset'): void
  (e: 'update:modelValue', values: Record<string, any>): void
  (e: 'change', values: Record<string, any>): void
}>()

const schemaRef = toRef(props, 'schema')

const {
  formRef,
  formData,
  visibleFields,
  validate,
  resetFields,
  isFieldVisible,
  isFieldDisabled,
  setValues,
  getValues,
} = useForm(schemaRef, { ...props.initialValues, ...props.modelValue })

const formFieldRefs = ref<any[]>([])

// 监听外部 modelValue 变化
watch(
  () => props.modelValue,
  (val) => {
    if (val && Object.keys(val).length > 0) {
      setValues(val)
    }
  },
  { deep: true }
)

// 监听表单数据变化，同步到外部
watch(
  formData,
  (val) => {
    emit('update:modelValue', { ...val })
    emit('change', { ...val })
  },
  { deep: true }
)

// 字段变化
function handleFieldChange(fieldName: string, value: any) {
  // 触发依赖更新已经在 useForm 中处理
}

// 校验子表单
async function validateSubForms(): Promise<boolean> {
  const results = await Promise.all(
    formFieldRefs.value.map((f) => f?.validateSubForm?.() ?? Promise.resolve(true))
  )
  return results.every(Boolean)
}

// 提交
async function handleSubmit() {
  const [formValid, subValid] = await Promise.all([
    validate(),
    validateSubForms(),
  ])
  if (formValid && subValid) {
    emit('submit', getValues())
  }
}

// 重置
function handleReset() {
  resetFields()
  emit('reset')
}

// 暴露方法
defineExpose({
  validate: async () => {
    const [formValid, subValid] = await Promise.all([
      validate(),
      validateSubForms(),
    ])
    return formValid && subValid
  },
  resetFields,
  getValues,
  setValues,
  clearValidate: () => formRef.value?.clearValidate(),
  validateField: (props?: string | string[]) => formRef.value?.validateField(props),
})
</script>

<style scoped>
.form-footer {
  margin-top: 20px;
}
</style>
