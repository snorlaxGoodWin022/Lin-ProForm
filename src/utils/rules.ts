import type { ValidationRule, PresetRuleName, CustomValidationRule } from '../types'

// 预设校验规则
export const presetRules: Record<PresetRuleName, CustomValidationRule> = {
  required: {
    required: true,
    message: '此项为必填项',
  },
  email: {
    type: 'email',
    message: '请输入正确的邮箱地址',
  },
  phone: {
    pattern: /^1[3-9]\d{9}$/,
    message: '请输入正确的手机号',
  },
  idCard: {
    pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/,
    message: '请输入正确的身份证号',
  },
  url: {
    type: 'url',
    message: '请输入正确的网址',
  },
  integer: {
    pattern: /^-?\d+$/,
    message: '请输入整数',
  },
  number: {
    pattern: /^-?\d+\.?\d*$/,
    message: '请输入有效的数字',
  },
}

// 解析校验规则
export function parseRules(
  rules: ValidationRule[] = [],
  label?: string
): CustomValidationRule[] {
  return rules.map((rule) => {
    if (typeof rule === 'string') {
      const preset = presetRules[rule as PresetRuleName]
      if (!preset) {
        console.warn(`[ProForm] 未知的预设规则: ${rule}`)
        return {}
      }
      // 为 required 规则添加字段名
      if (rule === 'required' && label) {
        return { ...preset, message: `${label}不能为空` }
      }
      return { ...preset }
    }
    return rule
  })
}

// 校验单个字段
export async function validateField(
  value: any,
  rules: CustomValidationRule[],
  formData: Record<string, any>
): Promise<string | null> {
  for (const rule of rules) {
    // required
    if (rule.required) {
      if (value === undefined || value === null || value === '') {
        return rule.message || '此项为必填项'
      }
      if (Array.isArray(value) && value.length === 0) {
        return rule.message || '此项为必填项'
      }
    }

    // pattern
    if (rule.pattern) {
      const regex = typeof rule.pattern === 'string' ? new RegExp(rule.pattern) : rule.pattern
      if (value && !regex.test(String(value))) {
        return rule.message || '格式不正确'
      }
    }

    // min/max
    if (typeof value === 'string') {
      if (rule.min !== undefined && value.length < rule.min) {
        return rule.message || `长度不能少于 ${rule.min} 个字符`
      }
      if (rule.max !== undefined && value.length > rule.max) {
        return rule.message || `长度不能超过 ${rule.max} 个字符`
      }
    }

    if (typeof value === 'number') {
      if (rule.min !== undefined && value < rule.min) {
        return rule.message || `不能小于 ${rule.min}`
      }
      if (rule.max !== undefined && value > rule.max) {
        return rule.message || `不能大于 ${rule.max}`
      }
    }

    if (Array.isArray(value)) {
      if (rule.min !== undefined && value.length < rule.min) {
        return rule.message || `至少需要 ${rule.min} 项`
      }
      if (rule.max !== undefined && value.length > rule.max) {
        return rule.message || `最多 ${rule.max} 项`
      }
    }

    // custom validator
    if (rule.validator) {
      try {
        const result = await rule.validator(value, formData)
        if (result === false) {
          return rule.message || '校验失败'
        }
        if (typeof result === 'string') {
          return result
        }
      } catch (error) {
        return rule.message || '校验失败'
      }
    }
  }

  return null
}
