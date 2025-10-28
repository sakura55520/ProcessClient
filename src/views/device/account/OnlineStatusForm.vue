<template>
  <Dialog v-model="dialogVisible" title="修改在线状态" width="300">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
    >
      <el-radio-group v-model="formData.status" class="status-list">
        <el-radio size="large" v-for="(item, index) in statusList" :key="index" :value="item.value">
          <div class="status-item">
            <div class="tag" :style="{ backgroundColor: item.color }"></div>
            <div> {{ item.value }}</div>
          </div>
        </el-radio>
      </el-radio-group>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as DeviceApi from '@/api/model/device'
import * as RoleApi from '@/api/system/role'
import { valuesIn } from 'lodash-es'

defineOptions({ name: 'OnlineStatusForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formData = ref<any>({
  id: null,
  deviceCode: null,
  status: null,
  fromStatus: null
})
const formRules = reactive({
  status: [{ required: true, message: '在线状态不能为空', trigger: ['blur', 'change'] }]
})
const formRef = ref() // 表单 Ref

const statusList = ref<any[]>([
  {
    label: 'ONLINE_LOCAL',
    value: 'ONLINE_LOCAL',
    color: '#409EFF'
  },
  {
    label: 'ONLINE_REMOTE',
    value: 'ONLINE_REMOTE',
    color: '#339934'
  },
  {
    label: 'OFFLINE',
    value: 'OFFLINE',
    color: '#c3c3c3'
  }
])

/** 打开弹窗 */
const open = async (row) => {
  dialogVisible.value = true
  resetForm()
  formData.value = {
    id: row.id,
    deviceCode: row.eqpNumber,
    status: row.onlineStatus,
    fromStatus: row.onlineStatus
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
  if (formData.value.status == formData.value.fromStatus)
    return message.warning('目标状态不能与当前状态相同')
  // 提交请求
  formLoading.value = true
  try {
    await DeviceApi.changeDeviceStatus(formData.value)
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
    id: null,
    deviceCode: null,
    status: null,
    fromStatus: null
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