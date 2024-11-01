<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="800">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
    >
      <el-form-item label="组件-备件" prop="component_keyRepair">
        <el-select-v2
          @change="handleComponentKeyRepairChange"
          style="width: 100%"
          v-model="formData.component_keyRepair"
          filterable
          :options="componentList"
          clearable
        />
      </el-form-item>
      <el-form-item label="备件名称" prop="repairId">
        <el-select-v2
          @change="handleRepairChange"
          style="width: 100%"
          v-model="formData.repairId"
          filterable
          :options="currentRepairList"
          clearable
          placeholder="请先选择组件-备件"
        />
      </el-form-item>
      <el-form-item label="备件编码" prop="repairNumber">
        <el-input disabled v-model="formData.repairNumber"></el-input>
      </el-form-item>
      <el-form-item label="剩余寿命(天)" prop="life">
        <el-input v-model="formData.life"></el-input>
      </el-form-item>
    </el-form>
    <el-button
      style="margin-left: 10px"
      :disabled="!formData.repairId"
      @click="handleCountLife"
      text
      type="primary"
      >计算剩余寿命</el-button
    >
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as MaintenanceApi from '@/api/model/maintenance'
import * as SparePartApi from '@/api/model/sparePart'
import * as DeviceApi from '@/api/model/device'

defineOptions({ name: 'EditForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const props = defineProps({
  eqpId: Number
})

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref<any>({
  id: undefined,
  component_keyRepair: undefined,
  component: undefined,
  keyRepair: undefined,
  repairId: undefined,
  repairName: undefined,
  repairNumber: undefined,
  life: undefined
})
const formRules = reactive({
  component_keyRepair: [
    { required: true, message: '组件-备件不能为空', trigger: ['blur', 'change'] }
  ],
  repairId: [{ required: true, message: '备件名称不能为空', trigger: ['blur', 'change'] }],
  repairNumber: [{ required: true, message: '备件编码不能为空', trigger: ['blur', 'change'] }],
  life: [{ required: true, message: '剩余寿命不能为空', trigger: ['blur', 'change'] }]
})
const formRef = ref() // 表单 Ref
const componentList = ref<any[]>([])
const repairList = ref<any[]>([])
const currentRepairList = ref<any[]>([])

/** 打开弹窗 */
const open = async (type: string, row) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (row) {
    let component_keyRepair = `${row.component}-${row.keyRepair}`
    formData.value = {
      ...row,
      component_keyRepair
    }
    handleComponentKeyRepairChange(component_keyRepair)
  }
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
    const eqpId = props.eqpId
    const eqp = await DeviceApi.getDevice(eqpId)
    const { eqpName } = eqp
    let data = {
      ...formData.value,
      eqpId,
      eqpName
    }
    if (formType.value === 'create') {
      data.manualFlag = true
      await DeviceApi.createRepairLife(data)
      message.success(t('common.createSuccess'))
    } else {
      await DeviceApi.updateRepairLife(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const handleComponentKeyRepairChange = (val) => {
  let component_keyRepair = componentList.value.find((item) => item.value == val)
  if (!component_keyRepair) {
    formData.value.component = undefined
    formData.value.keyRepair = undefined
  } else {
    formData.value.component = component_keyRepair.moduleName
    formData.value.keyRepair = component_keyRepair.keyRepair
  }
  let repairIds = component_keyRepair?.repairIds || []
  currentRepairList.value = repairList.value.filter((item) => repairIds.includes(item.value))
  if (!repairIds.includes(formData.value.repairId)) {
    formData.value = {
      ...formData.value,
      repairId: undefined,
      repairName: undefined,
      repairNumber: undefined
    }
  }
}

const handleRepairChange = (val) => {
  let repair = repairList.value.find((item) => item.value == val)
  formData.value.repairName = repair.label
  formData.value.repairNumber = repair.repairNumber
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    component_keyRepair: undefined,
    component: undefined,
    keyRepair: undefined,
    repairId: undefined,
    repairName: undefined,
    repairNumber: undefined,
    life: undefined
  }
  formRef.value?.resetFields()
}

const handleCountLife = async () => {
  const data = await DeviceApi.countLife({ eqpId: props.eqpId, repairId: formData.value.repairId })
  if (data) formData.value.life = data
  else message.warning('未计算出备件的剩余寿命')
}

const getComponents = async () => {
  const data = await DeviceApi.getKeySpareAndRepairId({ eqpId: props.eqpId })
  componentList.value = data.map((item) => {
    let component_keyRepair = `${item.moduleName}-${item.keyRepair}`
    return {
      ...item,
      label: component_keyRepair,
      value: component_keyRepair
    }
  })
}

const getRepairs = async () => {
  const data = await SparePartApi.getSparePartAll()
  repairList.value = data.map((item) => ({
    label: item.repairName,
    value: item.id,
    repairNumber: item.repairNumber
  }))
}

onMounted(() => {
  getComponents()
  getRepairs()
})
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}
</style>
