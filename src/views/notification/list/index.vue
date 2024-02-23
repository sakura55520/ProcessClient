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
      <el-form-item label="状态" prop="ackStatus">
        <el-select
          v-model="queryParams.ackStatus"
          placeholder="请选择状态"
          filterable
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in [
              { label: '已处理', value: 1 },
              { label: '未处理', value: 0 }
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
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="事件名称" align="center" prop="eventName" min-width="170" />
      <el-table-column label="事件KEY" align="center" prop="eventKey" min-width="170" />
      <el-table-column
        label="通知内容"
        align="center"
        prop="templateRendered"
        min-width="200"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="通知时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        min-width="180"
      />
      <el-table-column label="是否处理" align="center" prop="ackStatus" min-width="120">
        <template #default="scope">
          <el-tag type="success" v-if="scope.row.ackStatus">
            <div class="status">
              <el-checkbox :model-value="true" disabled /><span>已处理</span>
            </div></el-tag
          >
          <el-tag type="danger" v-if="!scope.row.ackStatus">
            <div class="status">
              <el-checkbox :model-value="false" @change="handleAckStatusChange(scope.row.id)" />
              <span>未处理</span>
            </div>
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="处理人" align="center" prop="ackUser.nickname" min-width="170" />
      <el-table-column label="操作" align="center" fixed="right" width="120">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('detail', scope.row.id)">
            详情
          </el-button>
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
  <DetailForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as NotificationListApi from '@/api/notification/list'
import DetailForm from './DetailForm.vue'

defineOptions({ name: 'NotificationList' })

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
  ackStatus: undefined
})
const queryFormRef = ref() // 搜索的表单

/** 查询保养计划列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await NotificationListApi.getNotificationListPage(queryParams)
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
const openForm = (type: string, id: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await NotificationListApi.deleteNotificationList({ id })
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

const handleAckStatusChange = async (id) => {
  await NotificationListApi.ackNotification({ id })
  message.success(t('common.updateSuccess'))
  await getList()
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
<style lang="scss" scoped>
.status {
  display: flex;
  gap: 5px;
  justify-content: center;
  align-items: center;
}
</style>
