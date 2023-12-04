<template>
  <ContentWrap>
    <div class="device-header">
      <div>设备台账</div>
      <div class="tree"> <device-tree-select v-model:modelValue="eqpId" /></div>
    </div>
  </ContentWrap>
  <div class="device-container">
    <div class="left">
      <ContentWrap>
        <h3>设备基本信息</h3>
        <el-divider />
        <div class="device">
          <div class="info">
            <div class="label">设备名称</div>
            <div class="value">{{ eqp.eqpName }}</div>
          </div>
          <div class="info">
            <div class="label">设备编号</div>
            <div class="value">{{ eqp.eqpNumber }}</div>
          </div>
          <div class="info">
            <div class="label">设备规格型号</div>
            <div class="value">{{ eqp.eqpModel }}</div>
          </div>
          <div class="info">
            <div class="label">固定资产编号</div>
            <div class="value">{{ eqp.assetNumber }}</div>
          </div>
          <div class="info">
            <div class="label">设备状态</div>
            <div class="value">{{ eqp.status }}</div>
          </div>
          <div class="info">
            <div class="label">使用部门</div>
            <div class="value">{{ eqp.department }}</div>
          </div>
          <div class="info">
            <div class="label">安装地点</div>
            <div class="value">{{ eqp.installLocation }}</div>
          </div>
          <div class="info">
            <div class="label">生产厂家</div>
            <div class="value">{{ eqp.manufacturer }}</div>
          </div>
          <div class="info">
            <div class="label">负责人</div>
            <div class="value">{{ eqp.contactPerson }}</div>
          </div>
          <div class="info">
            <div class="label">联系方式</div>
            <div class="value">{{ eqp.contactInfo }}</div>
          </div>
          <div class="info">
            <div class="label">出厂日期</div>
            <div class="value">{{ eqp.manufactureDate }}</div>
          </div>
          <div class="info">
            <div class="label">使用期限</div>
            <div class="value">{{ eqp.expiryPeriod }}</div>
          </div>
          <div class="info">
            <div class="label">设备照片</div>
            <div class="value">{{ eqp.equipmentPhotos }}</div>
          </div>
          <div class="info">
            <div class="label">文档资料</div>
            <div class="value">{{ eqp.documentDatas }}</div>
          </div>
        </div>
      </ContentWrap>
    </div>
    <div class="right">
      <ContentWrap>
        <el-tabs v-model="activeName">
          <el-tab-pane label="点检记录" name="check">
            <Check :eqpId="eqpId" />
          </el-tab-pane>
          <el-tab-pane label="保养记录" name="maintanence">
            <Maintanence :eqpId="eqpId" />
          </el-tab-pane>
          <el-tab-pane label="维修记录" name="repair">
            <Repair :eqpId="eqpId" />
          </el-tab-pane>
        </el-tabs>
      </ContentWrap>
      <ContentWrap> Process </ContentWrap>
    </div>
  </div>
  <FormDetail ref="FormDetail" @openFormDetail="openFormDetail" />
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import Repair from './Repair.vue'
import Check from './Check.vue'
import Maintanence from './Maintanence.vue'
import FormDetail from './FormDetail.vue'

const activeName = ref('check')
const eqpId = ref()
const eqp = ref({
  eqpName: '',
  eqpNumber: '',
  eqpModel: '',
  assetNumber: '',
  status: '',
  department: '',
  installLocation: '',
  manufacturer: '',
  contactPerson: '',
  contactInfo: '',
  manufactureDate: '',
  expiryPeriod: '',
  equipmentPhotos: '',
  documentDatas: ''
})

const FormDetailRef = ref()
const openFormDetail = (type, id) => {
  FormDetailRef.value.open(id)
}

watch(eqpId, (val) => {
  console.log(val)
})
</script>
<style lang="scss" scoped>
.device-header {
  display: flex;
  gap: 20px;
  align-items: center;
  .tree {
    width: 200px;
  }
}
.device-container {
  width: 100%;
  display: flex;
  gap: 20px;
  .left {
    width: 400px;
    .device {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      .info {
        .value {
          background: #f0f0f0;
          height: 30px;
        }
      }
    }
  }
  .right {
    width: calc(100% - 420px);
  }
}
</style>
