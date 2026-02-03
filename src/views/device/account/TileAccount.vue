<template>
  <div class="device-container">
    <div class="left">
      <ContentWrap class="h-1/1 tree-container">
        <factory-tree v-if="isExpand" ref="tree" @handleSelected="handleDeviceTreeSelected" />
        <div class="expand">
          <el-icon v-if="isExpand" @click="isExpand = false"><Fold /></el-icon>
          <el-icon v-else @click="isExpand = true"><Expand /></el-icon>
        </div>
      </ContentWrap>
    </div>
    <div
      class="right"
      :style="{ width: isExpand ? 'calc(100% - 320px)' : 'calc(100% - 100px)' }"
      v-if="!eqpId"
    >
      <ContentWrap>
        <el-form
          class="-mb-15px"
          :model="queryParams"
          ref="queryFormRef"
          :inline="true"
          label-width="68px"
          @submit.native.prevent
        >
          <el-form-item label="设备编号" prop="eqpNumber">
            <el-input
              v-model="queryParams.eqpNumber"
              placeholder="请输入设备编号"
              clearable
              @keyup.enter="handleQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item label="设备名称" prop="eqpName">
            <el-input
              v-model="queryParams.eqpName"
              placeholder="请输入设备名称"
              clearable
              @keyup.enter="handleQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-select
              v-model="queryParams.status"
              placeholder="请选择状态"
              clearable
              class="!w-280px"
              multiple
              collapse-tags
              max-collapse-tags="2"
              filterable
            >
              <el-option v-for="item in statusList" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
          <el-form-item label="点检记录创建时间" prop="checkTime" label-width="130">
            <el-date-picker
              v-model="queryParams.checkTime"
              class="!w-350px"
              end-placeholder="结束日期"
              start-placeholder="开始日期"
              type="datetimerange"
              value-format="YYYY-MM-DD HH:mm:ss"
              :clearable="false"
            />
          </el-form-item>
          <el-form-item label="点检状态" prop="checkStatusFlag">
            <el-select
              v-model="queryParams.checkStatusFlag"
              placeholder="请选择状态"
              clearable
              class="!w-240px"
              filterable
            >
              <el-option
                v-for="item in checkStatusList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button @click="handleQuery"><Icon icon="ep:search" />搜索</el-button>
            <el-button @click="resetQuery"><Icon icon="ep:refresh" />重置</el-button>
          </el-form-item>
        </el-form>
      </ContentWrap>
      <ContentWrap>
        <div class="devices" v-loading="loading">
          <div
            class="device"
            v-for="(item, index) in list"
            :key="index"
            @click="handleDeviceSelect(item.id)"
          >
            <div class="device-box-header">
              <div class="device-title">
                <span
                  v-if="eqpNumber.enabled"
                  :style="{
                    color: item.color
                  }"
                  >{{ item.eqpNumber }}</span
                >
                <div
                  @click="(e) => openProgress(e, item.eqpNumber)"
                  v-if="isIframe"
                  class="device-progress-icon"
                >
                  <el-icon><Document /></el-icon>
                </div>
              </div>
              <span
                v-if="eqpStatus.enabled"
                class="tag"
                :style="{
                  backgroundColor: item.color,
                  color: 'white',
                  fontSize: '14px',
                  padding: '3px 8px',
                  borderRadius: '8px'
                }"
                @click="(e) => openForm(e, item)"
                >{{ item.reportEqpStatus }}</span
              >
            </div>
            <div class="device-box-header" style="margin-top: 5px">
              <span v-if="eqpName.enabled">{{ item.eqpName }}</span>
              <span
                v-if="item.onlineStatus"
                class="tag"
                :style="{
                  backgroundColor: onlineStatusColorMap[item.onlineStatus],
                  color: 'white',
                  fontSize: '14px',
                  padding: '3px 8px',
                  borderRadius: '8px'
                }"
                @click="(e) => openOnlineStatusForm(e, item)"
                >{{ item.onlineStatus }}
              </span>
            </div>
            <el-divider class="divider" />
            <div v-for="(config, index) in dragList" :key="index">
              <div class="device-item" v-if="config.enabled">
                <span class="device-label">{{ config.fieldName }}</span>
                <span class="device-value">{{ getValue(config.field, item) }} </span>
              </div>
            </div>
            <!-- <div class="device-item"
              ><span class="device-label">工序</span
              ><span class="device-value">{{
                getDictLabel(DICT_TYPE.SYSTEM_EQP_PROCESS, item.process)
              }}</span></div
            >
            <div class="device-item"
              ><span class="device-label">类别</span
              ><span class="device-value">{{
                getDictLabel(DICT_TYPE.SYSTEM_EQP_CATEGORY, item.category)
              }}</span></div
            >
            <div class="device-item"
              ><span class="device-label">规格型号</span
              ><span class="device-value">
                {{ getDictLabel(DICT_TYPE.SYSTEM_EQP_MODEL, item.eqpModel) }}
              </span></div
            >
            <div class="device-item"
              ><span class="device-label">使用部门</span
              ><span class="device-value">{{
                getDictLabel(DICT_TYPE.SYSTEM_EQP_DEPARTMENT, item.dept?.name)
              }}</span></div
            > -->
          </div>
        </div>
        <Pagination
          :total="total"
          :page-sizes="[15, 30, 50, 100]"
          v-model:page="queryParams.pageNo"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </ContentWrap>
    </div>
    <div
      class="right"
      :style="{ width: isExpand ? 'calc(100% - 320px)' : 'calc(100% - 100px)' }"
      v-else
    >
      <ContentWrap>
        <div class="btn">
          <el-button class="refresh" @click="handleRefresh">
            <el-icon size="18"><RefreshRight /></el-icon>
            <span>刷新</span> </el-button
          ><el-button @click="handleBack"
            ><el-icon size="18"><Back /></el-icon> <span>返回</span></el-button
          ></div
        >
        <el-tabs v-model="activeName" @tab-change="tabChange">
          <el-tab-pane v-if="!isIframe" label="基本信息" name="basic">
            <Basic ref="basic" :eqpId="eqpId" />
          </el-tab-pane>
          <el-tab-pane label="点检记录" name="check">
            <Check
              ref="check"
              :eqpId="eqpId"
              @openFormDetail="openFormDetail"
              @handleSelected="handleRecordSelected"
            />
          </el-tab-pane>
          <el-tab-pane label="保养记录" name="maintanence">
            <Maintanence
              ref="maintanence"
              :eqpId="eqpId"
              @openFormDetail="openFormDetail"
              @handleSelected="handleRecordSelected"
            />
          </el-tab-pane>
          <el-tab-pane label="维修记录" name="repair">
            <Repair
              ref="repair"
              :eqpId="eqpId"
              @openFormDetail="openFormDetail"
              @handleSelected="handleRecordSelected"
            />
          </el-tab-pane>
          <el-tab-pane label="关键备件" name="life">
            <Life ref="life" :eqpId="eqpId" />
          </el-tab-pane>
        </el-tabs>
      </ContentWrap>
      <ProcessInstanceTasks
        v-if="records.includes(activeName)"
        :loading="tasksLoad"
        :tasks="tasks"
      />
    </div>
  </div>
  <FormDetail ref="FormDetailRef" />
  <Progress ref="ProgressRef" />
  <StatusForm ref="statusFormRef" @success="getList" />
  <OnlineStatusForm ref="onlineStatusFormRef" @success="getList" />
