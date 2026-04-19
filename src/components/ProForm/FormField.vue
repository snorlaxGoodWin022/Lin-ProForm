<template>
  <!-- 数组字段不包裹 el-form-item，子表单有自己的 el-form -->
  <ArrayField
    v-if="field.type === 'array'"
    ref="arrayFieldRef"
    :field="field"
    :model-value="modelValue"
    :disabled="disabled"
    @update:model-value="handleArrayUpdate"
  />

  <el-form-item
    v-else
    :label="field.label"
    :prop="field.name"
    :rules="rules"
    v-bind="field.formItemProps"
  >
    <!-- Input -->
    <el-input
      v-if="field.type === 'input'"
      v-model="modelValue"
      :placeholder="field.placeholder || `请输入${field.label}`"
      :disabled="disabled"
      :maxlength="field.props?.maxlength"
      :show-word-limit="!!field.props?.maxlength"
      clearable
      v-bind="field.props"
      @input="handleChange"
    />

    <!-- Password -->
    <el-input
      v-else-if="field.type === 'password'"
      v-model="modelValue"
      type="password"
      :placeholder="field.placeholder || `请输入${field.label}`"
      :disabled="disabled"
      show-password
      clearable
      v-bind="field.props"
      @input="handleChange"
    />

    <!-- Textarea -->
    <el-textarea
      v-else-if="field.type === 'textarea'"
      v-model="modelValue"
      :placeholder="field.placeholder || `请输入${field.label}`"
      :disabled="disabled"
      :rows="field.props?.rows || 3"
      :maxlength="field.props?.maxlength"
      :show-word-limit="!!field.props?.maxlength"
      v-bind="field.props"
      @input="handleChange"
    />

    <!-- Number -->
    <el-input-number
      v-else-if="field.type === 'number'"
      v-model="modelValue"
      :placeholder="field.placeholder || `请输入${field.label}`"
      :disabled="disabled"
      :min="field.min"
      :max="field.max"
      :step="field.step || 1"
      :precision="field.precision"
      controls-position="right"
      v-bind="field.props"
      @change="handleChange"
    />

    <!-- Select -->
    <el-select
      v-else-if="field.type === 'select'"
      v-model="modelValue"
      :placeholder="field.placeholder || `请选择${field.label}`"
      :disabled="disabled"
      :multiple="field.props?.multiple"
      :filterable="field.props?.filterable"
      clearable
      v-bind="field.props"
      @change="handleChange"
    >
      <el-option
        v-for="option in options"
        :key="option.value"
        :label="option.label"
        :value="option.value"
        :disabled="option.disabled"
      />
    </el-select>

    <!-- Radio -->
    <el-radio-group
      v-else-if="field.type === 'radio'"
      v-model="modelValue"
      :disabled="disabled"
      v-bind="field.props"
      @change="handleChange"
    >
      <el-radio
        v-for="option in options"
        :key="option.value"
        :label="option.value"
        :disabled="option.disabled"
      >
        {{ option.label }}
      </el-radio>
    </el-radio-group>

    <!-- Checkbox -->
    <template v-else-if="field.type === 'checkbox'">
      <el-checkbox-group
        v-if="options && options.length > 0"
        v-model="modelValue"
        :disabled="disabled"
        v-bind="field.props"
        @change="handleChange"
      >
        <el-checkbox
          v-for="option in options"
          :key="option.value"
          :label="option.value"
          :disabled="option.disabled"
        >
          {{ option.label }}
        </el-checkbox>
      </el-checkbox-group>
      <el-checkbox
        v-else
        v-model="modelValue"
        :disabled="disabled"
        v-bind="field.props"
        @change="handleChange"
      >
        {{ field.props?.label || '' }}
      </el-checkbox>
    </template>

    <!-- Switch -->
    <el-switch
      v-else-if="field.type === 'switch'"
      v-model="modelValue"
      :disabled="disabled"
      v-bind="field.props"
      @change="handleChange"
    />

    <!-- Date -->
    <el-date-picker
      v-else-if="field.type === 'date'"
      v-model="modelValue"
      type="date"
      :placeholder="field.placeholder || `请选择${field.label}`"
      :disabled="disabled"
      :format="field.format || 'YYYY-MM-DD'"
      :value-format="field.valueFormat || 'YYYY-MM-DD'"
      v-bind="field.props"
      @change="handleChange"
    />

    <!-- DateRange -->
    <el-date-picker
      v-else-if="field.type === 'daterange'"
      v-model="modelValue"
      type="daterange"
      range-separator="至"
      start-placeholder="开始日期"
      end-placeholder="结束日期"
      :disabled="disabled"
      :format="field.format || 'YYYY-MM-DD'"
      :value-format="field.valueFormat || 'YYYY-MM-DD'"
      v-bind="field.props"
      @change="handleChange"
    />

    <!-- DateTime -->
    <el-date-picker
      v-else-if="field.type === 'datetime'"
      v-model="modelValue"
      type="datetime"
      :placeholder="field.placeholder || `请选择${field.label}`"
      :disabled="disabled"
      :format="field.format || 'YYYY-MM-DD HH:mm:ss'"
      :value-format="field.valueFormat || 'YYYY-MM-DD HH:mm:ss'"
      v-bind="field.props"
      @change="handleChange"
    />

    <!-- DateTimeRange -->
    <el-date-picker
      v-else-if="field.type === 'datetimerange'"
      v-model="modelValue"
      type="datetimerange"
      range-separator="至"
      start-placeholder="开始时间"
      end-placeholder="结束时间"
      :disabled="disabled"
      :format="field.format || 'YYYY-MM-DD HH:mm:ss'"
      :value-format="field.valueFormat || 'YYYY-MM-DD HH:mm:ss'"
      v-bind="field.props"
      @change="handleChange"
    />

    <!-- Time -->
    <el-time-picker
      v-else-if="field.type === 'time'"
      v-model="modelValue"
      :placeholder="field.placeholder || `请选择${field.label}`"
      :disabled="disabled"
      v-bind="field.props"
      @change="handleChange"
    />

    <!-- Cascader -->
    <el-cascader
      v-else-if="field.type === 'cascader'"
      v-model="modelValue"
      :options="options"
      :placeholder="field.placeholder || `请选择${field.label}`"
      :disabled="disabled"
      :props="{ value: 'value', label: 'label', children: 'children' }"
      clearable
      v-bind="field.props"
      @change="handleChange"
    />

    <!-- Slider -->
    <el-slider
      v-else-if="field.type === 'slider'"
      v-model="modelValue"
      :disabled="disabled"
      :min="field.min || 0"
      :max="field.max || 100"
      :step="field.step || 1"
      v-bind="field.props"
      @change="handleChange"
    />

    <!-- Rate -->
    <el-rate
      v-else-if="field.type === 'rate'"
      v-model="modelValue"
      :disabled="disabled"
      :max="field.max || 5"
      v-bind="field.props"
      @change="handleChange"
    />

    <!-- Color -->
    <el-color-picker
      v-else-if="field.type === 'color'"
      v-model="modelValue"
      :disabled="disabled"
      v-bind="field.props"
      @change="handleChange"
    />

    <!-- 自定义插槽 -->
    <slot
      v-else-if="field.slot"
      :name="field.slot"
      :value="modelValue"
      :field="field"
      :disabled="disabled"
      :onChange="handleChange"
    />
  </el-form-item>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { FieldSchema, SelectOption, ValidationRule } from '../../types'
