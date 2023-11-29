<template>
  <div class="tab-container">
    <div class="left">
      <ContentWrap class="h-1/1">
        <warehouse-tree @handleSelected="handleSelected" />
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
          <el-form-item label="备件名称" prop="repairName">
            <el-input
              v-model="queryParams.repairName"
              placeholder="请输入物料编码"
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
            <el-button type="warning" plain @click="openOutOfStorageForm">
              <img :src="outbound" /> 备件出库
            </el-button>
            <el-button type="primary" plain @click="openInOfStorageForm">
              <img :src="inbound" /> 备件入库
            </el-button>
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
            prop="repairInfoDTO.repairModel"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="备件类型"
            align="center"
            prop="repairInfoDTO.categoryVos"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="关联设备"
            align="center"
            prop="repairInfoDTO.eqpModules"
            :show-overflow-tooltip="true"
            width="150"
          />
          <el-table-column
            label="是否原厂"
            align="center"
            prop="repairInfoDTO.oemPart"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="库存量"
            align="center"
            prop="stock"
            :show-overflow-tooltip="true"
          />
          <!-- <el-table-column
            label="仓库"
            align="center"
            prop="manufacturer"
            :show-overflow-tooltip="true"
          /> -->
          <el-table-column
            label="额定寿命"
            align="center"
            prop="repairInfoDTO.lifeMonitor"
            :formatter="dateFormatter"
            width="180"
          />
          <el-table-column
            label="单价"
            align="center"
            prop="repairInfoDTO.repairCost"
            :show-overflow-tooltip="true"
          />
          <el-table-column label="操作" align="center" width="160">
            <template #default="scope">
              <div class="flex items-center justify-center">
                <el-button type="primary" link @click="openOutOfStorageForm(scope.row.id)">
                  <img :src="outbound" />出库
                </el-button>
                <el-button type="primary" link @click="openInOfStorageForm(scope.row.id)">
                  <img :src="inbound" />入库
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

  <in-of-storage-form ref="inOfStorageFormRef" @success="getList" />
  <out-of-storage-form ref="outOfStorageFormRef" @success="getList" />
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import * as SparePartApi from '@/api/model/sparePart'
import inbound from '@/assets/svgs/inbound.svg'
import outbound from '@/assets/svgs/outbound.svg'

defineOptions({ name: 'SparePartAccount' })

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  warehouseIds: undefined,
  repairName: undefined,
  repairNumber: undefined
})
const queryFormRef = ref() // 搜索的表单

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await SparePartApi.getWarehouseStockPage(queryParams)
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
  queryParams.warehouseIds = row.id
  await getList()
}

const inOfStorageFormRef = ref()
const openInOfStorageForm = (id?: number) => {
  inOfStorageFormRef.value.open(id)
}

const outOfStorageFormRef = ref()
const openOutOfStorageForm = (id?: number) => {
  outOfStorageFormRef.value.open(id)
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
</style>
