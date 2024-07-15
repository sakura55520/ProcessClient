<template>
  <Dialog v-model="dialogVisible" title="批量设置申请原因" width="600">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px">
      <el-form-item label="申请原因" prop="reason">
        <el-input v-model="formData.reason" placeholder="请输入申请原因" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
defineOptions({ name: 'BatchSetReasonForm' })

const dialogVisible = ref(false) // 弹窗的是否展示
const formData = ref<any>({
  reason: undefined
})
const formRules = reactive({
  reason: [{ required: true, message: '申请原因不能为空', trigger: ['change'] }]
})
const formRef = ref() // 表单 Ref

const resetForm = () => {
  formData.value = {
    reason: undefined
  }
}

/** 打开弹窗 */
const open = async (data) => {
  dialogVisible.value = true
  resetForm()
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
  dialogVisible.value = false
  // 发送操作成功的事件
  emit('success', formData.value.reason)
}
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
