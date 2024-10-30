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
      <el-table-column label="物料编码" align="center" prop="repairNumber" min-width="150" />
      <el-table-column label="备件名称" align="center" prop="repairName" min-width="180" />
      <el-table-column label="规格型号" align="center" prop="repairModel" min-width="120" />
      <el-table-column label="库存预警值" align="center" prop="alertValue" min-width="120" />
      <el-table-column label="库存值" align="center" prop="alertValue" min-width="200">
        <template #default="scope">
          <Tags
            :values="
              scope.row.stockList?.map(
                (item) => `${warehouseMap[item.warehouseId].name}: ${item.stock}`
              )
            "
            :maxCount="2"
          />
        </template>
      </el-table-column>
      <el-table-column label="单位" align="center" prop="repairUnit" min-width="90" />
      <el-table-column label="预警仓库" align="center" prop="treeIds" min-width="180">
        <template #default="scope">
          <Tags :values="scope.row.treeIds?.map((item) => warehouseMap[item].name)" :maxCount="2" />
        </template>
      </el-table-column>
      <el-table-column label="通知方式" align="center" prop="messageKey" min-width="180">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.NOTIFICATION_KEYS" :value="scope.row.messageKey" />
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
  <InventoryWarningForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE } from '@/utils/dict'
import * as SparePartInventoryWarningApi from '@/api/model/sparePart/inventoryWarning'
import InventoryWarningForm from './InventoryWarningForm.vue'
import { isEmpty } from 'lodash-es'
import * as WarehouseApi from '@/api/model/warehouse'

defineOptions({ name: 'LifeSparePart' })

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
const warehouseMap = ref({})

const handleWarehouseTree = (treeData) => {
  treeData.forEach((item) => {
    warehouseMap.value[item.id] = item
    if (!isEmpty(item.childrenTrees)) handleWarehouseTree(item.childrenTrees)
  })
}

const getWarehouseMap = async () => {
  const data = await WarehouseApi.getWarehouse()
  handleWarehouseTree(data)
}

/** 查询保养计划列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await SparePartInventoryWarningApi.getSparePartInventoryWarningPage(queryParams)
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
    await SparePartInventoryWarningApi.deleteSparePartInventoryWarning({ id })
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 初始化 **/
onMounted(async () => {
  await getWarehouseMap()
  await getList()
})
</script>
<style lang="scss" scoped>
.btn {
  display: flex;
  justify-content: flex-end;
}
</style>
