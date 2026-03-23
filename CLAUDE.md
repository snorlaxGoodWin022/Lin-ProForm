# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a documentation/knowledge base repository for a **DynamicForm (动态表单)** engine implementation in Vue.js. The main content is in `ProForm.md` which covers:

- Interview preparation material for form engine development experience
- Complete Vue.js component implementation examples
- Architecture design patterns for JSON Schema-based forms

## Architecture Summary

The DynamicForm system consists of three layers:

1. **Control Library (底层控件库)** - Base form components (Input, Select, DatePicker, etc.) with unified props interface
2. **Rendering Engine (渲染引擎)** - Parses JSON Schema, handles layout, validation, and recursive rendering
3. **Business Layer (业务层)** - Pre-built templates and configuration tools

### Key Components

| Component | Purpose |
|-----------|---------|
| `DynamicForm.vue` | Main form component, manages form state and dependency graph |
| `FormField.vue` | Field renderer, maps field types to actual UI components |
| `ArrayField.vue` | Handles dynamic array fields with add/remove functionality |
| `FieldGraph.js` | DAG-based dependency management with topological sorting |
| `ExpressionEngine.js` | Evaluates conditional expressions ($and, $or, $eq, etc.) |

### Schema Structure

```json
{
  "fields": [{
    "name": "fieldName",
    "type": "input|select|date|number|switch|radio|checkbox|array",
    "label": "Display Label",
    "rules": ["required", "email", "phone", "idCard"],
    "props": {},
    "dependencies": ["otherField"],
    "visible": { "$eq": ["otherField", "value"] },
    "disabled": { "$or": [...] }
  }]
}
```

## Key Patterns

### Field Dependency Management
- Uses DAG (Directed Acyclic Graph) for tracking field dependencies
- Topological sorting ensures correct update order (A→B→C→D chain)
- Cycle detection prevents infinite loops
- Batch updates with debounce for performance

### Performance Optimizations
- Expression result caching
- Pruning unchanged field subtrees
- Virtual scrolling for 50+ field forms
- `v-if` instead of `v-show` for conditional fields
- AbortController for canceling stale async validations

### Validation System
- Preset rules: `required`, `email`, `phone`, `idCard`
- Custom validator functions with access to full formData
- Async validators returning Promises
- Configurable validation timing: onChange, onBlur, onSubmit
