<template>
  <div class="process-container">
    <div class="left">
      <ContentWrap class="h-1/1">
        <div class="left-title">设备信息展示配置</div>
        <div class="left-header">
          <div class="left-header-before"></div>
          <div class="left-header-cell">属性名称</div>
          <div class="left-header-cell">属性值</div>
        </div>
        <el-tree
          :allow-drop="allowDrop"
          :allow-drag="allowDrag"
          :data="data"
          draggable
          default-expand-all
          node-key="id"
          @node-drop="handleDrop"
          :props="{
            label: 'fieldName'
          }"
        >
          <template #default="{ node }">
            <span class="custom-tree-node">
              <div class="node-icon">
                <img v-if="!noDragList.includes(node.data.field)" :src="move_icon" />
              </div>
              <div class="node-switch">
                <el-switch v-model="node.data.enabled" @change="handleChange" />
              </div>
              <div class="node-label">{{ node.label }}</div>
              <div class="node-value">
                <el-input v-model="node.data.value" />
              </div>
            </span>
          </template>
        </el-tree>
      </ContentWrap>
    </div>
    <div class="right">
      <ContentWrap>
        <div class="right-title">设备卡片预览</div>
        <div class="device">
          <div class="device-title">
            <span v-if="eqpName.enabled">{{ eqpName.value }}</span>
            <span v-if="eqpStatus.enabled" class="tag">{{ eqpStatus.value }}</span>
          </div>
          <span v-if="eqpNumber.enabled">{{ eqpNumber.value }}</span>
          <el-divider class="divider" />
          <div v-for="(item, index) in dragList" :key="index">
            <div class="device-item" v-if="item.enabled">
              <span class="device-label">{{ item.fieldName }}</span>
              <span class="device-value">{{ item.value }}</span>
            </div>
          </div>
        </div>
      </ContentWrap>
    </div>
  </div>
</template>
<script lang="ts" setup>
import * as DeviceApi from '@/api/model/device'
import type { AllowDropType } from 'element-plus/es/components/tree/src/tree.type'
import move_icon from '@/assets/svgs/move.svg'
import { throttle } from 'lodash-es'

const noDragList = ['eqpNumber', 'eqpName', 'eqpStatus']

defineOptions({ name: 'DeviceCardConfig' })

const data = ref<any[]>([])

const allowDrop = (draggingNode: Node, dropNode: Node, type: AllowDropType) => {
  return type !== 'inner' && !noDragList.includes(dropNode.data.field)
}
const allowDrag = (draggingNode: Node) => {
  return !noDragList.includes(draggingNode.data.field)
}

const handleDrop = () => {
  data.value = data.value.map((item, index) => ({
    ...item,
    sort: index + 1
  }))

  handleChange()
}

const handleChange = throttle(
  () => {
    DeviceApi.updateCardConfig(data.value)
  },
  100,
  { trailing: false }
)

const getCardConfig = async () => {
  const list = await DeviceApi.getCardConfig({})
  data.value = list
    .map((item) => ({ ...item, value: item.fieldName }))
    .sort((a, b) => a.sort - b.sort)
}

const dragList = computed(() => {
  return data.value.filter((item) => !noDragList.includes(item.field))
})

const eqpName = computed(() => {
  return data.value.find((item) => item.field === 'eqpName') || {}
})

const eqpNumber = computed(() => {
  return data.value.find((item) => item.field === 'eqpNumber') || {}
})

const eqpStatus = computed(() => {
  return data.value.find((item) => item.field === 'eqpStatus') || {}
})

onMounted(() => {
  getCardConfig()
})
</script>
<style lang="scss" scoped>
.process-container {
  display: flex;
  gap: 20px;
  .left {
    width: calc(50% - 10px);
    .left-title {
      margin-bottom: 10px;
    }
    .left-header {
      width: 100%;
      display: flex;
      margin-bottom: 10px;
      .left-header-before {
        width: 105px;
      }
      .left-header-cell {
        flex: 1;
      }
    }

    :deep(.el-tree-node) {
      margin-bottom: 20px;
    }
    .custom-tree-node {
      display: flex;
      align-items: center;
      width: 100%;
      .node-icon {
        width: 20px;
      }
      .node-label {
        padding-left: 20px;
        flex: 1;
      }
      .node-value {
        flex: 1;
      }
    }
  }
  .right {
    width: calc(50% - 10px);
    .right-title {
      margin-bottom: 10px;
    }
    .device {
      width: 300px;
      border: 1px solid rgba(0, 0, 0, 0.15);
      padding: 10px;
      border-radius: 10px;
      box-shadow: 0 0 5px 1px #d6d6d6;
      .device-title {
        font-size: 20px;
        display: flex;
        align-items: center;
        gap: 4px;
        justify-content: space-between;
        margin-bottom: 5px;
        .tag {
          padding: 3px 8px;
          border-radius: 8px;
          background-color: rgb(51, 153, 52);
          font-size: 14px;
          color: white;
        }
      }
      .divider {
        margin: 8px 0px;
      }
      .device-item {
        margin-bottom: 10px;
        display: flex;
        align-items: center;
        .device-label {
          flex: 1;
        }
        .device-value {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
}
</style>
