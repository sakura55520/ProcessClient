<template>
  <Dialog v-model="dialogVisible" title="修改状态" width="300">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
    >
      <el-radio-group v-if="existPermission" v-model="formData.status" class="status-list">
        <el-radio
          size="large"
          v-for="(item, index) in statusList"
          :key="index"
          :value="item.statusName"
        >
          <div class="status-item">
            <div class="tag" :style="{ backgroundColor: item.color }"></div>
            <div> {{ item.statusName }}</div>
          </div>
        </el-radio>
      </el-radio-group>
      <div style="text-align: center" v-else> 暂无权限 </div>
      <Dialog title="备注" v-model="remarkModelVisible" width="600px" max-height="600px">
        <template v-if="targetLogic == 'System_Down'">
          <el-form-item label="加工尺寸" prop="diameter">
            <el-input v-model="formData.diameter" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label="加工料号" prop="materialNo">
            <el-input v-model="formData.materialNo" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label="批次编码" prop="lotCode">
            <el-input v-model="formData.lotCode" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label="盒号" prop="carrierCode">
            <el-input v-model="formData.carrierCode" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label="影响片数" prop="affectedPieceCount">
            <el-input v-model="formData.affectedPieceCount" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label="故障位置" prop="faultPosition">
            <el-input v-model="formData.faultPosition" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label="故障现象" prop="faultPhenomenon">
            <el-input v-model="formData.faultPhenomenon" placeholder="请输入" clearable />
          </el-form-item>
        </template>
        <template v-else>
          <el-form-item label="人工备注" prop="remark">
            <el-input type="textarea" v-model="formData.remark" placeholder="请输入" clearable />
          </el-form-item>
        </template>
        <template #footer>
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="remarkModelVisible = false">取 消</el-button>
        </template>
      </Dialog>
    </el-form>
    <template #footer>
      <el-button
        v-if="existPermission"
        :disabled="formLoading"
        type="primary"
        @click="isIframe ? confirmForm() : submitForm()"
        >确 定</el-button
      >
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as DeviceApi from '@/api/model/device'
import * as RoleApi from '@/api/system/role'
import * as MesApi from '@/api/mes'

defineOptions({ name: 'StatusForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formData = ref<any>({
  eqpCode: undefined,
  eqpId: undefined,
  status: undefined,
  fromStatus: undefined,
  statusModelId: undefined
})
const formRules = reactive({
  status: [{ required: true, message: '设备状态不能为空', trigger: ['blur', 'change'] }],
  diameter: [{ required: true, message: '必填项', trigger: ['blur', 'change'] }],
  materialNo: [{ required: true, message: '必填项', trigger: ['blur', 'change'] }],
  lotCode: [{ required: true, message: '必填项', trigger: ['blur', 'change'] }],
  carrierCode: [{ required: true, message: '必填项', trigger: ['blur', 'change'] }],
  affectedPieceCount: [{ required: true, message: '必填项', trigger: ['blur', 'change'] }],
  faultPosition: [{ required: true, message: '必填项', trigger: ['blur', 'change'] }],
  faultPhenomenon: [{ required: true, message: '必填项', trigger: ['blur', 'change'] }],
  remark: [{ required: true, message: '必填项', trigger: ['blur', 'change'] }]
})
const formRef = ref() // 表单 Ref

const statusList = ref<any[]>([])

const existPermission = ref(false)

const remarkModelVisible = ref(false)

const targetLogic = computed(() => {
  return statusList.value.find((item) => item.statusName == formData.value.status)?.logic
})

const isIframe = computed(() => {
  return sessionStorage.getItem('isIframe') && window != window.parent
})

/** 打开弹窗 */
const open = async (row) => {
  dialogVisible.value = true
  resetForm()
  statusList.value = await DeviceApi.getDefinition({ eqpId: row.id })
  formData.value = {
    eqpCode: row.eqpNumber,
    eqpId: row.id,
    status: row.reportEqpStatus,
    fromStatus: row.reportEqpStatus,
    statusModelId: statusList.value?.[0]?.statusModelId
  }
  existPermission.value = (row.hasRoleEqpPermissionBo || []).some(
    (item) => item.permissionCodes.indexOf('edit') > -1
  )
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  const statusFromLogic = statusList.value.find(
    (item) => item.statusName == formData.value.fromStatus
  )?.logic
  const statusFromName = statusList.value.find(
    (item) => item.statusName == formData.value.fromStatus
  )?.statusName
  const statusToLogic = statusList.value.find(
    (item) => item.statusName == formData.value.status
  )?.logic
  const statusToName = statusList.value.find(
    (item) => item.statusName == formData.value.status
  )?.statusName
  if (statusFromLogic == statusToLogic) return message.warning('目标状态不能与当前状态相同')
  await RoleApi.getPermissionByUserId({
    eqpId: formData.value.eqpId,
    statusModelId: formData.value.statusModelId,
    statusFromLogic,
    statusFromName,
    statusToLogic,
    statusToName
  })
  // 提交请求
  formLoading.value = true
  try {
    formData.value.logic = statusList.value.find(
      (item) => item.statusName == formData.value.status
    )?.logic
    if (isIframe.value && targetLogic.value == 'System_Down')
      formData.value.remark = JSON.stringify({
        diameter: formData.value.diameter,
        materialNo: formData.value.materialNo,
        lotCode: formData.value.lotCode,
        carrierCode: formData.value.carrierCode,
        affectedPieceCount: formData.value.affectedPieceCount,
        faultPosition: formData.value.faultPosition,
        faultPhenomenon: formData.value.faultPhenomenon
      })
    await DeviceApi.updateStatus(formData.value)
    message.success(t('common.updateSuccess'))

    dialogVisible.value = false
    remarkModelVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const confirmForm = async () => {
  const data = await MesApi.getLastLotInfoByEqp({ equipmentCode: formData.value.eqpCode })
  formData.value.diameter = data?.diameter
  formData.value.materialNo = data?.materialNo
  formData.value.lotCode = data?.lotCode
  formData.value.carrierCode = data?.carrierCode
  formData.value.affectedPieceCount = data?.affectedPieceCount
  formData.value.faultPosition = data?.faultPosition
  formData.value.faultPhenomenon = data?.faultPhenomenon
  formData.value.remark = null

  remarkModelVisible.value = true
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    eqpCode: undefined,
    eqpId: undefined,
    status: undefined,
    fromStatus: undefined,
    statusModelId: undefined
  }
  formRef.value?.resetFields()
}
</script>
<style lang="scss" scoped>
.status-list {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding-left: 30px;
  .status-item {
    display: flex;
    align-items: center;
    gap: 10px;
    .tag {
      width: 30px;
      height: 20px;
      border-radius: 5px;
    }
  }
}
</style>