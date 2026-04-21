import type { TableColumnConfig } from "@@/utils/local-storage"
import { getTableColumnConfig, removeTableColumnConfig, setTableColumnConfig } from "@@/utils/local-storage"
import { useTableColumnConfig } from "@@/composables/useTableColumnConfig"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@@/utils/local-storage", () => ({
  getTableColumnConfig: vi.fn(),
  setTableColumnConfig: vi.fn(),
  removeTableColumnConfig: vi.fn()
}))

const mockColumns = [
  { prop: "selection", label: "选择", defaultVisible: true },
  { prop: "username", label: "用户名", defaultVisible: true },
  { prop: "roles", label: "角色", defaultVisible: true },
  { prop: "phone", label: "手机号", defaultVisible: false }
]

const tableKey = "test-table"

describe("useTableColumnConfig", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe("初始化", () => {
    it("没有保存的配置时，应该使用默认配置", () => {
      vi.mocked(getTableColumnConfig).mockReturnValue([])

      const { columnConfig, visibleColumns } = useTableColumnConfig({
        tableKey,
        columns: mockColumns
      })

      expect(columnConfig.value).toHaveLength(4)
      expect(columnConfig.value[0].prop).toBe("selection")
      expect(columnConfig.value[0].visible).toBe(true)
      expect(columnConfig.value[3].prop).toBe("phone")
      expect(columnConfig.value[3].visible).toBe(false)

      expect(visibleColumns.value).toHaveLength(3)
      expect(visibleColumns.value.map(c => c.prop)).toEqual(["selection", "username", "roles"])
    })

    it("有保存的配置时，应该使用保存的配置", () => {
      const savedConfig: TableColumnConfig[] = [
        { prop: "username", label: "用户名", visible: true, order: 0 },
        { prop: "phone", label: "手机号", visible: true, order: 1 },
        { prop: "selection", label: "选择", visible: false, order: 2 },
        { prop: "roles", label: "角色", visible: true, order: 3 }
      ]

      vi.mocked(getTableColumnConfig).mockReturnValue(savedConfig)

      const { columnConfig, visibleColumns } = useTableColumnConfig({
        tableKey,
        columns: mockColumns
      })

      expect(columnConfig.value).toHaveLength(4)
      expect(columnConfig.value[0].prop).toBe("username")
      expect(columnConfig.value[1].prop).toBe("phone")
      expect(columnConfig.value[2].prop).toBe("selection")
      expect(columnConfig.value[3].prop).toBe("roles")

      expect(visibleColumns.value).toHaveLength(3)
      expect(visibleColumns.value.map(c => c.prop)).toEqual(["username", "phone", "roles"])
    })
  })

  describe("toggleColumnVisibility", () => {
    it("应该切换列的可见性", () => {
      vi.mocked(getTableColumnConfig).mockReturnValue([])

      const { columnConfig, toggleColumnVisibility, visibleColumns } = useTableColumnConfig({
        tableKey,
        columns: mockColumns
      })

      expect(columnConfig.value[0].visible).toBe(true)

      toggleColumnVisibility("selection", false)

      expect(columnConfig.value[0].visible).toBe(false)
      expect(visibleColumns.value.map(c => c.prop)).not.toContain("selection")
    })

    it("应该显示隐藏的列", () => {
      vi.mocked(getTableColumnConfig).mockReturnValue([])

      const { columnConfig, toggleColumnVisibility, visibleColumns } = useTableColumnConfig({
        tableKey,
        columns: mockColumns
      })

      expect(columnConfig.value[3].visible).toBe(false)

      toggleColumnVisibility("phone", true)

      expect(columnConfig.value[3].visible).toBe(true)
      expect(visibleColumns.value.map(c => c.prop)).toContain("phone")
    })
  })

  describe("moveColumn", () => {
    it("应该移动列的位置", () => {
      vi.mocked(getTableColumnConfig).mockReturnValue([])

      const { columnConfig, moveColumn } = useTableColumnConfig({
        tableKey,
        columns: mockColumns
      })

      const originalOrder = columnConfig.value.map(c => c.prop)
      expect(originalOrder).toEqual(["selection", "username", "roles", "phone"])

      moveColumn(0, 2)

      const newOrder = columnConfig.value.map(c => c.prop)
      expect(newOrder).toEqual(["username", "roles", "selection", "phone"])

      expect(columnConfig.value[0].order).toBe(0)
      expect(columnConfig.value[1].order).toBe(1)
      expect(columnConfig.value[2].order).toBe(2)
      expect(columnConfig.value[3].order).toBe(3)
    })
  })

  describe("resetColumnConfig", () => {
    it("应该重置为默认配置", () => {
      const savedConfig: TableColumnConfig[] = [
        { prop: "phone", label: "手机号", visible: true, order: 0 },
        { prop: "username", label: "用户名", visible: false, order: 1 },
        { prop: "roles", label: "角色", visible: true, order: 2 },
        { prop: "selection", label: "选择", visible: true, order: 3 }
      ]

      vi.mocked(getTableColumnConfig).mockReturnValue(savedConfig)

      const { columnConfig, resetColumnConfig } = useTableColumnConfig({
        tableKey,
        columns: mockColumns
      })

      expect(columnConfig.value[0].prop).toBe("phone")

      resetColumnConfig()

      expect(columnConfig.value[0].prop).toBe("selection")
      expect(columnConfig.value[0].visible).toBe(true)
      expect(columnConfig.value[1].prop).toBe("username")
      expect(columnConfig.value[1].visible).toBe(true)
      expect(columnConfig.value[2].prop).toBe("roles")
      expect(columnConfig.value[2].visible).toBe(true)
      expect(columnConfig.value[3].prop).toBe("phone")
      expect(columnConfig.value[3].visible).toBe(false)
    })
  })

  describe("saveColumnConfig", () => {
    it("应该保存配置到 localStorage", () => {
      vi.mocked(getTableColumnConfig).mockReturnValue([])

      const { columnConfig, saveColumnConfig, toggleColumnVisibility } = useTableColumnConfig({
        tableKey,
        columns: mockColumns
      })

      toggleColumnVisibility("phone", true)

      saveColumnConfig()

      expect(setTableColumnConfig).toHaveBeenCalledWith(tableKey, columnConfig.value)
    })
  })

  describe("默认可见性", () => {
    it("没有设置 defaultVisible 时默认为 true", () => {
      vi.mocked(getTableColumnConfig).mockReturnValue([])

      const { columnConfig } = useTableColumnConfig({
        tableKey,
        columns: [{ prop: "test", label: "测试" }]
      })

      expect(columnConfig.value[0].visible).toBe(true)
    })

    it("defaultVisible 为 false 时应该默认隐藏", () => {
      vi.mocked(getTableColumnConfig).mockReturnValue([])

      const { columnConfig } = useTableColumnConfig({
        tableKey,
        columns: [{ prop: "test", label: "测试", defaultVisible: false }]
      })

      expect(columnConfig.value[0].visible).toBe(false)
    })
  })
})
