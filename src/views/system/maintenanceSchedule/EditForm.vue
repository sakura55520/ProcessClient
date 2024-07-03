<template>
  <Dialog v-model="dialogVisible" title="编辑" width="600">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
    >
      <el-form-item label="排期时间" prop="scheduleTime">
        <el-date-picker
          class="maintanence-time"
          v-model="formData.scheduleTime"
          type="date"
          placeholder="排期时间"
        />
      </el-form-item>
      <el-form-item label="保养类型" prop="type">
        <el-select class="maintanence-type" v-model="formData.type" placeholder="保养类型">
          <el-option v-for="dict in typeList" :key="dict" :label="dict" :value="dict" />
        </el-select>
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
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formData = ref<any>({
  scheduleTime: undefined,
  type: undefined
})
const formRules = reactive({
  scheduleTime: [{ required: true, message: '排期时间不能为空', trigger: ['change'] }],
  type: [{ required: true, message: '保养类型不能为空', trigger: ['change'] }]
})
const formRef = ref() // 表单 Ref
const typeList = ref<any[]>([])

/** 打开弹窗 */
const open = async (data) => {
  dialogVisible.value = true
  formData.value = data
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
    await MaintenanceApi.updateMaintenancePlan(data)
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 初始化 **/
onMounted(async () => {
  typeList.value = await MaintenanceApi.gettMaintenanceType({})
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
