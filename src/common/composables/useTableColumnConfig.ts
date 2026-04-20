import type { TableColumnConfig } from "@@/utils/local-storage"
import { getTableColumnConfig, setTableColumnConfig } from "@@/utils/local-storage"

export interface TableColumnOption {
  prop: string
  label: string
  fixed?: "left" | "right" | boolean
  defaultVisible?: boolean
}

interface UseTableColumnConfigOptions {
  tableKey: string
  columns: TableColumnOption[]
}

export function useTableColumnConfig(options: UseTableColumnConfigOptions) {
  const { tableKey, columns } = options

  const initColumnConfig = (): TableColumnConfig[] => {
    const savedConfig = getTableColumnConfig(tableKey)

    if (savedConfig.length > 0) {
      const mergedConfig: TableColumnConfig[] = []
      columns.forEach((col, index) => {
        const saved = savedConfig.find(item => item.prop === col.prop)
        if (saved) {
          mergedConfig.push(saved)
        } else {
          mergedConfig.push({
            prop: col.prop,
            label: col.label,
            visible: col.defaultVisible !== false,
            order: index
          })
        }
      })
      return mergedConfig.sort((a, b) => a.order - b.order)
    }

    return columns.map((col, index) => ({
      prop: col.prop,
      label: col.label,
      visible: col.defaultVisible !== false,
      order: index
    }))
  }

  const columnConfig = ref<TableColumnConfig[]>(initColumnConfig())

  const visibleColumns = computed(() => {
    return columnConfig.value
      .filter(col => col.visible)
      .sort((a, b) => a.order - b.order)
  })

  function toggleColumnVisibility(prop: string, visible: boolean) {
    const col = columnConfig.value.find(item => item.prop === prop)
    if (col) {
      col.visible = visible
    }
  }

  function moveColumn(fromIndex: number, toIndex: number) {
    const config = [...columnConfig.value]
    const [removed] = config.splice(fromIndex, 1)
    config.splice(toIndex, 0, removed)

    config.forEach((col, index) => {
      col.order = index
    })

    columnConfig.value = config
  }

  function resetColumnConfig() {
    columnConfig.value = columns.map((col, index) => ({
      prop: col.prop,
      label: col.label,
      visible: col.defaultVisible !== false,
      order: index
    }))
  }

  function saveColumnConfig() {
    setTableColumnConfig(tableKey, columnConfig.value)
  }

  return {
    columnConfig,
    visibleColumns,
    toggleColumnVisibility,
    moveColumn,
    resetColumnConfig,
    saveColumnConfig
  }
}
