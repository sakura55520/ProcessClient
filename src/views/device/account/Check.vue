<template>
  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      highlight-current-row
      @current-change="(row) => $emit('handleSelected', row)"
    >
      <el-table-column
        label="点检时间"
        align="center"
        prop="createTime"
        :show-overflow-tooltip="true"
        :formatter="dateFormatter"
        width="180"
      />
      <el-table-column
        label="类型"
        align="center"
        prop="type"
        :show-overflow-tooltip="true"
        width="120"
      />
      <el-table-column
        label="点检结果"
        align="center"
        prop="result"
        :show-overflow-tooltip="true"
        width="120"
      />
      <el-table-column
        label="点检设备"
        align="center"
        prop="eqps"
        :show-overflow-tooltip="true"
        width="180"
      >
        <template #default="scope">
          <div class="tags">
            <el-tag :key="eqp.id" v-for="eqp in scope.row.eqps">{{ eqp.eqpName }}</el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="点检时长(min)"
        align="center"
        prop="warehouse"
        :show-overflow-tooltip="true"
        width="120"
      />
      <el-table-column
        label="点检人员"
        align="center"
        prop="inboundType"
        :show-overflow-tooltip="true"
        width="100"
      />
      <el-table-column
        label="点检记录"
        align="center"
        prop="taskOrderNumber"
        :show-overflow-tooltip="true"
        width="120"
      />
      <el-table-column label="操作" align="center" width="160">
        <template #default="scope">
          <div class="flex items-center justify-center">
            <el-button type="primary" link @click="emits('openFormDetail', scope.row.id)">
              查看
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.page"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import * as SparePartApi from '@/api/model/sparePart'

defineOptions({ name: 'Check' })
const props = defineProps({
  eqpId: Number
})
const emits = defineEmits(['openFormDetail', 'handleSelected'])

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数
const queryParams = reactive({
  page: 1,
  pageSize: 10,
  warehouseIds: undefined,
  repairName: undefined,
  repairNumber: undefined
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await SparePartApi.getInboundDetails(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 初始化 */
onMounted(() => {
  getList()
})

watch(
  () => props.eqpId,
  (val) => {
    console.log(val)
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
