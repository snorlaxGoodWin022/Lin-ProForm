// 组件
import ProForm from './components/ProForm/index.vue'
import SearchForm from './components/SearchForm/index.vue'

// 类型
export * from './types'

// hooks
export { useForm } from './hooks/useForm'

// 工具
export { parseRules, presetRules } from './utils/rules'
export { ExpressionEngine } from './utils/expression'
export * from './utils/formatter'

// 组件
export { ProForm, SearchForm }

// 默认导出
export default {
  install(app: any) {
    app.component('ProForm', ProForm)
    app.component('SearchForm', SearchForm)
  },
}
