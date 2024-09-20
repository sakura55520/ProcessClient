<template>
  <div class="process-container">
    <div class="left">
      <ContentWrap class="h-1/1">
        <el-tree
          style="max-width: 600px"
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
        />
      </ContentWrap>
    </div>
    <div class="right">
      <ContentWrap> 123 </ContentWrap>
    </div>
  </div>
</template>
<script lang="ts" setup>
import * as DeviceApi from '@/api/model/device'
import { throttle } from 'lodash-es'
import type { AllowDropType, NodeDropType } from 'element-plus/es/components/tree/src/tree.type'

const noDragList = ['eqpNumber', 'eqpName', 'eqpStatus']

defineOptions({ name: 'DeviceCardConfig' })

const data = ref([])

const allowDrop = (draggingNode: Node, dropNode: Node, type: AllowDropType) => {
  return type !== 'inner' && !noDragList.includes(dropNode.data.field)
}
const allowDrag = (draggingNode: Node) => {
  return !noDragList.includes(draggingNode.data.field)
}

const getCardConfig = async () => {
  data.value = await DeviceApi.getCardConfig({})
}

onMounted(() => {
  getCardConfig()
})
</script>
<style lang="scss" scoped>
.process-container {
  display: flex;
  gap: 20px;
  .left {
    width: 220px;
  }
  .right {
    width: calc(100% - 240px);
  }
}
</style>
