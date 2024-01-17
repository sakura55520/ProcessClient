<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="800">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
    >
      <el-form-item label="设备" prop="eqpId">
        <device-tree-select v-model:modelValue="formData.eqpId" />
      </el-form-item>
      <el-form-item label="保养类型" prop="type">
        <el-select
          class="select"
          v-model="formData.type"
          placeholder="请选择保养类型"
          filterable
          @change="handleTypeChange"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.MAINTENANCE_PLAN_TYPES)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="保养归属" prop="belong">
        <el-select class="select" v-model="formData.belong" placeholder="请选择保养归属" filterable>
          <el-option
            v-for="dict in belongList"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="预计完成时间" prop="planCompleteTime">
        <el-date-picker
          style="width: 100%"
          v-model="formData.planCompleteTime"
          type="datetime"
          placeholder="请输入预计完成时间"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as MaintenanceApi from '@/api/model/maintenance'

defineOptions({ name: 'SystemPostForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  eqpId: undefined,
  type: '',
  belong: '',
  planCompleteTime: ''
})
const formRules = reactive({
  eqpId: [{ required: true, message: '设备不能为空', trigger: 'blur' }],
  type: [{ required: true, message: '保养类型不能为空', trigger: 'blur' }],
  belong: [{ required: true, message: '保养归属不能为空', trigger: 'blur' }],
  planCompleteTime: [{ required: true, message: '预计完成时间不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
const belongList = ref<any[]>([])

const maintenanceTypeMap = {
  年度保养: 'MAINTENANCE_YEAR',
  半年度保养: 'MAINTENANCE_HALF',
  季度保养: 'MAINTENANCE_QUARTER',
  月度保养: 'MAINTENANCE_MONTH'
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await MaintenanceApi.getMaintenancePlan({ id })
      belongList.value = getIntDictOptions(DICT_TYPE[maintenanceTypeMap[formData.value.type]]) || []
    } finally {
      formLoading.value = false
    }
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
    const data = {
      ...formData.value,
      planCompleteTime: formData.value.planCompleteTime?.valueOf()
    }
    if (formType.value === 'create') {
      await MaintenanceApi.createMaintenancePlan(data)
      message.success(t('common.createSuccess'))
    } else {
      await MaintenanceApi.updateMaintenancePlan(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    eqpId: undefined,
    type: '',
    belong: '',
    planCompleteTime: undefined
  } as any
  formRef.value?.resetFields()
}

const handleTypeChange = (value) => {
  belongList.value = getIntDictOptions(DICT_TYPE[maintenanceTypeMap[value]]) || []
  formData.value.belong = ''
}
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}
</style>
