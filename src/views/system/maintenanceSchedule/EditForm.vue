<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="600">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
    >
      <el-form-item v-if="!formData.id" label="设备名称" prop="eqpId">
        <device-tree-select disabled ref="treeRef" v-model:modelValue="formData.eqpId" />
      </el-form-item>
      <el-form-item label="保养类型" prop="type">
        <el-select class="maintanence-type" v-model="formData.type" placeholder="保养类型">
          <el-option v-for="dict in typeList" :key="dict" :label="dict" :value="dict" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="!formData.id" label="保养归属" prop="belong">
        <el-select
          disabled
          class="select"
          v-model="formData.belong"
          placeholder="请选择保养归属"
          filterable
        >
          <el-option v-for="dict in belongList" :key="dict" :label="dict" :value="dict" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="!formData.id" label="计划时间" prop="planTime">
        <el-date-picker
          style="width: 100%"
          v-model="formData.planTime"
          type="month"
          placeholder="请输入计划时间"
        />
      </el-form-item>
      <el-form-item label="排期时间" prop="scheduleTime">
        <el-date-picker
          class="maintanence-time"
          v-model="formData.scheduleTime"
          type="date"
          placeholder="排期时间"
          :disabled-date="disabledDate"
        />
      </el-form-item>
      <el-form-item v-if="!formData.id" label="备注" prop="comment">
        <el-input v-model="formData.comment" placeholder="请输入备注" />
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
import dayjs from 'dayjs'

defineOptions({ name: 'EditForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('')
const formData = ref<any>({
  id: undefined,
  eqpId: undefined,
  type: '',
  belong: '',
  planTime: undefined,
  scheduleTime: undefined,
  comment: '',
  status: undefined
})
const formRules = reactive({
  eqpId: [{ required: true, message: '设备不能为空', trigger: ['blur', 'change'] }],
  type: [{ required: true, message: '保养类型不能为空', trigger: ['blur', 'change'] }],
  belong: [{ required: true, message: '保养归属不能为空', trigger: ['blur', 'change'] }],
  planTime: [{ required: true, message: '计划时间不能为空', trigger: ['blur', 'change'] }],
  scheduleTime: [{ required: true, message: '排期时间不能为空', trigger: ['change'] }]
})
const formRef = ref() // 表单 Ref
const typeList = ref<any[]>([])
const belongList = ref<any[]>([])

const disabledDate = (time) => {
  return time.getTime() < Date.now()
}
/** 打开弹窗 */
const open = async (type, row?) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  formData.value = {
    ...row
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
  const data = {
    ...formData.value,
    scheduleTime: formData.value.scheduleTime?.valueOf() || null
  }
  try {
    let fn =
      formType.value === 'create'
        ? MaintenanceApi.createMaintenancePlan
        : MaintenanceApi.updateMaintenancePlan
    await fn(data)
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
    planTime: undefined,
    scheduleTime: undefined,
    comment: '',
    status: undefined
  }
  formRef.value?.resetFields()
}

/** 初始化 **/
onMounted(async () => {
  typeList.value = await MaintenanceApi.gettMaintenanceType({})
  belongList.value = await MaintenanceApi.getMaintenanceBelong({})
})
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}

.list-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  .list-item {
    display: flex;
    align-items: center;
    gap: 10px;
    .list-select {
      width: 350px;
    }
  }
}

.typeList-container {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  margin-top: 10px;
  gap: 10px;
  .typeList-select {
    width: 120px;
  }
}
</style>
