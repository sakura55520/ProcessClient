<template>
  <Dialog v-model="dialogVisible" title="知识列表" width="90%">
    <ContentWrap>
      <!-- 搜索工作栏 -->
      <el-form
        class="-mb-15px"
        :model="queryParams"
        ref="queryFormRef"
        :inline="true"
        label-width="90px"
        @submit.native.prevent
      >
        <el-form-item label="知识名称" prop="name">
          <el-input
            v-model="queryParams.name"
            placeholder="请输入知识名称"
            clearable
            @keyup.enter="handleQuery"
            class="!w-240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
          <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
          <el-button
            type="primary"
            plain
            @click="openForm('create')"
            v-hasPermi="['bpm:model:create']"
          >
            <Icon icon="ep:plus" class="mr-5px" /> 新建知识
          </el-button>
        </el-form-item>
      </el-form>
    </ContentWrap>

    <!-- 列表 -->
    <ContentWrap>
      <el-table v-loading="loading" :data="list">
        <el-table-column
          label="知识名称"
          align="center"
          prop="name"
          min-width="150"
          :show-overflow-tooltip="true"
        />
        <el-table-column
          label="关键设备"
          align="center"
          prop="eqpRelationList"
          min-width="250"
          :show-overflow-tooltip="true"
        >
          <template #default="scope">
            <Tags :values="scope.row.eqpRelationList?.map((item) => item.eqpName)" :maxCount="3" />
          </template>
        </el-table-column>
        <el-table-column
          label="关键词"
          align="center"
          prop="keyWord"
          min-width="150"
          :show-overflow-tooltip="true"
        />
        <el-table-column
          label="更新时间"
          align="center"
          prop="updateTime"
          width="200"
          :formatter="dateFormatter"
        />
        <el-table-column label="操作" align="center" width="150" fixed="right">
          <template #default="scope">
            <el-button
              link
              type="primary"
              @click="openForm('update', scope.row)"
              v-hasPermi="['bpm:model:update']"
            >
              编辑
            </el-button>
            <el-button
              link
              type="danger"
              @click="handleDelete(scope.row.id)"
              v-hasPermi="['bpm:model:delete']"
            >
              删除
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
    <KnowLedgeForm ref="formRef" :warehouseId="queryParams.warehouseId" @success="getList" />
  </Dialog>
</template>
<script lang="ts" setup>
import { dayjs } from 'element-plus'
import * as RepositoryApi from '@/api/system/repository'
import KnowLedgeForm from './KnowLedgeForm.vue'
import { dateFormatter } from '@/utils/formatTime'

defineOptions({ name: 'KnowLedgeForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  warehouseId: undefined,
  name: undefined,
  keyWord: undefined
})
const queryFormRef = ref() // 搜索的表单
/** 打开弹窗 */
const open = (row) => {
  dialogVisible.value = true
  queryParams.warehouseId = row.id
  getList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await RepositoryApi.getKnowledgePage(queryParams)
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
const openForm = (type: string, row?) => {
  formRef.value.open(type, row)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    await RepositoryApi.deleteKnowledge({ id })
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}
</script>
