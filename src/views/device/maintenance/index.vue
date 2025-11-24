<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="设备编号" prop="eqpId">
        <all-selectable-device-tree-select
          @handleChange="handleDeviceTreeChange"
          @handleClear="handleDeviceTreeClear"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="排期时间" prop="scheduleTime">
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
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-240px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.MAINTENANCE_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button type="warning" plain @click="handleImport">
          <Icon icon="ep:upload" /> 导入
        </el-button>
        <el-button type="success" plain @click="handleExport" :loading="exportLoading">
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
        <el-button type="success" plain @click="handleExportTemplate" :loading="exportLoading">
          <Icon icon="ep:download" class="mr-5px" /> 下载模版
        </el-button>
        <el-button @click="handleApprove"
          ><Icon icon="ep:user" class="mr-5px" /> 发起审批</el-button
        >
        <el-button @click="handleRecord"><Icon icon="ep:list" class="mr-5px" /> 审批记录</el-button>
        <el-button type="primary" plain @click="handleView">
          <Icon icon="ep:calendar" class="mr-5px" /> 日历视图
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :row-style="rowStyle">
      <el-table-column label="设备编号" align="center" prop="eqpNumber" width="120" />
      <el-table-column label="设备名称" align="center" prop="eqpName" width="120" />
      <el-table-column label="设备类型" align="center" prop="category" width="150" />
      <!-- <el-table-column label="规格型号" align="center" prop="code" /> -->
      <el-table-column label="保养类型" align="center" prop="type" width="120" />
      <el-table-column label="保养状态" align="center" prop="status" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.MAINTENANCE_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column label="审批状态" align="center" prop="status" width="100">
        <template #default="scope">
          <dict-tag
            :type="DICT_TYPE.MAINTENANCE_APPROVAL_STATUS"
            :value="scope.row.approvalStatus"
          />
        </template>
      </el-table-column>
      <el-table-column label="保养归属" align="center" prop="belong" width="120" />
      <el-table-column
        label="计划时间"
        align="center"
        prop="planTime"
        width="180"
        :formatter="dateFormatter3"
      />
      <el-table-column
        label="排期时间"
        align="center"
        prop="scheduleTime"
        width="180"
        :formatter="dateFormatter2"
      />
      <el-table-column
        label="实际完成时间"
        align="center"
        prop="actualCompleteTime"
        width="180"
        :formatter="dateFormatter"
      />
      <el-table-column label="保养单号" align="center" prop="processInstances" width="330">
        <template #default="scope">
          <el-button
            v-if="scope.row.status === 0 && scope.row.scheduleTime"
            type="primary"
            link
            @click="handleStartMaintenance(scope.row.id)"
            >开始保养</el-button
          >
          <Tags
            v-else
            :values="scope.row.processInstances?.map((item) => item.processInstanceId)"
            :maxCount="1"
            @handleClick="handleTaskOrderNavigate"
          />
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="comment" />
      <el-table-column label="操作" align="center" fixed="right" width="180">
        <template #default="scope">
          <div class="btn">
            <el-button
              v-if="scope.row.approvalStatus == 0"
              link
              type="primary"
              @click="handleApproveSingle(scope.row)"
            >
              发起审批
            </el-button>
            <el-button link type="primary" @click="openForm('update', scope.row.id)">
              编辑
            </el-button>
            <el-button
              v-if="!hideEdit(scope.row)"
              link
              type="danger"
              @click="handleDelete(scope.row.id)"
            >
              删除
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <MaintenanceForm ref="formRef" @success="getList" />

  <!-- 保养计划导入对话框 -->
  <MaintenanceImportForm ref="importFormRef" @success="getList" />
  <RecordForm ref="recordFormRef" />
  <ApproveForm ref="approveFormRef" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter, dateFormatter2, dateFormatter3 } from '@/utils/formatTime'
import download from '@/utils/download'
import * as MaintenanceApi from '@/api/model/maintenance'
import MaintenanceForm from './MaintenanceForm.vue'
import MaintenanceImportForm from './MaintenanceImportForm.vue'
import { exportMaintenancePlanTemplate } from '@/api/model/maintenance'
import dayjs from 'dayjs'
import ApproveForm from '@/views/system/maintenanceSchedule/ApproveForm.vue'
import RecordForm from '@/views/system/maintenanceSchedule/RecordForm.vue'

const router = useRouter() // 路由对象

defineOptions({ name: 'DeviceMaintenance' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  eqpId: undefined,
  treeIds: undefined,
  scheduleTime: undefined,
  status: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

const hideEdit = (row) => {
  return (
    row.status == 1 ||
    row.status == 100 ||
    row.status == 101 ||
    row.approvalStatus == 1 ||
    (row.scheduleTime && dayjs() > dayjs(row.scheduleTime))
  )
}
/** 查询保养计划列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await MaintenanceApi.getMaintenancePlanPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await MaintenanceApi.deleteMaintenancePlan({ id })
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 保养计划导入 */
const importFormRef = ref()
const handleImport = () => {
  importFormRef.value.open()
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await MaintenanceApi.exportMaintenancePlan(queryParams)
    download.excel(data, '保养计划.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

const handleExportTemplate = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await MaintenanceApi.exportMaintenancePlanTemplate(queryParams)
    download.excel(data, '保养计划模版.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

const handleView = () => {
  router.push({
    path: '/device/maintenance-schedule'
  })
}

const handleStartMaintenance = async (id) => {
  await message.confirm('请确认是否开始保养?', '开始保养')
  await MaintenanceApi.startMaintenance({ id })
  message.success('保养已开始')
  await getList()
}

const handleTaskOrderNavigate = (taskOrderNumber) => {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: taskOrderNumber,
      returnPath: '/device/maintenance-schedule'
    }
  })
}

const handleDeviceTreeChange = ({ eqpId, treeIds }) => {
  queryParams.eqpId = eqpId
  queryParams.treeIds = treeIds
}

const handleDeviceTreeClear = () => {
  queryParams.eqpId = undefined
  queryParams.treeIds = undefined
}

const approveFormRef = ref()
const handleApprove = () => {
  approveFormRef.value.open()
}

const recordFormRef = ref()
const handleRecord = () => {
  recordFormRef.value.open()
}

const rowStyle = ({ row }) => {
  const diff = (row.scheduleTime || 0) - dayjs().valueOf()
  if (diff < 0) return {}
  else if (diff <= 3 * 24 * 60 * 60 * 1000) {
    return { color: 'red' }
  } else if (diff <= 7 * 24 * 60 * 60 * 1000) {
    return { color: '#E6A23C' }
  } else return {}
}

const handleApproveSingle = async (row) => {
  const { value } = await ElMessageBox.prompt('请输入申请原因', '提交审批申请', {
    confirmButtonText: t('common.ok'),
    cancelButtonText: t('common.cancel')
  })
  row.approvalReason = value
  const data = {
    list: [row]
  }
  await MaintenanceApi.startApproval(data)
  message.success('提交成功')
  getList()
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
<style lang="scss" scoped>
.btn {
  display: flex;
  justify-content: flex-end;
}
</style>