</template>

<script lang="ts" setup>
import { DICT_TYPE, getDictLabel, getDictObj } from '@/utils/dict'
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import Basic from './Basic.vue'
import Repair from './Repair.vue'
import Check from './Check.vue'
import Maintanence from './Maintanence.vue'
import Life from './Life.vue'
import FormDetail from './FormDetail.vue'
import Progress from './Progress.vue'
import * as DeviceApi from '@/api/model/device'
import * as TaskApi from '@/api/bpm/task'
import * as FactoryApi from '@/api/model/factory'
import dayjs from 'dayjs'
import ProcessInstanceTasks from '@/components/ProcessInstanceTasks/ProcessInstanceTasks.vue'
import { isEmpty } from 'lodash-es'
import StatusForm from './StatusForm.vue'
import OnlineStatusForm from './OnlineStatusForm.vue'

defineOptions({ name: 'DeviceAccount' })

const message = useMessage() // 消息弹窗

const records = ref(['check', 'maintanence', 'repair'])

const isExpand = ref(true)
const basic = ref()
const check = ref()
const maintanence = ref()
const repair = ref()
const life = ref()

const activeName = ref('basic')
const eqpId = ref()

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 15,
  eqpNumber: '',
  treeIds: '',
  status: [],
  checkTime: [],
  checkStatusFlag: null
})
const queryFormRef = ref() // 搜索的表单
const tree = ref()
const onlineStatusColorMap = ref({
  ONLINE_LOCAL: '#409EFF',
  ONLINE_REMOTE: '#339934',
  OFFLINE: '#c3c3c3'
})
const checkStatusList = ref([
  { label: '未点检', value: 0 },
  { label: '点检中', value: 1 },
  { label: '已点检', value: 2 }
])

