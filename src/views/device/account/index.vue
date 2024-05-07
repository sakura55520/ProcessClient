<template>
  <ContentWrap>
    <div class="device-header">
      <div class="device">
        <div>设备台账</div>
        <div class="tree"> <device-tree-select v-model:modelValue="eqpId" /></div>
      </div>
      <el-button class="refresh" @click="handleRefresh">
        <el-icon size="18"><RefreshRight /></el-icon>
        <span>刷新</span>
      </el-button>
    </div>
  </ContentWrap>
  <div class="device-container">
    <div class="left">
      <ContentWrap>
        <div class="title">设备基本信息</div>
        <el-divider class="divider" />
        <div class="device-detail" v-if="eqpId">
          <div class="device">
            <div class="info">
              <div class="label">设备编号</div>
              <div class="value">{{ eqp.eqpNumber }}</div>
            </div>
            <div class="info">
              <div class="label">设备名称</div>
              <div class="value">{{ eqp.eqpName }}</div>
            </div>
            <div class="info">
              <div class="label">出厂编号</div>
              <div class="value">{{ eqp.factoryNumber }}</div>
            </div>
            <div class="info">
              <div class="label">工序</div>
              <div class="value">{{ getDictLabel(DICT_TYPE.SYSTEM_EQP_PROCESS, eqp.process) }}</div>
            </div>
            <div class="info">
              <div class="label">类别</div>
              <div class="value">{{
                getDictLabel(DICT_TYPE.SYSTEM_EQP_CATEGORY, eqp.category)
              }}</div>
            </div>
            <div class="info">
              <div class="label">层级</div>
              <div class="value">{{ treeMap[eqp.treeId] }}</div>
            </div>
            <div class="info">
              <div class="label">设备规格型号</div>
              <div class="value">{{ getDictLabel(DICT_TYPE.SYSTEM_EQP_MODEL, eqp.eqpModel) }}</div>
            </div>
            <div class="info">
              <div class="label">固定资产编号</div>
              <div class="value">{{ eqp.assetNumber }}</div>
            </div>
            <div class="info">
              <div class="label">设备类型</div>
              <div class="value">{{ getDictLabel(DICT_TYPE.SYSTEM_EQP_TYPE, eqp.eqpType) }}</div>
            </div>
            <div class="info">
              <div class="label">安装地点</div>
              <div class="value">{{ eqp.installLocation }}</div>
            </div>
            <div class="info">
              <div class="label">验收状态</div>
              <div class="value">{{
                getDictLabel(DICT_TYPE.SYSTEM_EQP_INSPECTIONSTATUS, eqp.inspectionStatus)
              }}</div>
            </div>
            <div class="info">
              <div class="label">设备状态</div>
              <div class="value">{{
                getDictLabel(DICT_TYPE.SYSTEM_EQP_EQPSTATUS, eqp.eqpStatus)
              }}</div>
            </div>
            <div class="info">
              <div class="label">计划验收时间</div>
              <div class="value">{{ eqp.planInspectionTime }}</div>
            </div>
            <div class="info">
              <div class="label">实际验收时间</div>
              <div class="value">{{ eqp.actualInspectionTime }}</div>
            </div>
            <div class="info">
              <div class="label">生产厂家</div>
              <div class="value">{{ eqp.manufacturer }}</div>
            </div>
            <div class="info">
              <div class="label">入厂时间</div>
              <div class="value">{{ eqp.manufactureDate }}</div>
            </div>
            <div class="info">
              <div class="label">使用期限</div>
              <div class="value">{{ eqp.expiryPeriod + ' ' + eqp.expiryPeriodUnit }}</div>
            </div>
            <div class="info">
              <div class="label">剩余寿命</div>
              <div class="value">{{ eqp.life ? `${eqp.life} 天` : '' }}</div>
            </div>
            <div class="info">
              <div class="label">使用部门</div>
              <div class="value">{{
                getDictLabel(DICT_TYPE.SYSTEM_EQP_DEPARTMENT, eqp.dept?.name)
              }}</div>
            </div>
          </div>
          <div class="device-list-info">
            <div class="info">
              <div class="label">组件</div>
              <div class="list">
                <div class="item" v-for="(item, index) in eqp.eqpModuleVos" :key="index">
                  <div>{{ item.moduleTypeName }}</div>
                  <div>{{ item.moduleName }}</div>
                </div>
              </div>
            </div>
            <div class="info">
              <div class="label">负责人</div>
              <div class="list">
                <div class="item" v-for="(item, index) in eqp.persons" :key="index">
                  <div>{{ item.name }}</div>
                  <div>{{ item.tel }}</div>
                  <div>{{ item.remark }}</div>
                </div>
              </div>
            </div>
            <div class="info">
              <div class="label">备注</div>
              <div class="value">{{ eqp.remark }}</div>
            </div>
            <div class="info">
              <div class="label">设备照片</div>
              <div class="images">
                <el-image
                  style="width: 150px; height: 150px"
                  v-for="item in eqp.equipmentPhotos"
                  :key="item.id"
                  :src="item.url"
                  fit="cover"
                />
              </div>
            </div>
            <div class="info">
              <div class="label">文档资料</div>
              <div class="list">
                <el-button
                  @click="() => handleDownload(item)"
                  type="primary"
                  link
                  v-for="item in eqp.documentDatas"
                  :key="item.id"
                >
                  {{ item.name }}
                </el-button>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="noEqp"> 请选择设备 </div>
      </ContentWrap>
    </div>
    <div class="right">
      <ContentWrap>
        <el-tabs v-model="activeName" @tab-change="tabChange">
          <el-tab-pane label="点检记录" name="check">
            <Check
              ref="check"
              :eqpId="eqpId"
              @openFormDetail="openFormDetail"
              @handleSelected="handleSelected"
            />
          </el-tab-pane>
          <el-tab-pane label="保养记录" name="maintanence">
            <Maintanence
              ref="maintanence"
              :eqpId="eqpId"
              @openFormDetail="openFormDetail"
              @handleSelected="handleSelected"
            />
          </el-tab-pane>
          <el-tab-pane label="维修记录" name="repair">
            <Repair
              ref="repair"
              :eqpId="eqpId"
              @openFormDetail="openFormDetail"
              @handleSelected="handleSelected"
            />
          </el-tab-pane>
          <el-tab-pane label="备件寿命" name="life">
            <Life ref="life" :eqpId="eqpId" />
          </el-tab-pane>
        </el-tabs>
      </ContentWrap>
      <ProcessInstanceTasks :loading="tasksLoad" :tasks="tasks" />
    </div>
  </div>
  <FormDetail ref="FormDetailRef" />
