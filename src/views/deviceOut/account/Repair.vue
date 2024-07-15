<template>
  <ContentWrap>
    <el-table
      ref="table"
      v-loading="loading"
      :data="tableDatas"
      highlight-current-row
      @current-change="(row) => $emit('handleSelected', row)"
    >
      <el-table-column
        v-for="(item, index) in tableFields"
        :key="item.field"
        :label="item.label"
        :prop="item.field"
        :fixed="!index"
        show-overflow-tooltip
        min-width="180"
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
const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const tableDatas = ref([]) // 列表的数
const tableFields = ref([])
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  eqpId: undefined,
  displayFlag: true
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await DeviceApi.getRepairPage(queryParams)
    tableDatas.value = data.tableDatas || []
    tableFields.value = data.tableFields || []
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

watch(
  () => props.eqpId,
  (val) => {
    if (!val) return
    queryParams.eqpId = val
    getList()
  },
  {
    immediate: true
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
