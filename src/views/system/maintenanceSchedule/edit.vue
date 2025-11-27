<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :inline="true"
      label-width="68px"
      style="display: flex; justify-content: space-between"
    >
      <div>
        <el-form-item label="年份">
          <el-select
            v-model="maintanenceParams.belong"
            placeholder="请选择年份"
            style="width: 200px"
          >
            <el-option
              v-for="(item, index) in belongList"
              :key="index"
              :value="item"
              :label="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="车间">
          <factory-tree-select
            ref="treeSelect"
            v-model:modelValue="deviceParams.treeId"
            @handleSelected="handleFactoryChange"
            class="!w-240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" plain @click="openForm('create')">
            <Icon icon="ep:plus" class="mr-5px" /> 批量新增
          </el-button>
          <!-- <el-button type="warning" plain @click="openForm('edit')">
            <Icon icon="ep:edit" class="mr-5px" /> 编辑
          </el-button> -->
          <el-button @click="handleRefresh"><Icon icon="ep:refresh" class="mr-5px" /> 刷新</el-button>
          <el-button @click="handleApprove"
            ><Icon icon="ep:user" class="mr-5px" /> 发起审批</el-button
          >
          <el-button @click="handleRecord"><Icon icon="ep:list" class="mr-5px" /> 审批记录</el-button>
          <el-button @click="handlePreview"><Icon icon="ep:view" class="mr-5px" /> 预览</el-button>
          <el-button type="primary" plain @click="handleView">
            <Icon icon="ep:list" class="mr-5px" /> 列表视图
          </el-button>
        </el-form-item>
      </div>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" border @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="40" fixed="left" />
      <el-table-column label="设备编号" align="center" prop="eqpNumber" width="140" fixed="left" />
      <el-table-column label="设备名称" align="center" prop="eqpName" width="140" fixed="left" />
      <el-table-column
        v-for="(month, index) in months"
        :key="index"
        :label="index + 1 + '月'"
        align="center"
        prop="maintanenceList"
        width="280"
      >
        <template #default="scope">
          <div
            class="maintanence-item"
            v-for="(item, i) in scope.row.maintanenceList[index] || []"
            :key="i"
          >
            <div style="width: 100px">{{ dayjs(item.scheduleTime).format('YYYY-MM-DD') }}</div>
            <div style="width: 90px">
              {{ item.type }}
            </div>
            <div style="width: 50px; text-align: right">
              <el-icon
                v-if="!hideEdit(item)"
                class="maintenance-btn"
                @click="openMaintenanceForm('update', item)"
                ><Edit
              /></el-icon>
              <el-icon v-if="!hideEdit(item)" class="maintenance-btn" @click="handleDelete(item.id)"
                ><CircleCloseFilled
              /></el-icon>
            </div>
          </div>
          <div class="add-btn">
            <el-icon
              v-if="!hideAdd(index)"
              class="maintenance-btn"
              @click="
                openMaintenanceForm('create', {
                  month: index,
                  eqpId: scope.row.id,
                  eqpName: scope.row.eqpName
                })
              "
              ><CirclePlusFilled /></el-icon
          ></div>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="deviceParams.pageNo"
      v-model:limit="deviceParams.pageSize"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <BatchForm ref="batchFormRef" @success="handleBatchSuccess" />
  <ApproveForm ref="approveFormRef" />
  <RecordForm ref="recordFormRef" />
  <EditForm ref="maintenanceFormRef" @success="handleSuccess" />
</template>
<script lang="ts" setup>
import template from './../../../template/index.vue'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter, dateFormatter2, dateFormatter3 } from '@/utils/formatTime'
import download from '@/utils/download'
import * as MaintenanceApi from '@/api/model/maintenance'
import * as DeviceApi from '@/api/model/device'
import BatchForm from './BatchForm.vue'
import ApproveForm from './ApproveForm.vue'
import RecordForm from './RecordForm.vue'
import EditForm from './EditForm.vue'
import { exportMaintenancePlanTemplate } from '@/api/model/maintenance'
import dayjs from 'dayjs'

const router = useRouter() // 路由对象

