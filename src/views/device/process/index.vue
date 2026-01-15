<template>
  <div class="process-container">
    <div class="left">
      <ContentWrap class="h-1/1">
        <ProcessTree @node-click="handleSelected" :filterable="true" />
      </ContentWrap>
    </div>
    <div class="right">
      <ContentWrap>
        <div class="status-tabs">
          <el-tabs v-model="activeName">
            <el-tab-pane :label="`待确认 (${countMap[0]})`" name="tobeConfirm">
              <ToBeConfirm
                ref="toBeConfirmRef"
                :processType="processType"
                @getProcessCount="getProcessCount"
              />
            </el-tab-pane>
            <el-tab-pane :label="`处理中 (${countMap[1]})`" name="processing">
              <Processing :processType="processType" @getProcessCount="getProcessCount" />
            </el-tab-pane>
            <el-tab-pane :label="`已完成 (${countMap[10]})`" name="completed">
              <Completed :processType="processType" @getProcessCount="getProcessCount" />
            </el-tab-pane>
          </el-tabs>
          <el-button
            v-hasPermi="['bpm:process-instance:repairRequest']"
            class="repair-btn"
            type="primary"
            @click="handleRepair"
          >
            <Icon icon="fa-solid:tools" />
            <span style="margin-left: 5px">报修</span>
          </el-button>
        </div>
      </ContentWrap>
    </div>
    <ReportRepair ref="reportRepairRef" @success="getList" />
  </div>
</template>
<script lang="ts" setup>
import ToBeConfirm from './ToBeConfirm.vue'
import Processing from './Processing.vue'
import Completed from './Completed.vue'
import * as DeviceApi from '@/api/model/device'
import { throttle } from 'lodash-es'
import ReportRepair from './ReportRepair.vue'

defineOptions({ name: 'DeviceProcess' })
const reportRepairRef = ref()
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
  if (row.dictValue === '其他流程' || row.dictType === 'other_process') processTypeKey = 'other'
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

const toBeConfirmRef = ref()
const getList = () => {
  if (processType.value.processTypeKey == 'repair') toBeConfirmRef.value.getList()
}

const handleRepair = () => {
  reportRepairRef.value.open()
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

.status-tabs {
  position: relative;
  .repair-btn {
    position: absolute;
    top: 0px;
    left: 350px;
  }
}
</style>
