<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="800">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
    >
      <el-form-item label="组件" prop="component">
        <el-input v-model="formData.component"></el-input>
      </el-form-item>
      <el-form-item label="备件" prop="keyRepair">
        <el-input v-model="formData.keyRepair"></el-input>
      </el-form-item>
      <el-form-item label="备件名称" prop="repairId">
        <el-select-v2
          @change="handleRepairChange"
          style="width: 100%"
          v-model="formData.repairId"
          filterable
          :options="repairList"
          clearable
        />
      </el-form-item>
      <el-form-item label="备件编码" prop="repairNumber">
        <el-input disabled v-model="formData.repairNumber"></el-input>
      </el-form-item>
      <el-form-item label="剩余寿命(天)" prop="life">
        <el-input v-model="formData.life"></el-input>
      </el-form-item>
    </el-form>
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
  component: undefined,
  keyRepair: undefined,
  repairId: undefined,
  repairName: undefined,
  repairNumber: undefined,
  life: undefined
})
const formRules = reactive({
  component: [{ required: true, message: '组件不能为空', trigger: ['blur', 'change'] }],
  keyRepair: [{ required: true, message: '备件不能为空', trigger: ['blur', 'change'] }],
  repairId: [{ required: true, message: '备件名称不能为空', trigger: ['blur', 'change'] }],
  repairNumber: [{ required: true, message: '备件编码不能为空', trigger: ['blur', 'change'] }],
  life: [{ required: true, message: '剩余寿命不能为空', trigger: ['blur', 'change'] }]
})
const formRef = ref() // 表单 Ref
const repairList = ref()

/** 打开弹窗 */
const open = async (type: string, row) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (row) {
    formData.value = row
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
    let data = {
      ...formData.value,
      eqpId: props.eqpId
    }
    if (formType.value === 'create') {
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

const handleRepairChange = (val) => {
  let repair = repairList.value.find((item) => item.value == val)
  formData.value.repairName = repair.label
  formData.value.repairNumber = repair.repairNumber
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    component: undefined,
    keyRepair: undefined,
    repairId: undefined,
    repairName: undefined,
    repairNumber: undefined,
    life: undefined
  }
  formRef.value?.resetFields()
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
  getRepairs()
})
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}
</style>