import { parseRules } from '../../utils/rules'
import ArrayField from './ArrayField.vue'

const props = defineProps<{
  field: FieldSchema
  modelValue: any
  disabled?: boolean
  formData?: Record<string, any>
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: any): void
  (e: 'change', value: any): void
}>()

// 本地值
const localValue = ref(props.modelValue)

// 选项列表
const options = ref<SelectOption[]>(props.field.options || [])

// 计算校验规则（数组字段不使用）
const rules = computed(() => {
  if (props.field.type === 'array') return []
  if (!props.field.rules) return []
  return parseRules(props.field.rules, props.field.label)
})

// 同步外部值
watch(
  () => props.modelValue,
  (val) => {
    localValue.value = val
  }
)

// 双向绑定
const modelValue = computed({
  get: () => localValue.value,
  set: (val) => {
    localValue.value = val
    emit('update:modelValue', val)
  },
})

// 值变化
function handleChange(value: any) {
  emit('change', value)
}

// 数组字段值更新
function handleArrayUpdate(value: any[]) {
  localValue.value = value
  emit('update:modelValue', value)
  emit('change', value)
}

// 异步加载选项
onMounted(async () => {
  if (props.field.asyncOptions && props.formData) {
    try {
      options.value = await props.field.asyncOptions(props.formData)
    } catch (error) {
      console.error(`[ProForm] 加载选项失败: ${props.field.name}`, error)
    }
  }
})

const arrayFieldRef = ref<InstanceType<typeof ArrayField>>()

async function validateSubForm(): Promise<boolean> {
  if (props.field.type === 'array' && arrayFieldRef.value) {
    return arrayFieldRef.value.validateSubForms()
  }
  return true
}

defineExpose({ validateSubForm })
</script>
