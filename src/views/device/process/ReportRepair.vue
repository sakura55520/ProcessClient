<template>
  <Dialog v-model="dialogVisible" title="设备故障报修" width="800">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      label-position="top"
    >
      <el-row>
        <el-col :span="24">
          <el-form-item label="报修人" prop="repairer">
            <el-input v-model="formData.repairer" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备编号" prop="eqpCode">
            <el-input v-model="formData.eqpCode" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备名称" prop="eqpId">
            <device-tree-select
              style="width: 100%"
              v-model:modelValue="formData.eqpId"
              @handleChange="handleDeviceChange"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="加工产品尺寸" prop="diameter">
            <el-input v-model="formData.diameter" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="产品料号" prop="materialNo"
            ><el-input v-model="formData.materialNo" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="产品批号" prop="lotCode">
            <el-input v-model="formData.lotCode" disabled></el-input
          ></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="故障类别" prop="faultType">
            <dict-select
              style="width: 100%"
              v-model="formData.faultType"
              :type="DICT_TYPE.FAULT_TYPE"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="故障等级" prop="faultLevel">
            <el-input v-model="formData.faultLevel"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="故障位置" prop="faultPosition">
            <el-input v-model="formData.faultPosition"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="故障现象" prop="faultPhenomenon">
            <el-input type="textarea" v-model="formData.faultPhenomenon"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="影响产品数量" prop="affectedPieceCount">
            <el-input type="number" v-model="formData.affectedPieceCount"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="照片" prop="eqpName">
            <UploadImgs v-model="formData.imgList"> </UploadImgs>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import * as DeviceApi from '@/api/model/device'
import * as MesApi from '@/api/mes'
import { CACHE_KEY, useCache } from '@/hooks/web/useCache'
import { DICT_TYPE } from '@/utils/dict'

defineOptions({ name: 'EditForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const props = defineProps({
  eqpId: Number
})

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formData = ref<any>({
  imgList: []
})
const formRules = reactive({
  eqpCode: [{ required: true, message: '必填项', trigger: ['blur', 'change'] }],
  eqpId: [{ required: true, message: '必填项', trigger: ['blur', 'change'] }],
  faultType: [{ required: true, message: '必填项', trigger: ['blur', 'change'] }]
})
const formRef = ref() // 表单 Ref
const faultTypeList = ref<any[]>([])

const { wsCache } = useCache()
const user = wsCache.get(CACHE_KEY.USER)
const userName = user.user.nickname ? user.user.nickname : 'Admin'

/** 打开弹窗 */
const open = async () => {
  dialogVisible.value = true
  resetForm()
  formData.value.repairer = userName
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    let data = {
      ...formData.value
    }
    await ProcessInstanceApi.repairRequest(data)
    message.success(t('common.createSuccess'))
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const handleDeviceChange = async (eqpId) => {
  if (!eqpId) return
  DeviceApi.getDevice(eqpId).then((data) => {
    formData.value.eqpCode = data.eqpNumber
    formData.value.eqpName = data.eqpName
  })
  MesApi.getLastLotInfoByEqp({ eqpCode: formData.value.eqpCode }).then((data) => {
    formData.value.diameter = data?.diameter
    formData.value.materialNo = data?.materialNo
    formData.value.lotCode = data?.lotCode
    formData.value.carrierCode = data?.carrierCode
    formData.value.affectedPieceCount = data?.affectedPieceCount
    formData.value.faultPosition = data?.faultPosition
    formData.value.faultPhenomenon = data?.faultPhenomenon
  })
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    imgList: []
  }
  formRef.value?.resetFields()
}

onMounted(() => {})
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}
</style>