const FormDetailRef = ref()
const openFormDetail = (id) => {
  FormDetailRef.value.dialogVisible = true
  FormDetailRef.value.orderId = id
}

const ProgressRef = ref()
const openProgress = (e, eqpCode) => {
  e.stopPropagation()
  ProgressRef.value.dialogVisible = true
  ProgressRef.value.eqpCode = eqpCode
}

const tasksLoad = ref(false) // 任务的加载中
const tasks = ref<any[]>([]) // 任务列表

/** 加载任务列表 */
const getTaskList = async (id) => {
  try {
    // 获得未取消的任务
    tasksLoad.value = true
    const data = await TaskApi.getTaskListByProcessInstanceId(id)
    tasks.value = []

    data.forEach((task) => {
      if (task.result !== 4) {
        tasks.value.push(task)
      }
    })

    tasks.value.sort((a, b) => {
      if (a.endTime && b.endTime) {
        return a.endTime - b.endTime
      } else if (a.endTime) {
        return -1
      } else if (b.endTime) {
        return 1
      } else {
        return a.createTime - b.createTime
      }
    })

    let tasksMap = {}
    tasks.value.forEach((item) => {
      if (!tasksMap[item.definitionKey]) tasksMap[item.definitionKey] = { ...item, users: [] }
      tasksMap[item.definitionKey]?.users.push(item.assigneeUser?.nickname)
    })
    tasks.value = Object.values(tasksMap)
  } finally {
    tasksLoad.value = false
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
  getCheckTime()
  handleQuery()
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    let params = {
      ...queryParams,
      status: queryParams.status.join(',')
    }
    const data = await DeviceApi.getDevicePage(params)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 处理设备树被点击 */
const handleDeviceTreeSelected = async (row) => {
  const ids = await tree.value.getIdsById(row)
  queryParams.treeIds = ids.join(',')
  queryParams.pageNo = 1
  await getList()
}

const handleRecordSelected = (row) => {
  if (!row) return
  getTaskList(row.processInstanceId)
}

const handleRefresh = () => {
  if (!eqpId.value) return
  basic.value.getEqpDetail()
  check.value.getList()
  maintanence.value.getList()
  repair.value.getList()
  life.value.getList()
  message.success('刷新成功')
}

const handleBack = () => {
  eqpId.value = null
  getList()
}

const tabChange = () => {
  tasks.value = []
  check.value.setCurrentRow()
  maintanence.value.setCurrentRow()
  repair.value.setCurrentRow()
}

const handleDeviceSelect = (id) => {
  eqpId.value = id
}

const statusList = ref([])
const getStatusList = () => {
  DeviceApi.getStatusList({}).then((res) => {
    statusList.value = res
  })
}

const deviceCardList = ref([])
const getCardConfig = async () => {
  const list = await DeviceApi.getCardConfig({})
  deviceCardList.value = list.sort((a, b) => a.sort - b.sort)
}

const noDragList = ['eqpNumber', 'eqpName', 'eqpStatus']

const dragList = computed(() => {
  return deviceCardList.value.filter((item) => !noDragList.includes(item.field))
})

const eqpName = computed(() => {
  return deviceCardList.value.find((item) => item.field === 'eqpName') || {}
})

const eqpNumber = computed(() => {
  return deviceCardList.value.find((item) => item.field === 'eqpNumber') || {}
})

const eqpStatus = computed(() => {
  return deviceCardList.value.find((item) => item.field === 'eqpStatus') || {}
})

const isIframe = computed(() => {
  return sessionStorage.getItem('isIframe') && window != window.parent
})

const getValue = (field, eqp) => {
  switch (field) {
    case 'factoryNumber':
      return eqp.factoryNumber
    case 'process':
      return getDictLabel(DICT_TYPE.SYSTEM_EQP_PROCESS, eqp.process)
    case 'category':
      return getDictLabel(DICT_TYPE.SYSTEM_EQP_CATEGORY, eqp.category)
    case 'eqpModel':
      return getDictLabel(DICT_TYPE.SYSTEM_EQP_MODEL, eqp.eqpModel)
    case 'assetNumber':
      return eqp.assetNumber
    case 'eqpType':
      return getDictLabel(DICT_TYPE.SYSTEM_EQP_TYPE, eqp.eqpType)
    case 'installLocation':
      return eqp.installLocation
    case 'inspectionStatus':
      return getDictLabel(DICT_TYPE.SYSTEM_EQP_INSPECTIONSTATUS, eqp.inspectionStatus)
    case 'eqpStatus':
      return getDictLabel(DICT_TYPE.SYSTEM_EQP_EQPSTATUS, eqp.eqpStatus)
    case 'planInspectionTime':
      return eqp.planInspectionTime
        ? dayjs(eqp.planInspectionTime).format('YYYY-MM-DD HH:mm:ss')
        : ''
    case 'actualInspectionTime':
      return eqp.actualInspectionTime
        ? dayjs(eqp.actualInspectionTime).format('YYYY-MM-DD HH:mm:ss')
        : ''
    case 'manufacturer':
      return eqp.manufacturer
    case 'manufactureDate':
      return eqp.manufactureDate ? dayjs(eqp.manufactureDate).format('YYYY-MM-DD HH:mm:ss') : ''
    case 'expiryPeriod':
      return eqp.expiryPeriod
    case 'expiryPeriodUnit':
      return eqp.expiryPeriodUnit
    case 'dept':
      return getDictLabel(DICT_TYPE.SYSTEM_EQP_DEPARTMENT, eqp.dept?.name)
    case 'remark':
      return eqp.remark
  }
}

const statusFormRef = ref()
const openForm = (e, row) => {
  if (!isIframe.value) return
  e.stopPropagation()
  statusFormRef.value.open(row)
}

const onlineStatusFormRef = ref()
const openOnlineStatusForm = (e, row) => {
  e.stopPropagation()
  if (row.onlineStatus == 'OFFLINE') return message.warning('设备已为下线状态')
  ElMessageBox.confirm('请确认是否将设备下线？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    DeviceApi.updateDeviceOfflineStatus({ id: row.id }).then((res) => {
      message.success('更新成功')
      getList()
    })
  })
}

