<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
      @submit.native.prevent
    >
      <el-form-item label="事件名称" prop="eventName">
        <el-input v-model="queryParams.eventName" placeholder="请输入事件名称" />
      </el-form-item>
      <el-form-item label="事件KEY" prop="eventKey">
        <el-input v-model="queryParams.eventKey" placeholder="请输入事件KEY" />
      </el-form-item>
      <el-form-item label="状态" prop="enable">
        <el-select
          v-model="queryParams.enable"
          placeholder="请选择状态"
          filterable
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in [
              { label: '启用', value: true },
              { label: '禁用', value: false }
            ]"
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
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="事件名称" align="center" prop="eventName" min-width="170" />
      <el-table-column label="事件KEY" align="center" prop="eventKey" min-width="170" />
      <el-table-column
        label="内容模版"
        align="center"
        prop="template"
        min-width="300"
        :show-overflow-tooltip="true"
      />
      <el-table-column label="状态" align="center" prop="enable">
        <template #default="scope">
          <el-switch v-model="scope.row.enable" @change="handleEnableChange(scope.row)" />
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
  <TemplateForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as NotificationTemplateApi from '@/api/notification/template'
import TemplateForm from './TemplateForm.vue'

defineOptions({ name: 'NotificationTemplate' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  eventName: undefined,
  eventKey: undefined,
  enable: ''
})
const queryFormRef = ref() // 搜索的表单

const handleEnableChange = async (row) => {
  let data = await NotificationTemplateApi.getNotificationTemplateDetail({ id: row.id })
  await NotificationTemplateApi.updateNotificationTemplate({
    ...data,
    enable: row.enable
  })
  message.success(t('common.updateSuccess'))
  await getList()
}

/** 查询保养计划列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await NotificationTemplateApi.getNotificationTemplatePage(queryParams)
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
    await NotificationTemplateApi.deleteNotificationTemplate({ id })
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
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
