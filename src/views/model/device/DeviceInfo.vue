<template>
  <div class="tab-container">
    <div class="left">
      <ContentWrap class="h-1/1">
        <factory-tree ref="tree" @handleSelected="handleSelected" />
      </ContentWrap>
    </div>
    <div class="right">
      <ContentWrap>
        <el-form
          class="-mb-15px"
          :model="queryParams"
          ref="queryFormRef"
          :inline="true"
          label-width="68px"
          @submit.native.prevent
        >
          <el-form-item label="设备编号" prop="eqpNumber">
            <el-input
              v-model="queryParams.eqpNumber"
              placeholder="请输入设备编号"
              clearable
              @keyup.enter="handleQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="handleQuery"><Icon icon="ep:search" />搜索</el-button>
            <el-button @click="resetQuery"><Icon icon="ep:refresh" />重置</el-button>
            <el-button
              v-hasPermi="['system:eqp:create']"
              type="primary"
              plain
              @click="openForm('create')"
            >
              <Icon icon="ep:plus" /> 新增
            </el-button>
            <el-button
              v-hasPermi="['system:eqp:create']"
              type="warning"
              plain
              @click="handleImport"
            >
              <Icon icon="ep:upload" /> 导入
            </el-button>
            <el-button type="success" plain @click="handleExport" :loading="exportLoading">
              <Icon icon="ep:download" />导出
            </el-button>
            <el-button
              v-hasPermi="['system:eqp:update']"
              type="warning"
              plain
              @click="handleSopBatchImport"
            >
              <Icon icon="ep:upload" /> 设备文档批量导入
            </el-button>
            <el-button
              v-hasPermi="['system:eqp:permUpdate']"
              type="primary"
              plain
              @click="openPermissionForm(true)"
            >
              <Icon icon="ep:user" /> 设备权限分配
            </el-button>
          </el-form-item>
        </el-form>
      </ContentWrap>
      <ContentWrap>
        <el-table
          ref="tableRef"
          v-loading="loading"
          :data="list"
          row-key="id"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="40" fixed="left" reserve-selection />
          <el-table-column
            label="设备编号"
            align="center"
            prop="eqpNumber"
            :show-overflow-tooltip="true"
            width="120"
          />
          <el-table-column
            label="设备名称"
            align="center"
            prop="eqpName"
            :show-overflow-tooltip="true"
            width="120"
          />
          <el-table-column
            label="出厂编号"
            align="center"
            prop="factoryNumber"
            :show-overflow-tooltip="true"
            width="120"
          />
          <el-table-column
            label="工序"
            align="center"
            prop="process"
            :show-overflow-tooltip="true"
            width="120"
          >
            <template #default="scope">
              <div>{{ getDictLabel(DICT_TYPE.SYSTEM_EQP_PROCESS, scope.row.process) }}</div>
            </template>
          </el-table-column>
          <el-table-column
            label="类别"
            align="center"
            prop="category"
            :show-overflow-tooltip="true"
            width="120"
          >
            <template #default="scope">
              <div>{{ getDictLabel(DICT_TYPE.SYSTEM_EQP_CATEGORY, scope.row.category) }}</div>
            </template>
          </el-table-column>
          <el-table-column
            label="规格型号"
            align="center"
            prop="eqpModel"
            :show-overflow-tooltip="true"
            width="120"
          >
            <template #default="scope">
              <div>{{ getDictLabel(DICT_TYPE.SYSTEM_EQP_MODEL, scope.row.eqpModel) }}</div>
            </template>
          </el-table-column>
          <el-table-column
            label="固定资产编号"
            align="center"
            prop="assetNumber"
            :show-overflow-tooltip="true"
            width="120"
          />
          <el-table-column
            label="设备类型"
            align="center"
            prop="eqpType"
            :show-overflow-tooltip="true"
            width="120"
          >
            <template #default="scope">
              <div>{{ getDictLabel(DICT_TYPE.SYSTEM_EQP_TYPE, scope.row.eqpType) }}</div>
            </template>
          </el-table-column>
          <el-table-column
            label="使用部门"
            align="center"
            prop="dept.name"
            :show-overflow-tooltip="true"
            width="120"
          >
            <template #default="scope">
              <div>{{ getDictLabel(DICT_TYPE.SYSTEM_EQP_DEPARTMENT, scope.row.dept?.name) }}</div>
            </template>
          </el-table-column>
          <el-table-column
            label="安装地点"
            align="center"
            prop="installLocation"
            :show-overflow-tooltip="true"
            width="120"
          />
          <el-table-column
            label="验收状态"
            align="center"
            prop="inspectionStatus"
            :show-overflow-tooltip="true"
            width="120"
          >
            <template #default="scope">
              <div>{{
                getDictLabel(DICT_TYPE.SYSTEM_EQP_INSPECTIONSTATUS, scope.row.inspectionStatus)
              }}</div>
            </template>
          </el-table-column>
          <el-table-column
            label="设备状态"
            align="center"
            prop="eqpStatus"
            :show-overflow-tooltip="true"
            width="120"
          >
            <template #default="scope">
              <div>{{ getDictLabel(DICT_TYPE.SYSTEM_EQP_EQPSTATUS, scope.row.eqpStatus) }}</div>
            </template>
          </el-table-column>
          <el-table-column
            label="厂商"
            align="center"
            prop="manufacturer"
            :show-overflow-tooltip="true"
            width="120"
          />
          <el-table-column
            label="入厂时间"
            align="center"
            prop="manufactureDate"
            :formatter="dateFormatter"
            width="180"
          />
          <el-table-column
            label="使用期限"
            align="center"
            prop="expiryPeriod"
            :show-overflow-tooltip="true"
            width="120"
          >
            <template #default="scope">
              {{ `${scope.row.expiryPeriod} ${scope.row.expiryPeriodUnit}` }}
            </template>
          </el-table-column>
          <!-- <el-table-column
            label="当前寿命"
            align="center"
            prop="life"
            :show-overflow-tooltip="true"
            width="120"
          >
            <template #default="scope">
              {{ scope.row.life ? `${scope.row.life} 天` : '' }}
            </template>
          </el-table-column> -->
          <el-table-column label="操作" align="center" width="250" fixed="right">
            <template #default="scope">
              <div class="flex items-center justify-center">
                <el-button
                  v-hasPermi="['system:eqp:permUpdate']"
                  type="primary"
                  link
                  @click="openPermissionForm(false, scope.row)"
                >
                  <Icon icon="ep:user" /> 设备权限分配
                </el-button>
                <el-button
                  v-hasPermi="['system:eqp:update']"
                  type="primary"
                  link
                  @click="openForm('update', scope.row)"
                >
                  <Icon icon="ep:edit" />修改
                </el-button>
                <el-button
                  v-hasPermi="['system:eqp:delete']"
                  type="danger"
                  link
                  @click="handleDelete(scope.row.id)"
                >
                  <Icon icon="ep:delete" />删除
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
    </div>
  </div>

  <!-- 添加或修改用户对话框 -->
  <DeviceForm ref="formRef" @success="getList" />
  <!-- 用户导入对话框 -->
  <DeviceImportForm ref="importFormRef" @success="getList" :treeId="treeId" />
  <!-- 设备文档批量导入对话框 -->
  <SopBatchImportForm ref="SopBatchImportFormRef" @success="getList" />
  <!-- 编辑设备权限 -->
  <PermissionForm ref="permissionFormRef" @success="handlePermissionSuccess" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getDictLabel } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import * as DeviceApi from '@/api/model/device'
