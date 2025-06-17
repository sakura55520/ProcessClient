<template>
  <Dialog v-model="dialogVisible" title="编辑时间" width="800px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="80px"
    >
      <el-form-item label="工单名称" prop="reason">
        <el-input v-model="formData.reason" disabled />
      </el-form-item>
      <el-form-item label="工单编号" prop="processInstanceId">
        <el-input v-model="formData.processInstanceId" disabled />
      </el-form-item>
      <el-divider />
      <h4>节点时间</h4>
      <div class="time-list">
        <div class="time-item" v-for="(item, index) in formData.list" :key="index">
          <div class="time-name">{{ item.taskName }}</div>
          <el-form-item label="" label-width="0px">
            <el-date-picker
              v-model="formData.list[index].createTime"
              value-format="x"
              type="datetime"
              clearable
              placeholder="请输入起始时间"
            />
          </el-form-item>
          <div>~</div>
          <el-form-item label="" label-width="0px">
            <el-date-picker
              v-model="formData.list[index].endTime"
              value-format="x"
              type="datetime"
              clearable
              placeholder="请输入结束时间"
            />
          </el-form-item>
        </div>
      </div>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { CommonStatusEnum } from '@/utils/constants'
import * as DeviceApi from '@/api/model/device'

defineOptions({ name: 'TimeForm' })

const props = defineProps({
  processTypeKey: String
})

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formData = ref({
  reason: '',
  processInstanceId: '',
  list: []
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (row) => {
  dialogVisible.value = true
  resetForm()
  // 修改时，设置数据
  if (row) {
    formLoading.value = true
    try {
      formData.value = { ...row }
      formData.value.list = await DeviceApi.getTaskTime({
        id: row.id,
        processTypeKey: props.processTypeKey
      })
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
    const data = { list: formData.value.list, processTypeKey: props.processTypeKey }
    await DeviceApi.updateTaskTime(data)
    message.success(t('common.updateSuccess'))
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
    reason: '',
    processInstanceId: '',
    list: []
  }
  formRef.value?.resetFields()
}
</script>
<style lang="scss" scoped>
.time-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 5px;
  padding: 12px;
  .time-item {
    display: flex;
    gap: 20px;
    .time-name {
      width: 120px;
    }
  }
}
</style>
