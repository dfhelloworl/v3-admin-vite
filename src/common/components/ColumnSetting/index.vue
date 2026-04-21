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
  padding: 12px;
  min-width: 240px;
}
</style>

<style lang="scss">
.column-setting {
  .column-setting-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--el-border-color-lighter);
    margin-bottom: 12px;

    .title {
      font-size: 14px;
      font-weight: 500;
      color: var(--el-text-color-primary);
    }
  }

  .column-setting-list {
    max-height: 300px;
    overflow-y: auto;
  }

  .column-setting-item {
    display: flex;
    align-items: center;
    padding: 6px 8px;
    border-radius: 4px;
    cursor: grab;
    transition: background-color 0.2s;

    &:hover {
      background-color: var(--el-fill-color-light);
    }

    &.is-dragging {
      opacity: 0.5;
      cursor: grabbing;
    }

    .drag-icon {
      margin-right: 8px;
      color: var(--el-text-color-secondary);
      cursor: grab;
      font-size: 16px;
    }

    .el-checkbox {
      flex: 1;
    }
  }

  .column-setting-footer {
    display: flex;
    justify-content: flex-end;
    padding-top: 12px;
    border-top: 1px solid var(--el-border-color-lighter);
    margin-top: 12px;
  }
}
</style>
