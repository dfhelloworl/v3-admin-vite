<script lang="ts" setup>
import type { TableColumnConfig } from "@@/utils/local-storage"
import { Rank, RefreshLeft, Setting } from "@element-plus/icons-vue"

interface Props {
  columnConfig: TableColumnConfig[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  "update:columnConfig": [config: TableColumnConfig[]]
  "toggle": [prop: string, visible: boolean]
  "save": []
  "reset": []
}>()

const dropdownVisible = ref(false)

const dragIndex = ref<number | null>(null)

function handleDragStart(index: number) {
  dragIndex.value = index
}

function handleDragOver(e: DragEvent, index: number) {
  e.preventDefault()
  if (dragIndex.value !== null && dragIndex.value !== index) {
    const config = [...props.columnConfig]
    const [removed] = config.splice(dragIndex.value, 1)
    config.splice(index, 0, removed)

    config.forEach((col, i) => {
      col.order = i
    })

    emit("update:columnConfig", config)
    dragIndex.value = index
  }
}

function handleDragEnd() {
  dragIndex.value = null
}

function handleToggle(prop: string, visible: boolean) {
  emit("toggle", prop, visible)
}

function handleSave() {
  emit("save")
  dropdownVisible.value = false
  ElMessage.success("列配置已保存")
}

function handleReset() {
  emit("reset")
  ElMessage.success("已重置为默认配置")
}

function handleDropdownCommand(command: string) {
  if (command === "save") {
    handleSave()
  } else if (command === "reset") {
    handleReset()
  }
}
</script>

<template>
  <el-dropdown
    v-model:visible="dropdownVisible"
    trigger="click"
    placement="bottom-end"
    @command="handleDropdownCommand"
  >
    <div>
      <el-tooltip content="列设置" placement="bottom">
        <el-button type="primary" :icon="Setting" circle />
      </el-tooltip>
    </div>
    <template #dropdown>
      <el-dropdown-menu class="column-setting-dropdown">
        <div class="column-setting">
          <div class="column-setting-header">
            <span class="title">列显示</span>
            <el-button text type="primary" size="small" @click.stop="handleReset">
              <el-icon class="mr-1">
                <RefreshLeft />
              </el-icon>
              重置
            </el-button>
          </div>
          <div class="column-setting-divider" />
          <div class="column-setting-list">
            <div
              v-for="(col, index) in columnConfig"
              :key="col.prop"
              class="column-setting-item"
              :class="{ 'is-dragging': dragIndex === index }"
              draggable="true"
              @dragstart="handleDragStart(index)"
              @dragover="handleDragOver($event, index)"
              @dragend="handleDragEnd"
              @click.stop
            >
              <el-icon class="drag-icon">
                <Rank />
              </el-icon>
              <el-checkbox
                :model-value="col.visible"
                @change="(val: boolean) => handleToggle(col.prop, val)"
              >
                {{ col.label }}
              </el-checkbox>
            </div>
          </div>
          <div class="column-setting-divider" />
          <div class="column-setting-footer">
            <el-button type="primary" size="small" @click.stop="handleSave">
              确定
            </el-button>
          </div>
        </div>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<style lang="scss" scoped>
:deep(.column-setting-dropdown) {
  padding: 0 !important;
  min-width: 280px;
  border-radius: 8px;
  box-shadow:
    0 6px 16px -8px rgba(0, 0, 0, 0.08),
    0 9px 28px 0 rgba(0, 0, 0, 0.05),
    0 12px 48px 16px rgba(0, 0, 0, 0.03);
}
</style>

<style lang="scss">
.column-setting {
  padding: 16px 20px;

  .column-setting-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .title {
      font-size: 15px;
      font-weight: 600;
      color: var(--el-text-color-primary);
      margin: 0;
    }
  }

  .column-setting-divider {
    height: 1px;
    background: var(--el-border-color-light);
    margin: 12px 0;
  }

  .column-setting-list {
    max-height: 320px;
    overflow-y: auto;
    padding-right: 4px;
    margin-right: -4px;

    &::-webkit-scrollbar {
      width: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: var(--el-border-color);
      border-radius: 2px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }
  }

  .column-setting-item {
    display: flex;
    align-items: center;
    padding: 10px 12px;
    margin: 4px 0;
    border-radius: 6px;
    cursor: grab;
    transition: all 0.2s ease;

    &:hover {
      background-color: var(--el-fill-color-light);
    }

    &.is-dragging {
      opacity: 0.5;
      cursor: grabbing;
      background-color: var(--el-fill-color);
    }

    .drag-icon {
      margin-right: 12px;
      color: var(--el-text-color-placeholder);
      cursor: grab;
      font-size: 18px;
      transition: color 0.2s;

      &:hover {
        color: var(--el-text-color-secondary);
      }
    }

    .el-checkbox {
      flex: 1;

      :deep(.el-checkbox__label) {
        font-size: 14px;
        color: var(--el-text-color-primary);
        padding-left: 8px;
      }
    }
  }

  .column-setting-footer {
    display: flex;
    justify-content: flex-end;
    padding-top: 4px;
  }
}
</style>
