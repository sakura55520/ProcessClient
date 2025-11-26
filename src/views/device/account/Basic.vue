<template>
  <ContentWrap v-loading="loading">
    <div class="status">
      <span
        class="tag"
        :style="{
          backgroundColor: eqp.color,
          color: 'white',
          fontSize: '14px'
        }"
      >
        {{ eqp.reportEqpStatus }}
      </span>
      <el-button type="text" :icon="Edit" @click="openForm(eqp)" />
    </div>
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
        <div class="value">{{ getDictLabel(DICT_TYPE.SYSTEM_EQP_CATEGORY, eqp.category) }}</div>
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
        <div class="value">{{ getDictLabel(DICT_TYPE.SYSTEM_EQP_EQPSTATUS, eqp.eqpStatus) }}</div>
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
        <div class="value">{{ getDictLabel(DICT_TYPE.SYSTEM_EQP_DEPARTMENT, eqp.dept?.name) }}</div>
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
    <StatusForm ref="statusFormRef" @success="handleSuccess" />
  </ContentWrap>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getDictLabel } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as DeviceApi from '@/api/model/device'
import dayjs from 'dayjs'
import { isEmpty } from 'lodash-es'
import * as FactoryApi from '@/api/model/factory'
import { downloadByUrl } from '@/utils/filt'
import { Edit } from '@element-plus/icons-vue'
import StatusForm from './StatusForm.vue'

defineOptions({ name: 'Basic' })
const props = defineProps({
  eqpId: Number
})

const loading = ref(false) // 列表的加载中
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

/** 查询设备详情 */
const getEqpDetail = async () => {
  loading.value = true
  try {
    if (!props.eqpId) return
    const data = await DeviceApi.getDevice(props.eqpId)
    eqp.value = {
      ...data,
      manufactureDate: data.manufactureDate
        ? dayjs(data.manufactureDate).format('YYYY-MM-DD HH:mm:ss')
        : '',
      planInspectionTime: data.planInspectionTime
        ? dayjs(data.planInspectionTime).format('YYYY-MM-DD HH:mm:ss')
        : '',
      actualInspectionTime: data.actualInspectionTime
        ? dayjs(data.actualInspectionTime).format('YYYY-MM-DD HH:mm:ss')
        : ''
    }
  } finally {
    loading.value = false
  }
}

const handleDownload = (uploadFile) => {
  downloadByUrl({ fileName: uploadFile.name, url: uploadFile.url })
}

defineExpose({ getEqpDetail })

const treeMap = ref({})

const statusFormRef = ref()
const openForm = (row) => {
  statusFormRef.value.open(row)
}

const handleSuccess = () => {
  getEqpDetail()
}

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

watch(
  () => props.eqpId,
  async (val) => {
    if (!val) return
    getEqpDetail()
  },
  {
    immediate: true
  }
)
</script>
<style lang="scss" scoped>
.device {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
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

.status {
  width: 100%;
  text-align: right;
  .tag {
    color: white;
    padding: 3px 8px;
    border-radius: 8px;
    margin-right: 10px;
  }
}
</style>
