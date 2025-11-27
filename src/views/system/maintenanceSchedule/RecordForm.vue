<template>
  <Dialog v-model="dialogVisible" title="保养计划审批记录" width="1000">
    <el-radio-group
      v-model="queryParams.wrapResult"
      style="margin-bottom: 20px"
      @change="handleStatusChange"
    >
      <el-radio-button value="1">待办</el-radio-button>
      <el-radio-button value="10">已办</el-radio-button>
    </el-radio-group>
    <ContentWrap>
      <el-table v-loading="loading" :data="list" height="400">
        <el-table-column label="工单名称" align="center" prop="reason" min-width="170px" />
        <el-table-column label="设备编号" align="center" min-width="200px" show-overflow-tooltip>
          <template #default="scope">
            <el-tag>{{ (scope.row.planList || []).map((item) => item.eqpNumber).join(',') }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="设备名称" align="center" min-width="200px" show-overflow-tooltip>
          <template #default="scope">
            <el-tag>{{ (scope.row.planList || []).map((item) => item.eqpName).join(',') }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column
          label="当前节点"
          align="center"
          prop="tasks"
          min-width="150px"
          v-if="queryParams.wrapResult == 1"
        >
          <template #default="scope">
            <el-button type="primary" v-for="task in scope.row.tasks" :key="task.id" link>
              <span>{{ task.name }}</span>
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="任务状态" prop="result" min-width="100px">
          <template #default="scope">
            <dict-tag :type="DICT_TYPE.FLOW_STATUS" :value="scope.row.result" />
          </template>
        </el-table-column>
        <el-table-column label="提交人" align="center" prop="issueUser.nickname" width="100" />
        <el-table-column
          label="提交时间"
          align="center"
          prop="createTime"
          width="180"
          :formatter="dateFormatter"
        />
        <el-table-column
          label="完成时间"
          align="center"
          prop="endTime"
          width="180"
          :formatter="dateFormatter"
          v-if="queryParams.wrapResult == 10"
        />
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
            <el-button
              v-if="queryParams.wrapResult == 1"
              link
              type="danger"
              @click="handleCancel(scope.row)"
            >
              撤回
            </el-button>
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
import ContentWrap from './../../../components/ContentWrap/src/ContentWrap.vue'
import template from '../../../template/index.vue'
import * as MaintenanceApi from '@/api/model/maintenance'
import dayjs from 'dayjs'
import { dateFormatter } from '@/utils/formatTime'
import { DICT_TYPE } from '@/utils/dict'

defineOptions({ name: 'RecordForm' })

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
  wrapResult: 1
})

const getList = async () => {
  loading.value = true
  try {
    const data = await MaintenanceApi.getApprovalRecordList(queryParams)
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
const open = async () => {
  dialogVisible.value = true
  getList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 查看详情 */
const handleDetail = (row) => {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: row.processInstanceId
    }
  })
}

const handleCancel = async (row) => {
  const { value } = await ElMessageBox.prompt('请输入撤回原因', '撤回审批', {
    confirmButtonText: t('common.ok'),
    cancelButtonText: t('common.cancel'),
    inputPattern: /^[\s\S]*.*\S[\s\S]*$/, // 判断非空，且非空格
    inputErrorMessage: '撤回原因不能为空'
  })
  // 发起删除
  await MaintenanceApi.cancelMaintanencePlan({
    id: row.processInstanceId,
    reason: value
  })
  message.success('撤回成功')
  // 刷新列表
  getList()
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
