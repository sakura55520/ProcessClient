<template>
  <div class="device-container">
    <div class="left">
      <ContentWrap class="h-1/1 tree-scroll tree-container">
        <factory-tree
          v-if="isExpand"
          ref="tree"
          @handleSelected="handleScrollToNode"
          :default-expand-all="true"
        />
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
          <el-form-item label="层级" prop="treeId">
            <factory-tree-select
              v-model:modelValue="queryParams.treeId"
              @handleSelected="handleDeviceTreeSelected"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item label="设备编号" prop="eqpNumber">
            <el-input
              v-model="queryParams.eqpNumber"
              placeholder="请输入设备编号"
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
            >
              <el-option v-for="item in statusList" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button @click="handleQuery"><Icon icon="ep:search" />搜索</el-button>
            <el-button @click="resetQuery"><Icon icon="ep:refresh" />重置</el-button>
          </el-form-item>
        </el-form>
      </ContentWrap>
      <ContentWrap>
        <el-collapse v-model="activeArea" class="areas" v-loading="loading">
          <div v-for="(area, areaIndex) in areas" :key="areaIndex">
            <el-collapse-item v-if="!isEmpty(area.devices)" :id="area.paths" :name="area.paths">
              <template #title>
                <div class="paths">
                  {{ area.paths }}
                </div>
              </template>
              <div class="devices">
                <div
                  class="device"
                  v-for="(item, deviceIndex) in area.devices"
                  :key="deviceIndex"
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
                      <span
                        v-if="eqpStatus.enabled"
                        class="tag"
                        :style="{
                          backgroundColor: item.color,
                          color: 'white',
                          fontSize: '14px'
                        }"
                        >{{ item.reportEqpStatus }}</span
                      >
                    </div>
                    <div
                      @click="(e) => openProgress(e, item.eqpNumber)"
                      v-if="isIframe"
                      class="device-progress-icon"
                    >
                      <el-icon><Document /></el-icon>
                    </div>
                  </div>
                  <span v-if="eqpName.enabled">{{ item.eqpName }}</span>
                  <el-divider class="divider" />
                  <div v-for="(config, index) in dragList" :key="index">
                    <div class="device-item" v-if="config.enabled">
                      <span class="device-label">{{ config.fieldName }}</span>
                      <span class="device-value">{{ getValue(config.field, item) }} </span>
                    </div>
                  </div>
                </div>
              </div>
            </el-collapse-item>
          </div>
        </el-collapse>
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
import * as MesApi from '@/api/mes'
import dayjs from 'dayjs'
import ProcessInstanceTasks from '@/components/ProcessInstanceTasks/ProcessInstanceTasks.vue'
import { cloneDeep, isEmpty } from 'lodash-es'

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
const deviceMap = ref({})
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10000,
  eqpNumber: '',
  treeId: null,
  treeIds: '',
  status: []
})
const queryFormRef = ref() // 搜索的表单
const tree = ref()
const treeData = ref([])
const areas = ref([])
const activeArea = ref()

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
    const map = {}
    data.list.forEach((item) => {
      const treeId = item.treeId
      if (!map[treeId]) map[treeId] = []
      map[treeId].push(item)
    })
    deviceMap.value = map
    const areasTemp = []
    handleTree(treeData.value, areasTemp, '')
    areas.value = areasTemp
    activeArea.value = areas.value.map((area) => area.paths)
  } finally {
    loading.value = false
  }
}

/** 处理设备树被点击 */
const handleScrollToNode = async (row) => {
  const selectPathName = row.paths
  const node = areas.value.find(
    (area) => area.paths.indexOf(selectPathName) > -1 && !isEmpty(area.devices)
  )
  if (node) {
    const nodeName = node.paths
    document.getElementById(nodeName)?.scrollIntoView(true)
  }
}

/** 处理设备树被点击 */
const handleDeviceTreeSelected = async () => {
  const ids = await tree.value.getIdsById(queryParams.treeId)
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

const handleTree = (treeData, areas, paths) => {
  treeData.forEach((item) => {
    const currentPaths = paths + (paths ? ' > ' : '') + item.name
    areas.push({ paths: currentPaths, devices: deviceMap.value[item.id] })

    if (!isEmpty(item.childrenTrees)) {
      handleTree(item.childrenTrees, areas, currentPaths)
    }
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

onMounted(async () => {
  if (isIframe.value) activeName.value = 'check'
  getCardConfig()
  treeData.value = await FactoryApi.getFactory()
  let ids = []
  if (tree.value) ids = await tree.value.getIdsById()
  queryParams.treeIds = ids.join(',')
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

.tree-scroll {
  height: calc(100vh - 140px);
  overflow: auto;
}

.areas {
  height: calc(100vh - 300px);
  overflow: auto;
  .paths {
    font-size: 18px;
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
      justify-content: space-between;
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
