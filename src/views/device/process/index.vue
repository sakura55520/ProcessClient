<template>
  <div class="process-container">
    <div class="left">
      <ContentWrap class="h-1/1">
        <ProcessTree @node-click="handleSelected" />
      </ContentWrap>
    </div>
    <div class="right">
      <ContentWrap>
        <el-tabs v-model="activeName">
          <el-tab-pane label="待确认" name="tobeConfirm">
            <ToBeConfirm :processType="processType" />
          </el-tab-pane>
          <el-tab-pane label="处理中" name="processing">
            <Processing :processType="processType" />
          </el-tab-pane>
          <el-tab-pane label="已完成" name="completed">
            <Completed :processType="processType" />
          </el-tab-pane>
        </el-tabs>
      </ContentWrap>
    </div>
  </div>
</template>
<script lang="ts" setup>
import ToBeConfirm from './ToBeConfirm.vue'
import Processing from './Processing.vue'
import Completed from './Completed.vue'

defineOptions({ name: 'DeviceProcess' })
const activeName = ref('tobeConfirm')
const processType = ref({
  bpmProcessTreeId: undefined,
  processTypeKey: ''
})

const handleSelected = (row) => {
  let processTypeKey = ''
  if (row.dictValue === '设备保养' || row.dictType === 'process_maintanence_type')
    processTypeKey = 'maintanence'
  if (row.dictValue === '设备点检' || row.dictType === 'process_check_type')
    processTypeKey = 'check'
  if (row.dictValue === '设备维修' || row.dictType === 'process_repair_type')
    processTypeKey = 'repair'
  processType.value = {
    bpmProcessTreeId: row.id,
    processTypeKey
  }
}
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