defineOptions({ name: 'DeviceMaintenance' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const treeSelect = ref()

const months = ref(Array.from({ length: 12 }))

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const deviceList = ref<any[]>([]) // 列表的数据
const maintanenceMap = ref({})
const deviceParams = reactive({
  pageNo: 1,
  pageSize: 10,
  treeId: undefined,
  treeIds: undefined
})
const maintanenceParams = reactive({
  belong: dayjs().year() + '年'
})
const exportLoading = ref(false) // 导出的加载中

const typeList = ref<any[]>([])
const belongList = ref<any[]>([])

const multipleSelection = ref<any>([])

const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

const hideEdit = (row) => {
  return (
    row.status == 1 ||
    row.status == 100 ||
    row.status == 101 ||
    row.approvalStatus == 1 ||
    (row.scheduleTime && dayjs() > dayjs(row.scheduleTime))
  )
}

const hideAdd = (month) => {
  let year: any = maintanenceParams.belong.substring(0, 4)
  let date = dayjs().year(year).month(month).endOf('month')
  return date < dayjs()
}

/** 查询保养计划列表 */
const getMaintenanceList = async () => {
  loading.value = true
  try {
    const data = await MaintenanceApi.getMaintenancePlanList(maintanenceParams)
    let map = {}
    data?.forEach((item) => {
      if (!map[item.eqpId]) map[item.eqpId] = Array.from({ length: 12 }).map(() => [])
      if (!item.scheduleTime) return
      let month = dayjs(item.scheduleTime).month()
      map[item.eqpId][month].push(item)
    })
    maintanenceMap.value = map
  } finally {
    loading.value = false
  }
}

const getDeviceList = async () => {
  loading.value = true
  try {
    const data = await DeviceApi.getDevicePage(deviceParams)
    deviceList.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const list = computed(() => {
  return deviceList.value.map((item) => ({
    ...item,
    maintanenceList: maintanenceMap.value[item.id] || []
  }))
})

/** 添加/修改操作 */
const batchFormRef = ref()
const openForm = (type: string) => {
  batchFormRef.value.open(type, {
    eqpIdList: multipleSelection.value.map((item) => item.id),
    belong: maintanenceParams.belong
  })
}

const maintenanceFormRef = ref()
const openMaintenanceForm = (type, row) => {
  if (type == 'create') {
    let year: any = maintanenceParams.belong.substring(0, 4)
    let date = dayjs().year(year).month(row.month).startOf('month')
    row = {
      ...row,
      belong: maintanenceParams.belong,
      planTime: date?.valueOf(),
      scheduleTime: date?.endOf('month').valueOf() || null
    }
  }
  maintenanceFormRef.value.open(type, row)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await MaintenanceApi.deleteMaintenancePlan({ id })
    handleSuccess()
  } catch {}
}

const handleBatchSuccess = () => {
  getMaintenanceList()
}

const handleSuccess = () => {
  message.success('审批已生成')
  getMaintenanceList()
}

const handleFactoryChange = () => {
  deviceParams.pageNo = 1
  deviceParams.treeIds = treeSelect.value.getIdsById().join(',')
}

const handleRefresh = () => {
  getMaintenanceList()
}

const approveFormRef = ref()
const handleApprove = () => {
  approveFormRef.value.open()
}

const recordFormRef = ref()
const handleRecord = () => {
  recordFormRef.value.open()
}

const handlePreview = () => {
  router.push({
    path: '/device/maintenance-schedule'
  })
}

const handleView = () => {
  router.push({
    path: '/device/maintenance'
  })
}

/** 初始化 **/
onMounted(async () => {
  typeList.value = await MaintenanceApi.gettMaintenanceType({})
  belongList.value = await MaintenanceApi.getMaintenanceBelong({})
})

watch(
  deviceParams,
  () => {
    getDeviceList()
  },
  {
    immediate: true
  }
)

watch(
  maintanenceParams,
  () => {
    getMaintenanceList()
  },
  {
    immediate: true
  }
)
</script>
<style lang="scss" scoped>
.btn {
  display: flex;
  justify-content: flex-end;
}

.maintanence-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .maintanence-type {
    width: 200px;
  }
}

.maintenance-btn {
  cursor: pointer;
  color: rgb(64, 158, 255);
  margin-left: 10px;
}

.btn {
  width: 350px;
}

.add-btn {
  text-align: left;
}
</style>
