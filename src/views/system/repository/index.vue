<template>
  <div class="process-container">
    <div class="left">
      <ContentWrap class="h-1/1">
        <KnowledgeTree ref="tree" @node-click="handleSelected" />
      </ContentWrap>
    </div>
    <div class="right">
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
          <el-form-item label="知识库名称" prop="name">
            <el-input
              v-model="queryParams.name"
              placeholder="请输入知识库名称"
              clearable
              @keyup.enter="handleQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="handleQuery"
              ><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button
            >
            <el-button @click="resetQuery"
              ><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button
            >
            <el-button
              type="primary"
              plain
              @click="openForm('create')"
              v-hasPermi="['system:knowledge:create']"
            >
              <Icon icon="ep:plus" class="mr-5px" /> 新建知识库
            </el-button>
          </el-form-item>
        </el-form>
      </ContentWrap>

      <!-- 列表 -->
      <ContentWrap>
        <el-table v-loading="loading" :data="list">
          <el-table-column
            label="知识库名称"
            align="center"
            prop="name"
            min-width="180"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="描述"
            align="center"
            prop="remark"
            min-width="200"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="知识数"
            align="center"
            prop="knowledgeCount"
            min-width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="更新时间"
            align="center"
            prop="modifyTime"
            width="200"
            :formatter="dateFormatter"
          />
          <el-table-column label="状态" align="center" prop="status" min-width="120">
            <template #default="scope">
              <dict-tag :type="DICT_TYPE.KNOWLEDGE_WAREHOUSE_STATUS" :value="scope.row.status" />
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" width="240" fixed="right">
            <template #default="scope">
              <el-button
                link
                type="primary"
                @click="openForm('update', scope.row)"
                v-hasPermi="['system:knowledge:update']"
              >
                编辑
              </el-button>
              <el-button
                v-if="scope.row.status == 0"
                link
                type="primary"
                @click="handleOnlineOrOffline(scope.row.id, 1)"
                v-hasPermi="['system:knowledge:update']"
              >
                发布
              </el-button>
              <el-button
                v-if="scope.row.status == 1"
                link
                type="primary"
                @click="handleOnlineOrOffline(scope.row.id, 0)"
                v-hasPermi="['system:knowledge:update']"
              >
                下线
              </el-button>
              <el-button
                link
                type="primary"
                @click="openKnowLedgeList(scope.row)"
                v-hasPermi="['system:knowledge:update']"
              >
                知识
              </el-button>
              <el-button
                link
                type="danger"
                @click="handleDelete(scope.row.id)"
                v-hasPermi="['system:knowledge:delete']"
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
        /> </ContentWrap
    ></div>
  </div>
  <!-- 表单弹窗：添加/修改流程 -->
  <EditForm ref="formRef" @success="getList" />
  <KnowLedge ref="knowLedgeRef" @success="getList" />
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as RepositoryApi from '@/api/system/repository'
import EditForm from './EditForm.vue'
import KnowLedge from './KnowLedge.vue'
import KnowledgeTree from '@/components/KnowledgeTree/KnowledgeTree.vue'

defineOptions({ name: 'Repository' })
const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
const { push } = useRouter() // 路由

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  treeIds: undefined
})
const queryFormRef = ref() // 搜索的表单
const tree = ref()

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await RepositoryApi.getKnowledgeWarehousePage(queryParams)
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

const handleSelected = async () => {
  const ids = await tree.value.getIdsById()
  queryParams.treeIds = ids.join(',')
  getList()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, row?) => {
  formRef.value.open(type, row)
}

/** 添加/修改操作 */
const knowLedgeRef = ref()
const openKnowLedgeList = (row) => {
  knowLedgeRef.value.open(row)
}

const handleOnlineOrOffline = async (warehouseId, status) => {
  await RepositoryApi.changeKnowledgeWarehouseStatus({ warehouseId, status })
  message.success(t('common.updateSuccess'))
  // 刷新列表
  await getList()
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    await RepositoryApi.deleteKnowledgeWarehouse({ id })
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 初始化 **/
onMounted(async () => {
  await getList()
})
</script>
<style lang="scss" scoped>
.tag-list {
  display: flex;
  gap: 5px;
}
.process-container {
  display: flex;
  gap: 20px;
  .left {
    width: 380px;
  }
  .right {
    width: calc(100% - 400px);
  }
}
</style>
