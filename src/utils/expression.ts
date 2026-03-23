import type { Expression } from '../types'

export class ExpressionEngine {
  /**
   * 计算表达式结果
   */
  evaluate(expression: Expression | boolean, values: Record<string, any>): boolean {
    // 如果是布尔值直接返回
    if (typeof expression === 'boolean') {
      return expression
    }

    // $and 逻辑与
    if (expression.$and) {
      return expression.$and.every((expr) => this.evaluate(expr, values))
    }

    // $or 逻辑或
    if (expression.$or) {
      return expression.$or.some((expr) => this.evaluate(expr, values))
    }

    // $not 逻辑非
    if (expression.$not) {
      return !this.evaluate(expression.$not, values)
    }

    // $eq 等于
    if (expression.$eq) {
      const [field, expected] = expression.$eq
      return values[field] === expected
    }

    // $ne 不等于
    if (expression.$ne) {
      const [field, expected] = expression.$ne
      return values[field] !== expected
    }

    // $gt 大于
    if (expression.$gt) {
      const [field, threshold] = expression.$gt
      const value = values[field]
      return value !== undefined && value !== null && Number(value) > threshold
    }

    // $gte 大于等于
    if (expression.$gte) {
      const [field, threshold] = expression.$gte
      const value = values[field]
      return value !== undefined && value !== null && Number(value) >= threshold
    }

    // $lt 小于
    if (expression.$lt) {
      const [field, threshold] = expression.$lt
      const value = values[field]
      return value !== undefined && value !== null && Number(value) < threshold
    }

    // $lte 小于等于
    if (expression.$lte) {
      const [field, threshold] = expression.$lte
      const value = values[field]
      return value !== undefined && value !== null && Number(value) <= threshold
    }

    // $in 包含
    if (expression.$in) {
      const [field, valueList] = expression.$in
      const value = values[field]
      if (Array.isArray(value)) {
        return value.some((v) => valueList.includes(v))
      }
      return valueList.includes(value)
    }

    // $nin 不包含
    if (expression.$nin) {
      const [field, valueList] = expression.$nin
      const value = values[field]
      if (Array.isArray(value)) {
        return !value.some((v) => valueList.includes(v))
      }
      return !valueList.includes(value)
    }

    // $empty 为空
    if (expression.$empty) {
      const value = values[expression.$empty]
      return value === undefined || value === null || value === '' ||
        (Array.isArray(value) && value.length === 0)
    }

    // $notEmpty 不为空
    if (expression.$notEmpty) {
      const value = values[expression.$notEmpty]
      return value !== undefined && value !== null && value !== '' &&
        !(Array.isArray(value) && value.length === 0)
    }

    return true
  }
}

// 创建单例
export const expressionEngine = new ExpressionEngine()
