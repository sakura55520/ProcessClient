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
      <el-form-item label="保养类型" prop="maintenanceType">
        <el-select
          class="select"
          v-model="formData.maintenanceType"
          placeholder="请选择保养类型"
          filterable
          @change="handleMaintenanceTypeChange"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.MAINTENANCE_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="保养归属" prop="maintenanceAffiliation">
        <el-select
          class="select"
          v-model="formData.maintenanceAffiliation"
          placeholder="请选择保养归属"
          filterable
        >
          <el-option
            v-for="dict in maintenanceAffiliationList"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="预计完成时间" prop="time">
        <el-date-picker
          style="width: 100%"
          v-model="formData.time"
          type="datetime"
          placeholder="请输入预计完成时间"
          value-format="YYYY-MM-DD HH:mm:ss"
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
import * as PostApi from '@/api/system/post'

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
  maintenanceType: '',
  maintenanceAffiliation: '',
  time: undefined
})
const formRules = reactive({
  eqpId: [{ required: true, message: '设备不能为空', trigger: 'blur' }],
  maintenanceType: [{ required: true, message: '保养类型不能为空', trigger: 'change' }],
  maintenanceAffiliation: [{ required: true, message: '保养归属不能为空', trigger: 'change' }],
  time: [{ required: true, message: '预计完成时间不能为空', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref
const maintenanceAffiliationList = ref<any[]>([])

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
      formData.value = await PostApi.getPost(id)
      maintenanceAffiliationList.value =
        getIntDictOptions(DICT_TYPE[maintenanceTypeMap[formData.value.maintenanceType]]) || []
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
    const data = formData.value as unknown as PostApi.PostVO
    if (formType.value === 'create') {
      await PostApi.createPost(data)
      message.success(t('common.createSuccess'))
    } else {
      await PostApi.updatePost(data)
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
    maintenanceType: '',
    maintenanceAffiliation: '',
    time: undefined
  } as any
  formRef.value?.resetFields()
}

const handleMaintenanceTypeChange = (value) => {
  maintenanceAffiliationList.value = getIntDictOptions(DICT_TYPE[maintenanceTypeMap[value]]) || []
  formData.value.maintenanceAffiliation = ''
}
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}
</style>
