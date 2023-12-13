<template>
  <ContentWrap>
    <el-table
      ref="table"
      v-loading="loading"
      :data="list"
      highlight-current-row
      @current-change="(row) => $emit('handleSelected', row)"
    >
      <el-table-column
        label="保养时间"
        align="center"
        prop="createTime"
        :show-overflow-tooltip="true"
        :formatter="dateFormatter"
        min-width="180"
      />
      <el-table-column
        label="类型"
        align="center"
        prop="type"
        :show-overflow-tooltip="true"
        min-width="90"
      />
      <el-table-column
        label="保养结果"
        align="center"
        prop="wrapResult"
        :show-overflow-tooltip="true"
        min-width="90"
      >
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.PROCESS_WRAPPER_STATUS" :value="scope.row.wrapResult" />
        </template>
      </el-table-column>
      <el-table-column
        label="保养设备"
        align="center"
        prop="eqps"
        :show-overflow-tooltip="true"
        min-width="180"
      >
        <template #default="scope">
          <Tags :values="scope.row.eqps?.map((item) => item.eqpName)" :maxCount="3" />
        </template>
      </el-table-column>
      <el-table-column
        label="保养时长(min)"
        align="center"
        prop="flowData.pmsWorkTotalTime"
        :show-overflow-tooltip="true"
        width="120"
      >
        <template #default="scope">
          {{ getDurationTime(scope.row.flowData) }}
        </template>
      </el-table-column>
      <el-table-column
        label="保养人员"
        align="center"
        prop="flowData.pmsJiedanUser"
        :show-overflow-tooltip="true"
        width="100"
      />
      <el-table-column label="操作" align="center" fixed="right">
        <template #default="scope">
          <div class="flex items-center justify-center">
            <el-button
              type="primary"
              link
              @click="emits('openFormDetail', scope.row.processInstanceId)"
            >
              查看
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>
<script lang="ts" setup>
import { DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as DeviceApi from '@/api/model/device'
import dayjs from 'dayjs'

defineOptions({ name: 'Check' })
const props = defineProps({
  eqpId: Number
})
const emits = defineEmits(['openFormDetail', 'handleSelected'])

const table = ref()
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  eqpId: undefined
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await DeviceApi.getMaintanencePage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const setCurrentRow = (row?) => {
  table.value.setCurrentRow(row)
}

defineExpose({ getList, setCurrentRow })

const getDurationTime = ({ pmsWorkStartTime, pmsWorkEndTime }) => {
  if (pmsWorkStartTime && pmsWorkEndTime) {
    const startTime = dayjs(pmsWorkStartTime)
    const endTime = dayjs(pmsWorkEndTime)

    const duration = dayjs.duration(endTime.diff(startTime)).asMinutes().toFixed(1)

    return duration
  }
  return ''
}

/** 初始化 */
onMounted(() => {
  getList()
})

watch(
  () => props.eqpId,
  (val) => {
    if (!val) return
    queryParams.eqpId = val
    getList()
  }
)
</script>
<style lang="scss" scoped>
.tab-container {
  display: flex;
  gap: 20px;
  width: 100%;
  .left {
    width: 300px;
  }
  .right {
    width: calc(100% - 320px);
  }
}

.tags {
  display: flex;
  gap: 5px;
  justify-content: center;
}

.title {
  font-size: 16px;
}

.divider {
  margin: 8px 0px;
}
.tags {
  display: flex;
  gap: 5px;
  justify-content: center;
}
</style>