</template>

<script lang="ts" setup>
import { DICT_TYPE, getDictLabel } from '@/utils/dict'
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import Repair from './Repair.vue'
import Check from './Check.vue'
import Maintanence from './Maintanence.vue'
import Life from './Life.vue'
import FormDetail from './FormDetail.vue'
import * as DeviceApi from '@/api/model/device'
import * as TaskApi from '@/api/bpm/task'
import * as FactoryApi from '@/api/model/factory'
import dayjs from 'dayjs'
import { downloadByUrl } from '@/utils/filt'
import ProcessInstanceTasks from '@/components/ProcessInstanceTasks/ProcessInstanceTasks.vue'
import { isEmpty } from 'lodash-es'

defineOptions({ name: 'DeviceAccount' })

const message = useMessage() // 消息弹窗

const check = ref()
const maintanence = ref()
const repair = ref()
const life = ref()

const activeName = ref('check')
const eqpId = ref()
const eqp = ref({
  eqpName: '',
  eqpNumber: '',
  eqpModel: '',
  assetNumber: '',
  status: '',
  dept: '',
  installLocation: '',
  manufacturer: '',
  contactPerson: '',
  contactInfo: '',
  manufactureDate: '',
  expiryPeriod: '',
  expiryPeriodUnit: '',
  equipmentPhotos: '',
  documentDatas: '',
  factoryNumber: '',
  process: '',
  eqpType: '',
  inspectionStatus: '',
  eqpStatus: '',
  category: '',
  treeId: '',
  eqpModuleVos: [],
  persons: [],
  remark: ''
})

const FormDetailRef = ref()
const openFormDetail = (id) => {
  FormDetailRef.value.dialogVisible = true
  FormDetailRef.value.orderId = id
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
  } finally {
    tasksLoad.value = false
  }
}

const handleSelected = (row) => {
  if (!row) return
  getTaskList(row.processInstanceId)
}

const handleDownload = (uploadFile) => {
  downloadByUrl({ fileName: uploadFile.name, url: uploadFile.url })
}

const handleRefresh = () => {
  if (!eqpId.value) return
  getEqpDetail()
  check.value.getList()
  maintanence.value.getList()
  repair.value.getList()
  life.value.getList()
  message.success('刷新成功')
}

const getEqpDetail = async () => {
  if (!eqpId.value) return
  const data = await DeviceApi.getDevice(eqpId.value)
  eqp.value = {
    ...data,
    manufactureDate: data.manufactureDate
      ? dayjs(data.manufactureDate).format('YYYY-MM-DD HH:mm:ss')
      : ''
  }
}

const tabChange = () => {
  tasks.value = []
  check.value.setCurrentRow()
  maintanence.value.setCurrentRow()
  repair.value.setCurrentRow()
}

const treeMap = ref({})

const handleTree = (treeData) => {
  treeData.forEach((item) => {
    if (item.hide) return

    treeMap.value[item.id] = item.name

    if (!isEmpty(item.childrenTrees)) handleTree(item.childrenTrees)
  })
}

const getTree = async () => {
  const data = await FactoryApi.getFactory()
  handleTree(data)
}

onMounted(() => {
  getTree()
})

watch(eqpId, (val) => {
  getEqpDetail()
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
  .left {
    width: 400px;
    > div {
      height: 100%;
    }
    .title {
      font-size: 16px;
    }

    .divider {
      margin: 8px 0px;
    }
    .device {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    .device-list-info {
      display: grid;
      grid-template-columns: 1fr;
      gap: 20px;
      margin-top: 20px;
    }
    .info {
      font-size: 14px;
      .value {
        display: flex;
        align-items: center;
        background: #f0f0f0;
        min-height: 30px;
        padding: 0px 6px;
        border-radius: 5px;
      }
      .list {
        display: flex;
        flex-direction: column;
        align-items: start;
        justify-content: center;
        background: #f0f0f0;
        min-height: 30px;
        padding: 6px;
        border-radius: 5px;
        gap: 5px;
        .el-button + .el-button {
          margin-left: 0px;
        }

        .item {
          display: flex;
          align-items: center;
          gap: 20px;
          > div {
            width: 100px;
          }
        }
      }

      .images {
        display: flex;
        background: #f0f0f0;
        min-height: 30px;
        padding: 10px;
        border-radius: 5px;
        gap: 10px;
        flex-wrap: wrap;
      }
    }
    .noEqp {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 360px;
      color: #8f8f8f;
    }
  }
  .right {
    width: calc(100% - 420px);
  }
}
</style>
