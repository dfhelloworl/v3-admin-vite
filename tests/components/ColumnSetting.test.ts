import ColumnSetting from "@@/components/ColumnSetting/index.vue"
import type { TableColumnConfig } from "@@/utils/local-storage"
import { nextTick } from "vue"
import { shallowMount } from "@vue/test-utils"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const mockColumns: TableColumnConfig[] = [
  { prop: "selection", label: "选择", visible: true, order: 0 },
  { prop: "username", label: "用户名", visible: true, order: 1 },
  { prop: "roles", label: "角色", visible: true, order: 2 },
  { prop: "phone", label: "手机号", visible: false, order: 3 }
]

describe("ColumnSetting", () => {
  const wrapperOptions = {
    props: {
      columnConfig: mockColumns
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("应该正确渲染列设置组件", () => {
    const wrapper = shallowMount(ColumnSetting, wrapperOptions)
    expect(wrapper.exists()).toBe(true)
  })

  it("应该正确接收 columnConfig props", () => {
    const wrapper = shallowMount(ColumnSetting, wrapperOptions)
    expect(wrapper.props("columnConfig")).toEqual(mockColumns)
  })

  it("应该触发 toggle 事件", async () => {
    const wrapper = shallowMount(ColumnSetting, wrapperOptions)
    const vm = wrapper.vm as any

    vm.handleToggle("username", false)
    await nextTick()

    expect(wrapper.emitted("toggle")).toBeTruthy()
    expect(wrapper.emitted("toggle")?.[0]).toEqual(["username", false])
  })

  it("应该触发 save 事件", async () => {
    const wrapper = shallowMount(ColumnSetting, wrapperOptions)
    const vm = wrapper.vm as any

    vm.handleSave()
    await nextTick()

    expect(wrapper.emitted("save")).toBeTruthy()
  })

  it("应该触发 reset 事件", async () => {
    const wrapper = shallowMount(ColumnSetting, wrapperOptions)
    const vm = wrapper.vm as any

    vm.handleReset()
    await nextTick()

    expect(wrapper.emitted("reset")).toBeTruthy()
  })

  it("应该正确处理拖拽开始", () => {
    const wrapper = shallowMount(ColumnSetting, wrapperOptions)
    const vm = wrapper.vm as any

    vm.handleDragStart(1)
    expect(vm.dragIndex).toBe(1)
  })

  it("应该正确处理拖拽结束", () => {
    const wrapper = shallowMount(ColumnSetting, wrapperOptions)
    const vm = wrapper.vm as any

    vm.handleDragStart(1)
    vm.handleDragEnd()
    expect(vm.dragIndex).toBeNull()
  })

  it("应该在拖拽时触发 update:columnConfig 事件", async () => {
    const wrapper = shallowMount(ColumnSetting, wrapperOptions)
    const vm = wrapper.vm as any

    const mockDragEvent = {
      preventDefault: vi.fn()
    } as unknown as DragEvent

    vm.handleDragStart(0)
    vm.handleDragOver(mockDragEvent, 2)

    await nextTick()

    expect(wrapper.emitted("update:columnConfig")).toBeTruthy()
    const emittedConfig = wrapper.emitted("update:columnConfig")?.[0]?.[0] as TableColumnConfig[]
    expect(emittedConfig[0].prop).toBe("username")
    expect(emittedConfig[2].prop).toBe("selection")
  })

  it("不应该在拖拽到相同位置时触发更新", () => {
    const wrapper = shallowMount(ColumnSetting, wrapperOptions)
    const vm = wrapper.vm as any

    const mockDragEvent = {
      preventDefault: vi.fn()
    } as unknown as DragEvent

    vm.handleDragStart(1)
    vm.handleDragOver(mockDragEvent, 1)

    expect(wrapper.emitted("update:columnConfig")).toBeFalsy()
  })
})
