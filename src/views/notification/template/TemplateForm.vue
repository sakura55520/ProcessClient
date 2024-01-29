<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="800">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="事件名称" prop="eventName">
        <el-select
          class="select"
          v-model="formData.eventName"
          placeholder="请选择事件"
          filterable
          @change="handleEventChange"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.NOTIFICATION_KEYS)"
            :key="dict.label"
            :label="dict.label"
            :value="dict.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="事件KEY" prop="eventKey">
        <el-input v-model="formData.eventKey" placeholder="请选择事件" disabled />
      </el-form-item>
      <el-form-item label="内容模板" prop="templateContent">
        <el-input v-model="formData.templateContent" type="textarea" />
      </el-form-item>
      <el-form-item label="通知方式" prop="notificationTypeList">
        <div class="eqp-module">
          <div class="module-header"
            ><div>通知方式</div><div>通知事件点</div><div>通知人规则</div><div>指定通知人</div></div
          >
          <div v-for="(orderInboundDetail, index) in formData.notificationTypeList" :key="index">
            <div class="module-container">
              <el-form-item
                :prop="'orderInboundDetailList.' + index + '.repairNumber'"
                :rules="{
                  required: true,
                  message: '物料编码不能为空',
                  trigger: 'blur'
                }"
              >
                <el-input
                  class="module-input"
                  v-model="orderInboundDetail.repairNumber"
                  placeholder="请输入物料编码"
                  @change="(value) => getSparePart(value, index)"
                />
              </el-form-item>
              <el-form-item>
                <el-input
                  class="module-input"
                  v-model="orderInboundDetail.repairName"
                  placeholder="输入物料编码自动生成"
                  disabled
                />
              </el-form-item>
              <el-form-item>
                <el-select
                  class="module-input"
                  v-model="orderInboundDetail.repairModel"
                  placeholder="输入物料编码自动生成"
                  disabled
                >
                  <el-option
                    v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_REPAIR_MODEL)"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item
                :prop="'orderInboundDetailList.' + index + '.quantity'"
                :rules="{
                  required: true,
                  message: '数量不能为空',
                  trigger: 'blur'
                }"
              >
                <el-input-number
                  class="module-input"
                  v-model="orderInboundDetail.quantity"
                  placeholder="请输入数量"
                  :min="0"
                />
              </el-form-item>
              <el-button type="danger" link @click="handleDeleteNotificationType(index)">
                <Icon icon="ep:delete" />
              </el-button>
            </div>
          </div>
          <el-button type="primary" link @click="handleAddNotificationType">+ 新增</el-button>
        </div>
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
import * as lifeApi from '@/api/life/device'

defineOptions({ name: 'LifeForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const treeRef = ref()
const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref<any>({
  id: undefined,
  eventName: undefined,
  eventKey: undefined,
  templateContent: undefined,
  notificationTypeList: []
})
const formRules = reactive({
  eqpName: [{ required: true, message: '事件名称不能为空', trigger: 'blur' }],
  eqpKey: [{ required: true, message: '事件KEY不能为空', trigger: 'blur' }],
  templateContent: [{ required: true, message: '内容模板不能为空', trigger: 'blur' }],
  notificationTypeList: [{ required: true, message: '通知方式不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
const notificationList = ref<any[]>([])

const handleEventChange = (value) => {
  const event: any = getIntDictOptions(DICT_TYPE.NOTIFICATION_KEYS).find(
    (item) => item.label === value
  )
  formData.value.eventKey = event?.value
}

const handleAddNotificationType = () => {
  formData.value.notificationTypeList.push({
    repairNumber: '',
    repairName: '',
    repairModel: '',
    quantity: undefined
  })
}

const handleDeleteNotificationType = (index) => {
  const notificationTypeList = [...formData.value.notificationTypeList]
  notificationTypeList.splice(index, 1)
  formData.value.notificationTypeList = notificationTypeList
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
      // formData.value = await lifeApi.getSparePartLifeDetail({ id })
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
    if (formType.value === 'create') {
      await lifeApi.createDeviceLife(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await lifeApi.updateDeviceLife(formData.value)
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
    eventName: undefined,
    eventKey: undefined,
    templateContent: undefined,
    notificationTypeList: []
  }
  formRef.value?.resetFields()
}
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}
.eqp-module {
  width: 640px;
  padding: 14px;
  border: 1px dashed #ccc;
  .module-header {
    display: flex;
    gap: 20px;
    > div {
      width: 135px;
    }
  }
  .module-container {
    display: flex;
    gap: 20px;
    margin-bottom: 20px;
    .module-input {
      width: 135px;
    }
  }
}
</style>
