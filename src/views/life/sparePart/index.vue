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
      <el-form-item label="物料编码" prop="repairNumber">
        <el-input v-model="queryParams.repairNumber" placeholder="请输入物料编码" />
      </el-form-item>
      <el-form-item label="备件名称" prop="repairName">
        <el-input v-model="queryParams.repairName" placeholder="请输入备件名称" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="物料编码" align="center" prop="repairNumber" width="120" />
      <el-table-column label="备件名称" align="center" prop="repairName" width="150" />
      <el-table-column label="规格型号" align="center" prop="type" width="120" />
      <el-table-column label="寿命预警值(天)" align="center" prop="type" width="120" />
      <el-table-column label="通知方式" align="center" prop="status">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.MAINTENANCE_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" fixed="right" width="120">
        <template #default="scope">
          <div class="btn">
            <el-button link type="primary" @click="openForm('update', scope.row.id)">
              编辑
            </el-button>
            <el-button link type="danger" @click="handleDelete(scope.row.id)"> 删除 </el-button>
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
  <LifeForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import download from '@/utils/download'
import * as MaintenanceApi from '@/api/model/maintenance'
import LifeForm from './LifeForm.vue'

defineOptions({ name: 'NotificationTemplate' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  repairNumber: undefined,
  repairName: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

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

const handleStartMaintenance = async (id) => {
  await message.confirm('请确认是否开始保养?', '开始保养')
  await MaintenanceApi.startMaintenance({ id })
  message.success('保养已开始')
  await getList()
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
