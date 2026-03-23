/**
 * 格式化工具函数
 */

// 日期格式化
export function formatDate(value: Date | string | number, format = 'YYYY-MM-DD'): string {
  if (!value) return ''

  const date = new Date(value)
  if (isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

// 金额格式化
export function formatMoney(value: number, decimals = 2): string {
  if (value === null || value === undefined) return ''
  return Number(value).toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// 枚举值格式化
export function formatEnum(
  value: any,
  options: { label: string; value: any }[]
): string {
  if (value === null || value === undefined) return ''
  const option = options.find((opt) => opt.value === value)
  return option ? option.label : String(value)
}

// 手机号脱敏
export function maskPhone(value: string): string {
  if (!value) return ''
  return value.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

// 身份证脱敏
export function maskIdCard(value: string): string {
  if (!value) return ''
  return value.replace(/(\d{4})\d{10}(\d{4})/, '$1**********$2')
}

// 文件大小格式化
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'

  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const k = 1024
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + units[i]
}
