<template>
  <div class="tab-container">
    <div class="left">
      <ContentWrap class="h-1/1">
        <warehouse-tree ref="tree" @handleSelected="handleSelected" />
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
            <el-button
              v-if="inOutFlittingFlag"
              type="warning"
              plain
              @click="openOutOfStorageForm(null, warehouseId)"
              v-hasPermi="['repair:order-outbound:create']"
            >
              <Icon icon="ep:upload" />备件出库
            </el-button>
            <el-button
              v-if="inOutFlittingFlag"
              type="primary"
              plain
              @click="openInOfStorageForm(null, warehouseId)"
              v-hasPermi="['repair:order-inbound:create']"
            >
              <Icon icon="ep:download" /> 备件入库
            </el-button>
            <el-button
              v-if="inOutFlittingFlag"
              type="success"
              plain
              @click="openFlittingForm(null, warehouseId)"
              v-hasPermi="['repair:order-allocate:create']"
            >
              <Icon icon="ep:sort" /> 调拨申请
            </el-button>
            <el-button
              v-if="inOutFlittingFlag"
              type="primary"
              plain
              @click="handleBatchInbound"
              v-hasPermi="['repair:order-inbound:create']"
            >
              <Icon icon="ep:download" /> 备件批量入库
            </el-button>
          </el-form-item>
        </el-form>
      </ContentWrap>
      <ContentWrap>
        <el-table
          v-loading="loading"
          :data="list"
          highlight-current-row
          @current-change="handleCurrentChange"
        >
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
            width="120"
          />
          <el-table-column
            label="规格型号"
            align="center"
            prop="repairInfoDTO.repairModel"
            :show-overflow-tooltip="true"
          >
            <template #default="scope"
              >{{
                getDictLabel(DICT_TYPE.SYSTEM_REPAIR_MODEL, scope.row.repairInfoDTO.repairModel)
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="备件类型"
            align="center"
            prop="repairInfoDTO.categoryVos"
            :show-overflow-tooltip="true"
            width="150"
          >
            <template #default="scope">
              <Tags
                :values="
                  scope.row.repairInfoDTO?.categoryVos?.map((item) =>
                    getDictLabel(DICT_TYPE.SYSTEM_REPAIR_CATEGORY, item.category)
                  )
                "
                :maxCount="2"
              />
            </template>
          </el-table-column>
          <el-table-column
            label="仓库"
            align="center"
            prop="warehouseId"
            :show-overflow-tooltip="true"
            width="100"
          >
            <template #default="scope">
              <el-tag>{{ warehouseMap?.[scope.row.warehouseId]?.name }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="关联设备"
            align="center"
            prop="repairInfoDTO.eqpModules"
            :show-overflow-tooltip="true"
            width="200"
          >
            <template #default="scope">
              <Tags
                :values="
                  scope.row.repairInfoDTO?.eqpModules?.map((item) => eqpMap?.[item.eqpId]?.name)
                "
                :maxCount="2"
              />
            </template>
          </el-table-column>
          <el-table-column
            label="是否原厂"
            align="center"
            prop="repairInfoDTO.oemPart"
            :show-overflow-tooltip="true"
          >
            <template #default="scope">
              {{ scope.row.repairInfoDTO.oemPart ? '是' : '否' }}
            </template>
          </el-table-column>
          <el-table-column
            label="审核状态"
            align="center"
            prop=""
            :show-overflow-tooltip="true"
            min-width="100"
          >
            <template #default="scope"> <el-tag>已审核</el-tag> </template>
          </el-table-column>
          <el-table-column
            label="库存量"
            align="center"
            :show-overflow-tooltip="true"
            prop="stock"
          />
          <el-table-column
            label="额定寿命(天)"
            align="center"
            prop="repairInfoDTO.ratedLife"
            min-width="110"
          />
          <el-table-column
            label="寿命监控"
            align="center"
            prop="repairInfoDTO.lifeMonitor"
            :formatter="dateFormatter"
            min-width="100"
          >
            <template #default="scope">
              {{
                `${scope.row.repairInfoDTO.lifeMonitor} ${scope.row.repairInfoDTO.lifeMonitorUnit}`
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="单价"
            align="center"
            prop="repairInfoDTO.repairCost"
            :show-overflow-tooltip="true"
          />
          <el-table-column label="操作" align="center" width="140" fixed="right">
            <template #default="scope">
              <div
                v-if="warehouseMap[scope.row.warehouseId].inOutFlittingFlag"
                class="flex items-center justify-center"
              >
                <el-button
                  type="primary"
                  link
                  @click="openOutOfStorageForm(scope.row, scope.row.warehouseId)"
                  v-hasPermi="['repair:order-outbound:create']"
                >
                  出库
                </el-button>
                <el-button
                  type="primary"
                  link
                  @click="openInOfStorageForm(scope.row, scope.row.warehouseId)"
                  v-hasPermi="['repair:order-inbound:create']"
                >
                  入库
                </el-button>
                <el-button
                  type="primary"
                  link
                  @click="openFlittingForm(scope.row, scope.row.warehouseId)"
                  v-hasPermi="['repair:order-allocate:create']"
                >
                  调拨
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
      <ContentWrap>
        <div class="tab-box">
          <el-tabs v-model="activeName">
            <el-tab-pane label="出入库明细" name="detail">
              <el-table v-loading="IOLoading" :data="IOList">
                <el-table-column
                  label="备件名称"
                  align="center"
                  prop="repairName"
                  :show-overflow-tooltip="true"
                  width="150"
                />
                <el-table-column
                  label="类型"
                  align="center"
                  prop="type"
                  :show-overflow-tooltip="true"
                >
                  <template #default="scope">
                    <el-tag>{{ getType(scope.row) }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column
                  label="数量"
                  align="center"
                  prop="quantity"
                  :show-overflow-tooltip="true"
                />
                <el-table-column
                  label="仓库"
                  align="center"
                  prop="warehouse"
                  :show-overflow-tooltip="true"
                  width="150"
                />
                <el-table-column label="出/入库单号" align="center" prop="number" width="300">
                  <template #default="scope">
                    <el-tooltip placement="top">
                      <template #content>
                        <vue-qrcode
                          :value="scope.row.number"
                          :options="{ width: 150 }"
                        ></vue-qrcode>
                      </template>
                      {{ scope.row.number }}
                    </el-tooltip>
                  </template>
                </el-table-column>
                <el-table-column
                  label="时间"
                  align="center"
                  prop="date"
                  :formatter="dateFormatter"
                  width="180"
                />
                <el-table-column
                  label="关联工单"
                  align="center"
                  prop="taskOrderNumber"
                  :show-overflow-tooltip="true"
                  width="250"
                >
                  <template #default="scope">
                    <el-button
                      type="text"
                      @click="handleTaskOrderNavigate(scope.row.taskOrderNumber)"
                      >{{ scope.row.taskOrderNumber }}</el-button
                    >
                  </template>
                </el-table-column>
              </el-table>
              <Pagination
                :total="IOTotal"
                v-model:page="IOQueryParams.pageNo"
                v-model:limit="IOQueryParams.pageSize"
                @pagination="getIOList"
              />
            </el-tab-pane>
            <el-tab-pane label="更换记录" name="replace">
              <el-table v-loading="replaceLoading" :data="replaceList">
                <el-table-column
                  label="备件名称"
                  align="center"
                  prop="repairName"
                  :show-overflow-tooltip="true"
                  width="150"
                />
                <el-table-column
                  label="更换设备"
                  align="center"
                  prop="type"
                  :show-overflow-tooltip="true"
                  min-width="120"
                >
                  <template #default="scope">
                    <el-tag>{{ scope.row.eqpName }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="数量" align="center" prop="actualCnt" min-width="80" />
                <el-table-column
                  label="时间"
                  align="center"
                  prop="replaceTime"
                  :formatter="dateFormatter"
                  width="180"
                />
                <el-table-column
                  label="出库仓库"
                  align="center"
                  prop="warehouseName"
                  :show-overflow-tooltip="true"
                  width="150"
                />
                <el-table-column label="出库单号" align="center" prop="outBoundNumber" width="300">
                  <template #default="scope">
                    <el-tooltip placement="top">
                      <template #content>
                        <vue-qrcode
                          :value="scope.row.outBoundNumber"
                          :options="{ width: 150 }"
                        ></vue-qrcode>
                      </template>
                      {{ scope.row.outBoundNumber }}
                    </el-tooltip>
                  </template>
                </el-table-column>
                <el-table-column
                  label="关联工单名称"
                  align="center"
                  prop="reason"
                  :show-overflow-tooltip="true"
                  width="250"
                />
                <el-table-column
                  label="关联工单编号"
                  align="center"
                  prop="processInstanceId"
                  :show-overflow-tooltip="true"
                  width="250"
                >
                  <template #default="scope">
                    <el-button
                      type="text"
                      @click="handleTaskOrderNavigate(scope.row.processInstanceId)"
                      >{{ scope.row.processInstanceId }}</el-button
                    >
                  </template>
                </el-table-column>
                <el-table-column
                  label="寿命监控(天)"
                  align="center"
                  prop="life"
                  :show-overflow-tooltip="true"
                  min-width="120"
                />
              </el-table>
              <Pagination
                :total="replaceTotal"
                v-model:page="replaceQueryParams.pageNo"
                v-model:limit="replaceQueryParams.pageSize"
                @pagination="getReplaceList"
              />
            </el-tab-pane>
          </el-tabs>
          <div class="date-picker" v-show="activeName === 'replace'">
            <el-date-picker
              v-model="replaceQueryParams.replaceTime"
              value-format="YYYY-MM-DD HH:mm:ss"
              type="daterange"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
              class="!w-240px"
              @change="handleReplaceTimeChange"
            />
          </div>
        </div>
      </ContentWrap>
    </div>
  </div>

  <InOfStorageForm ref="inOfStorageFormRef" @success="getList" />
  <OutOfStorageForm ref="outOfStorageFormRef" @success="getList" />
  <FlittingForm ref="flittingFormRef" @success="getList" />
  <BatchInboundForm ref="batchInboundFormRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getDictLabel } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as SparePartApi from '@/api/model/sparePart'
import InOfStorageForm from '../InOfStorageForm.vue'
import OutOfStorageForm from '../OutOfStorageForm.vue'
import FlittingForm from '../FlittingForm.vue'
import BatchInboundForm from './BatchInboundForm.vue'
import { isEmpty } from 'lodash-es'
import * as FactoryApi from '@/api/model/factory'
import * as WarehouseApi from '@/api/model/warehouse'
import VueQrcode from '@chenfengyuan/vue-qrcode'

defineOptions({ name: 'SparePartAccount' })

const router = useRouter() // 路由对象

const activeName = ref('detail')
const tree = ref()
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  warehouseIds: [],
  repairName: undefined,
  repairNumber: undefined
})
const warehouseId = ref()
const inOutFlittingFlag = ref(1)
const IOLoading = ref(false) // 列表的加载中
const IOTotal = ref(0) // 列表的总页数
const IOList = ref([]) // 列表的数
const IOQueryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  warehouseId: undefined,
  repairId: undefined
})
const replaceLoading = ref(false) // 列表的加载中
const replaceTotal = ref(0) // 列表的总页数
const replaceList = ref([]) // 列表的数
const replaceQueryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  warehouseId: undefined,
  repairId: undefined,
  replaceTime: undefined
})
const queryFormRef = ref() // 搜索的表单
const eqpMap = ref({})
const warehouseMap = ref({})

const handleEqpTree = (treeData) => {
  treeData.forEach((item) => {
    if (item.levelName === 'eqp') eqpMap.value[item.eqpId] = item

    if (!isEmpty(item.childrenTrees)) handleEqpTree(item.childrenTrees)
  })
}

const getEqpMap = async () => {
  const data = await FactoryApi.getEqpTree(1)
  handleEqpTree(data)
}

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
  const ids = tree.value.getIdsById(row.id)
  queryParams.warehouseIds = ids
  warehouseId.value = row.id
  inOutFlittingFlag.value = row.inOutFlittingFlag
  await getList()
}

