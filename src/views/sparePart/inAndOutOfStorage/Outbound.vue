<template>
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="备件名称" prop="repairName">
        <el-input
          v-model="queryParams.repairName"
          placeholder="请输入备件名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="物料编码" prop="repairNumber">
        <el-input
          v-model="queryParams.repairNumber"
          placeholder="请输入物料编码"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" />重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column
        label="物料编码"
        align="center"
        prop="repairNumber"
        :show-overflow-tooltip="true"
        width="150"
      />
      <el-table-column
        label="备件名称"
        align="center"
        prop="repairName"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="规格型号"
        align="center"
        prop="repairModel"
        :show-overflow-tooltip="true"
      >
        <template #default="scope"
          >{{ getDictLabel(DICT_TYPE.SYSTEM_REPAIR_MODEL, scope.row.repairModel) }}
        </template>
      </el-table-column>
      <el-table-column label="数量" align="center" prop="quantity" :show-overflow-tooltip="true" />
      <el-table-column
        label="出库仓库"
        align="center"
        prop="warehouse"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="出库类型"
        align="center"
        prop="outboundType"
        :show-overflow-tooltip="true"
        width="100"
      >
        <template #default="scope"
          >{{ getDictLabel(DICT_TYPE.OUTBOUND_TYPE, scope.row.outboundType) }}
        </template>
      </el-table-column>
      <el-table-column
        label="关联工单"
        align="center"
        prop="taskOrderNumber"
        :show-overflow-tooltip="true"
        width="250"
      >
        <template #default="scope">
          <el-button type="text" @click="handleTaskOrderNavigate(scope.row.taskOrderNumber)">{{
            scope.row.taskOrderNumber
          }}</el-button>
        </template>
      </el-table-column>
      <!-- <el-table-column label="时间" align="center" prop="" :formatter="dateFormatter" width="180" /> -->
      <el-table-column label="领用人" align="center" prop="owner" :show-overflow-tooltip="true" />
      <el-table-column
        label="领用原因"
        align="center"
        prop="reason"
        :show-overflow-tooltip="true"
        width="100"
      />
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        width="180"
        :formatter="dateFormatter"
      />
      <el-table-column label="操作" align="center" width="160" fixed="right">
        <template #default="scope">
          <div class="flex items-center justify-center">
            <el-button
              type="primary"
              link
              @click="openOutOfStorageForm(scope.row, scope.row.warehouseId)"
              v-hasPermi="['repair:order-outbound:create']"
            >
              创建出库单
            </el-button>
            <el-button
              type="danger"
              link
              @click="handleDelete(scope.row.id)"
              v-hasPermi="['repair:order-outbound:close']"
            >
              关闭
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

  <OutOfStorageForm ref="outOfStorageFormRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getDictLabel } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as SparePartApi from '@/api/model/sparePart'
import OutOfStorageForm from '../OutOfStorageForm.vue'

const router = useRouter() // 路由对象

defineOptions({ name: 'Outbound' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  repairName: undefined,
  repairNumber: undefined
})
const queryFormRef = ref() // 搜索的表单

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await SparePartApi.getOutboundDetails(queryParams)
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

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await SparePartApi.closeOrderOutbound(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

const outOfStorageFormRef = ref()
const openOutOfStorageForm = (row, warehouseId) => {
  outOfStorageFormRef.value.open(row, warehouseId)
}

const handleTaskOrderNavigate = (taskOrderNumber) => {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: taskOrderNumber
    }
  })
}

/** 初始化 */
onMounted(() => {
  getList()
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

.tags {
  display: flex;
  gap: 5px;
  justify-content: center;
}

.title {
  font-size: 16px;
}

.divider {
  margin: 8px 0px;
}
</style>