const getCheckTime = () => {
  let nowTime = dayjs()
  let customTime = dayjs().set('h', 8).set('m', 30).startOf('m')
  if (nowTime > customTime) {
    queryParams.checkTime[0] = dayjs()
      .set('h', 8)
      .set('m', 30)
      .startOf('m')
      .format('YYYY-MM-DD HH:mm:ss')
    queryParams.checkTime[1] = dayjs()
      .add(1, 'd')
      .set('h', 8)
      .set('m', 30)
      .startOf('m')
      .format('YYYY-MM-DD HH:mm:ss')
  } else {
    queryParams.checkTime[0] = dayjs()
      .subtract(1, 'd')
      .set('h', 8)
      .set('m', 30)
      .startOf('m')
      .format('YYYY-MM-DD HH:mm:ss')
    queryParams.checkTime[1] = dayjs()
      .set('h', 8)
      .set('m', 30)
      .startOf('m')
      .format('YYYY-MM-DD HH:mm:ss')
  }
}

onMounted(async () => {
  if (isIframe.value) activeName.value = 'check'
  getCardConfig()
  let ids = []
  if (tree.value) ids = await tree.value.getIdsById()
  queryParams.treeIds = ids.join(',')
  getCheckTime()
  await getList()
  getStatusList()
})
</script>
<style lang="scss" scoped>
.device-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .device {
    display: flex;
    align-items: center;
    gap: 20px;
    .tree {
      width: 200px;
    }
  }
}
.device-container {
  width: 100%;
  display: flex;
  gap: 20px;
  .right {
    position: relative;
  }
}

.devices {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  overflow: auto;
  padding: 5px;
  .device {
    min-width: 200px;
    cursor: pointer;
    border: 1px solid rgba(0, 0, 0, 0.15);
    padding: 10px;
    border-radius: 10px;
    box-shadow: 0 0 5px 1px #d6d6d6;
    .device-box-header {
      display: flex;
      justify-content: space-between;

      .device-progress-icon {
        display: flex;
        align-items: center;
        cursor: pointer;
        color: #409eff;
      }

      .device-progress-icon:hover {
        opacity: 0.7;
      }
    }
    .device-title {
      font-size: 20px;
      display: flex;
      align-items: center;
      gap: 4px;
      .tag {
        color: white;
        padding: 3px 8px;
        border-radius: 8px;
      }
    }
    .device-item {
      margin-top: 10px;
      display: flex;
      align-items: center;
      .device-label {
        flex: 1;
      }
      .device-value {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
}

.divider {
  margin: 8px 0px;
}

.btn {
  position: absolute;
  right: 20px;
  top: 30px;
  z-index: 999;
}

.tree-container {
  position: relative;
  padding-top: 10px;
  .expand {
    position: absolute;
    top: 10px;
    right: 10px;
    cursor: pointer;
  }
}
</style>
