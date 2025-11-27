<template>
  <Dialog v-model="dialogVisible" title="保养计划审批申请" width="96%">
    <ContentWrap>
      <!-- 搜索工作栏 -->
      <el-form
        ref="queryFormRef"
        class="-mb-15px"
        :model="queryParams"
        :inline="true"
        label-width="68px"
      >
        <el-form-item label="设备名称" prop="eqpIds">
          <device-tree-select-virtual
            class="!w-320px"
            v-model:modelValue="queryParams.eqpIds"
            :selectKey="true"
            :multiple="true"
            :checkable="true"
          />
        </el-form-item>
        <el-form-item label="保养类型" prop="type">
          <el-select
            class="!w-150px"
            v-model="queryParams.type"
            placeholder="请选择保养类型"
            filterable
            clearable
          >
            <el-option v-for="dict in typeList" :key="dict" :label="dict" :value="dict + ''" />
          </el-select>
        </el-form-item>
        <el-form-item label="保养时间" prop="scheduleTime">
          <el-date-picker
            v-model="queryParams.scheduleTime"
            value-format="YYYY-MM-DD HH:mm:ss"
            type="daterange"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
            class="!w-240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
          <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
          <!-- <el-button @click="handleSet"
            ><Icon icon="ep:refresh" class="mr-5px" /> 批量设置申请原因</el-button
          > -->
        </el-form-item>
      </el-form>
    </ContentWrap>

    <ContentWrap>
      <el-table
        height="400"
        v-loading="loading"
        :data="list"
        border
        @selection-change="handleSelectionChange"
        row-key="id"
      >
        <el-table-column type="selection" width="40" fixed="left" reserve-selection />
        <el-table-column label="设备名称" align="center" prop="eqpName" min-width="120" fixed="left" />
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
          label="操作时间"
          align="center"
          prop="updateTime"
          min-width="200"
          fixed="left"
          :formatter="dateFormatter"
        />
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
        @pagination="getList"
      />
    </ContentWrap>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="handleSetRemark">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
  <BatchSetReasonForm ref="batchSetReasonFormRef" @success="handleBatchSetReason" />
  <RemarkForm ref="remarkFormRef" @success="handleConfirm" />
</template>
<script lang="ts" setup>
import * as MaintenanceApi from '@/api/model/maintenance'
import dayjs from 'dayjs'
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import { isEmpty } from 'lodash-es'
import BatchSetReasonForm from './BatchSetReasonForm.vue'
import RemarkForm from './RemarkForm.vue'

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
const typeList = ref<any[]>([])

const multipleSelection = ref<any>([])

const queryParams = ref({
  eqpIds: [],
  type: undefined,
  scheduleTime: undefined,
  pageNo: 1,
  pageSize: 10
})

const queryFormRef = ref() // 搜索的表单

const handleQuery = () => {
  queryParams.value.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

const batchSetReasonFormRef = ref()
const handleSet = () => {
  if (multipleSelection.value.length == 0) return message.warning('请选择保养计划审批项')
  batchSetReasonFormRef.value.open()
}

const handleBatchSetReason = (reason) => {
  multipleSelection.value = multipleSelection.value.map((item) => ({
    ...item,
    approvalReason: reason
  }))
}

const handleConfirm = async (remark) => {
  formLoading.value = true
  try {
    const data = {
      list: multipleSelection.value.map((item) => ({ ...item, remark }))
    }
    await MaintenanceApi.startApproval(data)
    message.success('提交成功')
    dialogVisible.value = false
  } finally {
    formLoading.value = false
  }
}

const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

const getAllList = async () => {
  loading.value = true
  try {
    const data = await MaintenanceApi.getApprovalList()
    allList.value = data
    total.value = data.length
    getList()
  } finally {
    loading.value = false
  }
}

const getList = () => {
  list.value = allList.value
    .filter((item) => {
      let { eqpId, type, scheduleTime } = item

      let eqpFulfill = true
      let typeFulfill = true
      let scheduleTimeFulfill = true

      if (!isEmpty(queryParams.value.eqpIds) && queryParams.value.eqpIds.every((id) => id != eqpId))
        eqpFulfill = false

      if (queryParams.value.type && type != queryParams.value.type) typeFulfill = false

      if (
        queryParams.value.scheduleTime &&
        (dayjs(scheduleTime) < dayjs(queryParams.value.scheduleTime[0]) ||
          dayjs(scheduleTime) > dayjs(queryParams.value.scheduleTime[1]))
      ) {
        scheduleTimeFulfill = false
      }

      return eqpFulfill && typeFulfill && scheduleTimeFulfill
    })
    .slice(
      (queryParams.value.pageNo - 1) * queryParams.value.pageSize,
      queryParams.value.pageNo * queryParams.value.pageSize
    )
}

const resetForm = () => {
  queryParams.value = {
    eqpIds: [],
    type: undefined,
    scheduleTime: undefined,
    pageNo: 1,
    pageSize: 10
  }
}

/** 打开弹窗 */
const open = async () => {
  dialogVisible.value = true
  getAllList()
  resetForm()
  typeList.value = await MaintenanceApi.gettMaintenanceType({})
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

const remarkFormRef = ref()
const handleSetRemark = async () => {
  if (multipleSelection.value.length === 0) return message.warning('请选择保养计划审批项')
  remarkFormRef.value.open()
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