import DeviceForm from './DeviceForm.vue'
import DeviceImportForm from './DeviceImportForm.vue'
import SopBatchImportForm from './SopBatchImportForm.vue'
import PermissionForm from './PermissionForm.vue'

defineOptions({ name: 'ModelDevice' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  eqpNumber: '',
  treeIds: ''
})
const queryFormRef = ref() // 搜索的表单
const tree = ref()
const treeId = ref()

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await DeviceApi.getDevicePage(queryParams)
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
  queryFormRef.value?.resetFields()
  handleQuery()
}

/** 处理部门被点击 */
const handleSelected = async (row) => {
  const ids = await tree.value.getIdsById(row)
  queryParams.treeIds = ids.join(',')
  treeId.value = row.id
  await getList()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, row?: number) => {
  formRef.value.open(type, row)
}

const multipleSelection = ref<any>([])

const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

/** 设备权限操作 */
const permissionFormRef = ref()
const openPermissionForm = (isBatch, row?: any) => {
  if (isBatch) {
    if (multipleSelection.value.length == 0) return message.warning('请选择设备')
    permissionFormRef.value.open(multipleSelection.value)
  } else {
    permissionFormRef.value.open([row])
  }
}

const tableRef = ref()
const handlePermissionSuccess = () => {
  tableRef.value.clearSelection()
  getList()
}

/** 用户导入 */
const importFormRef = ref()
const handleImport = () => {
  if (treeId.value) importFormRef.value.open()
  else message.warning('请先选择层级')
}

/** 导出按钮操作 */
const exportLoading = ref(false)
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await DeviceApi.exportDevice(queryParams)
    download.excel(data, '设备列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** sop文档批量导入 */
const SopBatchImportFormRef = ref()
const handleSopBatchImport = () => {
  SopBatchImportFormRef.value.open()
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await DeviceApi.deleteDevice(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 初始化 */
onMounted(async () => {
  const ids = await tree.value.getIdsById()
  queryParams.treeIds = ids.join(',')
  await getList()
})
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
</style>
