import type { FormItemRule } from 'element-plus'

// ========== 字段类型 ==========
export type FieldType =
  | 'input'
  | 'textarea'
  | 'password'
  | 'select'
  | 'date'
  | 'daterange'
  | 'datetime'
  | 'datetimerange'
  | 'number'
  | 'switch'
  | 'radio'
  | 'checkbox'
  | 'cascader'
  | 'time'
  | 'slider'
  | 'rate'
  | 'color'
  | 'array'

// ========== 表达式类型 ==========
export interface Expression {
  $eq?: [string, any]
  $ne?: [string, any]
  $gt?: [string, number]
  $gte?: [string, number]
  $lt?: [string, number]
  $lte?: [string, number]
  $in?: [string, any[]]
  $nin?: [string, any[]]
  $and?: Expression[]
  $or?: Expression[]
  $not?: Expression
  $empty?: string
  $notEmpty?: string
}

// ========== 选项类型 ==========
export interface SelectOption {
  label: string
  value: any
  disabled?: boolean
  children?: SelectOption[]
}

// ========== 校验规则 ==========
export type PresetRuleName = 'required' | 'email' | 'phone' | 'idCard' | 'url' | 'integer' | 'number'

export interface CustomValidationRule {
  required?: boolean
  message?: string
  min?: number
  max?: number
  pattern?: RegExp | string
  validator?: (value: any, formData: Record<string, any>) => boolean | string | Promise<boolean | string>
  trigger?: 'blur' | 'change'
}

export type ValidationRule = PresetRuleName | CustomValidationRule

// ========== 字段 Schema ==========
export interface FieldSchema {
  // 基础配置
  name: string
  type: FieldType
  label: string
  value?: any
  placeholder?: string
  defaultValue?: any

  // 状态控制
  disabled?: boolean | Expression
  visible?: boolean | Expression
  readonly?: boolean

  // 校验
  rules?: ValidationRule[]

  // 组件属性
  props?: Record<string, any>
  formItemProps?: Record<string, any>

  // select/radio/checkbox/cascader 选项
  options?: SelectOption[]
  asyncOptions?: (formData: Record<string, any>) => Promise<SelectOption[]>

  // 联动
  dependencies?: string[]

  // 自定义渲染
  slot?: string
  render?: (value: any, formData: Record<string, any>) => any

  // 数字类型
  min?: number
  max?: number
  step?: number
  precision?: number

  // 日期类型
  format?: string
  valueFormat?: string

  // 栅格
  span?: number

  // 数组类型
  itemSchema?: FormSchema
  maxItems?: number
  minItems?: number
}

// ========== 表单 Schema ==========
export interface FormSchema {
  fields: FieldSchema[]
  labelWidth?: string | number
  labelPosition?: 'left' | 'right' | 'top'
  inline?: boolean
  size?: 'large' | 'default' | 'small'
  disabled?: boolean
  gutter?: number
}

// ========== 搜索表单 Schema ==========
export interface SearchSchema extends Omit<FormSchema, 'inline'> {
  collapse?: boolean
  collapseRows?: number
  searchButton?: boolean
  resetButton?: boolean
  searchText?: string
  resetText?: string
}

// ========== 表单实例方法 ==========
export interface FormInstance {
  validate: () => Promise<boolean>
  validateField: (props?: string | string[]) => Promise<boolean>
  resetFields: () => void
  clearValidate: (props?: string | string[]) => void
  getValues: () => Record<string, any>
  setValues: (values: Record<string, any>) => void
  setFieldValue: (name: string, value: any) => void
  getFieldValue: (name: string) => any
}

// ========== 组件 Props ==========
export interface ProFormProps {
  schema: FormSchema
  modelValue?: Record<string, any>
  initialValues?: Record<string, any>
  showSubmit?: boolean
  submitText?: string
  resetText?: string
  loading?: boolean
}

export interface SearchFormProps {
  schema: SearchSchema
  modelValue?: Record<string, any>
  loading?: boolean
}

// ========== 组件 Emits ==========
export interface ProFormEmits {
  (e: 'submit', values: Record<string, any>): void
  (e: 'reset'): void
  (e: 'update:modelValue', values: Record<string, any>): void
  (e: 'change', values: Record<string, any>): void
}

export interface SearchFormEmits {
  (e: 'search', values: Record<string, any>): void
  (e: 'reset'): void
  (e: 'update:modelValue', values: Record<string, any>): void
}

// ========== 导出类型 ==========
export type { FormItemRule }
