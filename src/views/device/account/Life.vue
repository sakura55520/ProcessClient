<template>
  <ContentWrap>
    <el-table ref="table" v-loading="loading" :data="tableDatas">
      <el-table-column
        label="备件名称"
        align="center"
        prop="repairName"
        min-width="200"
        fixed="left"
      />
      <el-table-column label="剩余寿命(天)" align="center" prop="life" min-width="120" />
      <el-table-column label="工单名称" align="center" prop="reason" min-width="200" />
      <el-table-column
        label="工单编号"
        align="center"
        prop="processInstanceId"
        :show-overflow-tooltip="true"
        min-width="200"
      />
      <el-table-column
        label="工单生成时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        min-width="180"
      />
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
import { dateFormatter } from '@/utils/formatTime'
import * as DeviceApi from '@/api/model/device'
import dayjs from 'dayjs'

defineOptions({ name: 'Life' })
const props = defineProps({
  eqpId: Number
})

const table = ref()
const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const tableDatas = ref([]) // 列表的数
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  eqpId: undefined
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await DeviceApi.getLifePage(queryParams)
    tableDatas.value = data.list || []
    total.value = data.total
  } finally {
    loading.value = false
  }
}

defineExpose({ getList })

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
