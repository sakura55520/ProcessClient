<template>
  <div class="process-container">
    <div class="left">
      <ContentWrap class="h-1/1"> 123 </ContentWrap>
    </div>
    <div class="right">
      <ContentWrap> 123 </ContentWrap>
    </div>
  </div>
</template>
<script lang="ts" setup>
import * as DeviceApi from '@/api/model/device'
import { throttle } from 'lodash-es'

defineOptions({ name: 'DeviceCardConfig' })
const activeName = ref('tobeConfirm')
const processType = ref({
  bpmProcessTreeId: undefined,
  processTypeKey: ''
})

const countMap = ref({
  0: 0,
  1: 0,
  10: 0
})

const handleSelected = async (row) => {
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

const getProcessCount = throttle(
  ({ bpmProcessTreeId, processTypeKey }) => {
    DeviceApi.getProcessCount({ processTreeId: bpmProcessTreeId, processTypeKey }).then((data) => {
      data?.forEach((item) => {
        countMap.value[item.id] = item.count
      })
    })
  },
  100,
  { trailing: false }
)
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
