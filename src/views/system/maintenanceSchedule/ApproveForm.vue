<template>
  <Dialog v-model="dialogVisible" title="保养计划审批申请" width="1000">
    <ContentWrap>
      <el-table
        height="500"
        v-loading="loading"
        :data="list"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="40" fixed="left" />
        <el-table-column label="设备" align="center" prop="eqpName" min-width="120" fixed="left" />
        <el-table-column label="保养类型" align="center" prop="type" min-width="120" fixed="left" />
        <el-table-column
          label="保养时间"
          align="center"
          prop="scheduleTime"
          min-width="200"
          fixed="left"
          :formatter="dateFormatter2"
        />
        <el-table-column
          label="本次操作"
          align="center"
          prop="operateFlag"
          min-width="120"
          fixed="left"
        >
          <template #default="scope">
            <el-tag> {{ operateFlagMap[scope.row.operateFlag] }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column
          label="申请原因"
          align="center"
          prop="approvalReason"
          width="250"
          fixed="left"
        >
          <template #default="scope">
            <el-input v-model="scope.row.approvalReason" />
          </template>
        </el-table-column>
      </el-table>
      <Pagination
        :total="total"
        v-model:page="queryParams.pageNo"
        v-model:limit="queryParams.pageSize"
        @pagination="handlePaginationChange"
      />
    </ContentWrap>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as MaintenanceApi from '@/api/model/maintenance'
import dayjs from 'dayjs'
import { dateFormatter2 } from '@/utils/formatTime'

defineOptions({ name: 'ApproveForm' })

const operateFlagMap = ref({
  0: '新增',
  1: '修改',
  2: '删除',
  3: '无'
})

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗
const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用

const loading = ref(true) // 列表的加载中
const list = ref([])
const total = ref(0)
const allList = ref([])

const multipleSelection = ref<any>([])

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10
})

const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

const getList = async () => {
  loading.value = true
  try {
    const data = await MaintenanceApi.getApprovalList()
    allList.value = data
    list.value = data.slice(
      (queryParams.pageNo - 1) * queryParams.pageSize,
      queryParams.pageNo * queryParams.pageSize
    )
    total.value = data.length
  } finally {
    loading.value = false
  }
}

const handlePaginationChange = () => {
  list.value = allList.value.slice(
    (queryParams.pageNo - 1) * queryParams.pageSize,
    queryParams.pageNo * queryParams.pageSize
  )
}

/** 打开弹窗 */
const open = async () => {
  dialogVisible.value = true
  getList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

const submitForm = async () => {
  if (multipleSelection.value.length === 0) return message.warning('请选择保养计划审批项')
  formLoading.value = true
  try {
    const data = {
      list: multipleSelection.value
    }
    await MaintenanceApi.startApproval(data)
    message.success('提交成功')
    dialogVisible.value = false
  } finally {
    formLoading.value = false
  }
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
