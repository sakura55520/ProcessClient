<template>
  <div>
    <ContentWrap>
      <el-form
        class="-mb-15px"
        :model="queryParams"
        ref="queryFormRef"
        :inline="true"
        label-width="68px"
        @submit.native.prevent
      >
        <el-form-item label="模型名称" prop="modelName">
          <el-input
            v-model="queryParams.modelName"
            placeholder="请输入模型名称"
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
        </el-form-item>
      </el-form>
    </ContentWrap>
    <ContentWrap>
      <el-table v-loading="loading" :data="list">
        <el-table-column
          label="模型名称"
          align="center"
          prop="modelName"
          :show-overflow-tooltip="true"
          min-width="150"
        />
        <el-table-column
          label="描述"
          align="center"
          prop="remark"
          :show-overflow-tooltip="true"
          min-width="200"
        />
        <el-table-column label="关联设备" align="center" prop="eqpList" min-width="250">
          <template #default="scope">
            <Tags :values="scope.row.eqpList?.map((item) => item.eqpName)" :maxCount="3" />
          </template>
        </el-table-column>
        <el-table-column
          label="更新时间"
          align="center"
          prop="updateTime"
          :formatter="dateFormatter"
          min-width="200"
        />
        <el-table-column label="操作" align="center" width="140" fixed="right">
          <template #default="scope">
            <div class="flex items-center justify-center">
              <el-button
                v-hasPermi="['system:eqp:update']"
                type="primary"
                link
                @click="openForm('update', scope.row)"
              >
                <Icon icon="ep:edit" />编辑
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

  <StatusForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import * as DeviceApi from '@/api/model/device'
import StatusForm from './StatusForm.vue'

defineOptions({ name: 'DeviceStatus' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  modelName: ''
})
const queryFormRef = ref() // 搜索的表单

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await DeviceApi.getStatusModelPage(queryParams)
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

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, row?: number) => {
  formRef.value.open(type, row)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await DeviceApi.deleteStatusModel({ id })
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