const inOfStorageFormRef = ref()
const openInOfStorageForm = (row, warehouseId) => {
  inOfStorageFormRef.value.open(row, warehouseId)
}

const outOfStorageFormRef = ref()
const openOutOfStorageForm = (row, warehouseId) => {
  outOfStorageFormRef.value.open(row, warehouseId)
}

const flittingFormRef = ref()
const openFlittingForm = (row, warehouseId) => {
  flittingFormRef.value.open(row, warehouseId)
}

/** 备件批量入库 */
const batchInboundFormRef = ref()
const handleBatchInbound = () => {
  batchInboundFormRef.value.open()
}

const getIOList = async () => {
  IOLoading.value = true
  try {
    const data = await SparePartApi.getRepairDetails(IOQueryParams)
    IOList.value = data.list
    IOTotal.value = data.total
  } finally {
    IOLoading.value = false
  }
}

const getReplaceList = async () => {
  replaceLoading.value = true
  try {
    const data = await SparePartApi.getRepairReplace(replaceQueryParams)
    replaceList.value = data.list
    replaceTotal.value = data.total
  } finally {
    replaceLoading.value = false
  }
}

const handleReplaceTimeChange = () => {
  getReplaceList()
}

const handleCurrentChange = (row) => {
  if (!row) return
  IOQueryParams.warehouseId = row.warehouseId
  IOQueryParams.repairId = row.repairId
  getIOList()

  replaceQueryParams.warehouseId = row.warehouseId
  replaceQueryParams.repairId = row.repairId
  getReplaceList()
}

const getType = (row) => {
  const dict = row.quantity >= 0 ? DICT_TYPE.INBOUND_TYPE : DICT_TYPE.OUTBOUND_TYPE
  const type = row.repairOrderType || row.type
  return getDictLabel(dict, type) || type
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
onMounted(async () => {
  await getEqpMap()
  await getWarehouseMap()
  await getList()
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
}

.title {
  font-size: 16px;
}

.divider {
  margin: 8px 0px;
}

.tab-box {
  position: relative;
  .date-picker {
    position: absolute;
    right: 0px;
    top: 0px;
  }
}
</style>
