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
            <ToBeConfirm :processTypeMap="processTypeMap" :processType="processType" />
          </el-tab-pane>
          <el-tab-pane label="处理中" name="processing">
            <Processing :processTypeMap="processTypeMap" :processType="processType" />
          </el-tab-pane>
          <el-tab-pane label="已完成" name="completed">
            <Completed :processTypeMap="processTypeMap" :processType="processType" />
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
import * as ProcessApi from '@/api/model/process'

defineOptions({ name: 'DeviceProcess' })
const activeName = ref('tobeConfirm')
const processType = ref({
  bpmProcessTreeId: undefined,
  type: ''
})

const handleSelected = (row) => {
  let type = ''
  if (row.dictValue === '设备保养' || row.dictType === 'process_maintanence_type')
    type = 'maintanence'
  if (row.dictValue === '设备点检' || row.dictType === 'process_check_type') type = 'check'
  if (row.dictValue === '设备保养' || row.dictType === 'process_repair_type') type = 'repair'
  processType.value = {
    bpmProcessTreeId: row.id,
    type
  }
}

const processTypeMap = ref({})

const getProcessTypeMap = async () => {
  const data = await ProcessApi.getProcessTree()
  data.forEach((item) => {
    processTypeMap.value[item.id] = item
  })
}

/** 初始化 **/
onMounted(async () => {
  await getProcessTypeMap()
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
