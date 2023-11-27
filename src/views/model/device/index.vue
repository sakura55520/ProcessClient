<template>
  <el-tabs v-model="activeName">
    <el-tab-pane label="设备信息" name="info" class="tab-pane">
      <div class="tab-container">
        <div class="left">
          <ContentWrap class="h-1/1">
            <device-tree @handleSelected="handleSelected" />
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
            >
              <el-form-item label="设备名称" prop="eqpName">
                <el-input
                  v-model="queryParams.eqpName"
                  placeholder="请输入设备名称"
                  clearable
                  @keyup.enter="handleQuery"
                  class="!w-240px"
                />
              </el-form-item>
              <el-form-item>
                <el-button @click="handleQuery"><Icon icon="ep:search" />搜索</el-button>
                <el-button @click="resetQuery"><Icon icon="ep:refresh" />重置</el-button>
                <el-button type="primary" plain @click="openForm('create')">
                  <Icon icon="ep:plus" /> 新增
                </el-button>
                <el-button type="warning" plain @click="handleImport">
                  <Icon icon="ep:upload" /> 导入
                </el-button>
                <el-button type="success" plain @click="handleExport" :loading="exportLoading">
                  <Icon icon="ep:download" />导出
                </el-button>
              </el-form-item>
            </el-form>
          </ContentWrap>
          <ContentWrap>
            <el-table v-loading="loading" :data="list">
              <el-table-column label="用户编号" align="center" key="id" prop="id" />
              <el-table-column
                label="设备名称"
                align="center"
                prop="username"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="设备编号"
                align="center"
                prop="nickname"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="类别"
                align="center"
                key="deptName"
                prop="dept.name"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="规格型号"
                align="center"
                key="deptName"
                prop="dept.name"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="固定资产编号"
                align="center"
                key="deptName"
                prop="dept.name"
                :show-overflow-tooltip="true"
                width="150"
              />
              <el-table-column
                label="使用部门"
                align="center"
                key="deptName"
                prop="dept.name"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="安装地点"
                align="center"
                key="deptName"
                prop="dept.name"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="厂商"
                align="center"
                key="deptName"
                prop="dept.name"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="出厂时间"
                align="center"
                prop="createTime"
                :formatter="dateFormatter"
                width="180"
              />
              <el-table-column
                label="使用期限"
                align="center"
                key="deptName"
                prop="dept.name"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="负责人"
                align="center"
                key="deptName"
                prop="dept.name"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="联系方式"
                align="center"
                key="deptName"
                prop="dept.name"
                :show-overflow-tooltip="true"
              />
              <el-table-column label="操作" align="center" width="160">
                <template #default="scope">
                  <div class="flex items-center justify-center">
                    <el-button type="primary" link @click="openForm('update', scope.row.id)">
                      <Icon icon="ep:edit" />修改
                    </el-button>
                    <el-button type="primary" link @click="handleDelete(scope.row.id)">
                      <Icon icon="ep:delete" />删除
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
        </div>
      </div>
    </el-tab-pane>
    <el-tab-pane label="设备状态" name="status">Config</el-tab-pane>
  </el-tabs>

  <!-- 添加或修改用户对话框 -->
  <DeviceForm ref="formRef" @success="getList" />
  <!-- 用户导入对话框 -->
  <DeviceImportForm ref="importFormRef" @success="getList" />
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { CommonStatusEnum } from '@/utils/constants'
import * as DeviceApi from '@/api/model/device'
import DeviceForm from './DeviceForm.vue'
import DeviceImportForm from './DeviceImportForm.vue'

defineOptions({ name: 'ModelDevice' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const activeName = ref('info')
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数
const queryParams = reactive({
  page: 1,
  pageSize: 10,
  eqpName: '',
  treeId: 0
})
const queryFormRef = ref() // 搜索的表单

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
  queryParams.page = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

/** 处理部门被点击 */
const handleSelected = async (row) => {
  queryParams.treeId = row.id
  await getList()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 用户导入 */
const importFormRef = ref()
const handleImport = () => {
  importFormRef.value.open()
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
    download.excel(data, '用户数据.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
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
onMounted(() => {
  getList()
})
</script>
<style lang="scss" scoped>
.tab-pane {
  width: 100%;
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
}
</style>
