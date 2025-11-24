<template>
  <Dialog v-model="dialogVisible" title="保养延期记录" width="1000">
    <el-radio-group
      v-model="queryParams.status"
      style="margin-bottom: 20px"
      @change="handleStatusChange"
    >
      <el-radio-button value="1">待办</el-radio-button>
      <el-radio-button value="10">已办</el-radio-button>
    </el-radio-group>
    <ContentWrap>
      <el-table v-loading="loading" :data="list" height="400">
        <el-table-column label="保养工单号" align="center" prop="planOrderId" width="300px" />
        <el-table-column
          label="延期时间"
          align="center"
          prop="delayTime"
          width="170px"
          :formatter="dateFormatter"
        />
        <el-table-column
          label="延期原因"
          align="center"
          prop="comment"
          width="200px"
          show-overflow-tooltip
        />
        <el-table-column
          label="当前节点"
          align="center"
          prop="tasks"
          min-width="150px"
          v-if="queryParams.status == 1"
        >
          <template #default="scope">
            <el-button type="primary" v-for="task in scope.row.tasks" :key="task.id" link>
              <span>{{ task.name }}</span>
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="任务状态" prop="approvalStatus" min-width="100px">
          <template #default="scope">
            <dict-tag :type="DICT_TYPE.FLOW_STATUS" :value="scope.row.approvalStatus" />
          </template>
        </el-table-column>
        <el-table-column
          label="提交时间"
          align="center"
          prop="createTime"
          width="180"
          :formatter="dateFormatter"
        />
        <!-- <el-table-column
          label="完成时间"
          align="center"
          prop="endTime"
          width="180"
          :formatter="dateFormatter"
          v-if="queryParams.status == 10"
        /> -->
        <el-table-column
          label="工单编号"
          align="center"
          prop="processInstanceId"
          width="320px"
          :show-overflow-tooltip="true"
        />
        <el-table-column label="操作" align="center" width="150" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="handleDetail(scope.row)"> 工单详情 </el-button>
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
  </Dialog>
</template>
<script lang="ts" setup>
import * as MaintenanceApi from '@/api/model/maintenance'
import dayjs from 'dayjs'
import { dateFormatter } from '@/utils/formatTime'
import { DICT_TYPE } from '@/utils/dict'

defineOptions({ name: 'DelayRecord' })

const router = useRouter() // 路由

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗
const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([])

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  status: 1,
  planOrderId: null
})

const getList = async () => {
  loading.value = true
  try {
    const data = await MaintenanceApi.getDelayRecordList(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleStatusChange = () => {
  queryParams.pageNo = 1
  getList()
}

/** 打开弹窗 */
const open = async (planOrderId) => {
  dialogVisible.value = true
  queryParams.planOrderId = planOrderId
  getList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 查看详情 */
const handleDetail = (row) => {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: row.processInstanceId,
      returnPath: '/device/process'
    }
  })
}
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}

.list-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  .list-item {
    display: flex;
    align-items: center;
    gap: 10px;
    .list-select {
      width: 350px;
    }
  }
}

.typeList-container {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  margin-top: 10px;
  gap: 10px;
  .typeList-select {
    width: 120px;
  }
}
</style>
