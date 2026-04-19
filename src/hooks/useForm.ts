import { ref, reactive, computed, watch, type Ref } from 'vue'
import type { FormSchema, FieldSchema, FormInstance, Expression } from '../types'
import { ExpressionEngine } from '../utils/expression'
import { parseRules } from '../utils/rules'

export function useForm(
  schema: Ref<FormSchema>,
  initialValues: Record<string, any> = {}
) {
  const formRef = ref()
  const formData = reactive<Record<string, any>>({})
  const fieldStates = reactive<Record<string, { visible: boolean; disabled: boolean }>>({})

  const expressionEngine = new ExpressionEngine()

  // 依赖图
  const dependencyGraph = new Map<string, Set<string>>()

  // 初始化
  function init() {
    // 构建依赖图
    dependencyGraph.clear()
    schema.value.fields.forEach((field) => {
      if (field.dependencies) {
        field.dependencies.forEach((dep) => {
          if (!dependencyGraph.has(dep)) {
            dependencyGraph.set(dep, new Set())
          }
          dependencyGraph.get(dep)!.add(field.name)
        })
      }
    })

    // 初始化表单数据和字段状态
    schema.value.fields.forEach((field) => {
      // 设置初始值
      const defaultVal = field.type === 'array' ? [] : undefined
      const value = initialValues[field.name] ?? field.value ?? field.defaultValue ?? defaultVal
      formData[field.name] = value

      // 初始化字段状态
      fieldStates[field.name] = {
        visible: true,
        disabled: false,
      }
    })

    // 计算初始状态
    updateAllFieldStates()
  }

  // 更新单个字段状态
  function updateFieldState(fieldName: string) {
    const field = schema.value.fields.find((f) => f.name === fieldName)
    if (!field) return

    const state = fieldStates[fieldName]
    if (!state) return

    // 计算 visible
    if (field.visible !== undefined) {
      state.visible = expressionEngine.evaluate(
        field.visible as Expression,
        formData
      )
    }

    // 计算 disabled
    if (field.disabled !== undefined) {
      state.disabled = expressionEngine.evaluate(
        field.disabled as Expression,
        formData
      )
    }
  }

  // 更新所有字段状态
  function updateAllFieldStates() {
    schema.value.fields.forEach((field) => {
      updateFieldState(field.name)
    })
  }

  // 获取受影响的字段（拓扑排序）
  function getAffectedFields(fieldName: string): string[] {
    const affected: string[] = []
    const visited = new Set<string>()
    const queue: string[] = [fieldName]

    while (queue.length > 0) {
      const current = queue.shift()!
      const dependents = dependencyGraph.get(current)

      if (dependents) {
        dependents.forEach((dep) => {
          if (!visited.has(dep)) {
            visited.add(dep)
            affected.push(dep)
            queue.push(dep)
          }
        })
      }
    }

    return affected
  }

  // 设置字段值
  function setFieldValue(name: string, value: any) {
    formData[name] = value

    // 更新依赖字段
    const affectedFields = getAffectedFields(name)
    affectedFields.forEach((fieldName) => {
      updateFieldState(fieldName)
    })
  }

  // 设置多个字段值
  function setValues(values: Record<string, any>) {
    Object.entries(values).forEach(([name, value]) => {
      formData[name] = value
    })
    updateAllFieldStates()
  }

  // 获取所有值
  function getValues(): Record<string, any> {
    return { ...formData }
  }

  // 获取单个字段值
  function getFieldValue(name: string): any {
    return formData[name]
  }

  // 重置表单
  function resetFields() {
    schema.value.fields.forEach((field) => {
      const defaultVal = field.type === 'array' ? [] : undefined
      const value = initialValues[field.name] ?? field.value ?? field.defaultValue ?? defaultVal
      formData[field.name] = value
    })
    updateAllFieldStates()
    formRef.value?.resetFields()
  }

  // 清除校验
  function clearValidate(props?: string | string[]) {
    formRef.value?.clearValidate(props)
  }

  // 校验表单
  async function validate(): Promise<boolean> {
    try {
      await formRef.value?.validate()
      return true
    } catch {
      return false
    }
  }

  // 校验单个字段
  async function validateField(props?: string | string[]): Promise<boolean> {
    try {
      await formRef.value?.validateField(props)
      return true
    } catch {
      return false
    }
  }

  // 监听 schema 变化重新初始化
  watch(
    () => schema.value,
    () => {
      init()
    },
    { immediate: true, deep: true }
  )

  // 获取可见字段
  const visibleFields = computed(() => {
    return schema.value.fields.filter((field) => {
      return fieldStates[field.name]?.visible !== false
    })
  })

  // 获取字段的 el-form rules
  function getFieldRules(field: FieldSchema) {
    if (!field.rules || field.rules.length === 0) return []

    // 如果字段不可见，不需要校验
    if (fieldStates[field.name]?.visible === false) {
      return []
    }

    return parseRules(field.rules, field.label)
  }

  // 检查字段是否禁用
  function isFieldDisabled(field: FieldSchema): boolean {
    if (schema.value.disabled) return true
    return fieldStates[field.name]?.disabled || field.readonly || false
  }

  // 检查字段是否可见
  function isFieldVisible(field: FieldSchema): boolean {
    return fieldStates[field.name]?.visible !== false
  }

  const formInstance: FormInstance = {
    validate,
    validateField,
    resetFields,
    clearValidate,
    getValues,
    setValues,
    setFieldValue,
    getFieldValue,
  }

  return {
    formRef,
    formData,
    fieldStates,
    visibleFields,
    formInstance,
    setFieldValue,
    setValues,
    getValues,
    getFieldValue,
    resetFields,
    clearValidate,
    validate,
    validateField,
    getFieldRules,
    isFieldDisabled,
    isFieldVisible,
  }
}
