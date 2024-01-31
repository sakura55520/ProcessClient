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
            v-for="dict in notificationKeys"
            :key="dict.label"
            :label="dict.label"
            :value="dict.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="事件KEY" prop="eventKey">
        <el-input v-model="formData.eventKey" placeholder="请选择事件" disabled />
      </el-form-item>
      <el-form-item label="内容模板" prop="template">
        <el-input v-model="formData.template" type="textarea" />
      </el-form-item>
      <el-form-item label="通知方式" prop="notificationTypeList">
        <div class="eqp-module">
          <div class="module-header"
            ><div>通知方式</div><div>通知事件点</div><div>通知人规则</div><div>指定通知人</div></div
          >
          <div v-for="(notificationType, index) in formData.notificationTypeList" :key="index">
            <div class="module-container">
              <el-form-item
                :prop="'notificationTypeList.' + index + '.repairNumber'"
                :rules="{
                  required: true,
                  message: '通知方式不能为空',
                  trigger: 'blur'
                }"
              >
                <el-select
                  class="module-input"
                  v-model="notificationType.repairModel"
                  placeholder="请选择通知方式"
                >
                  <el-option
                    v-for="dict in notificationKeys"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-select
                  class="module-input"
                  v-model="notificationType.repairModel"
                  placeholder="请选择通知事件点"
                >
                  <el-option
                    v-for="dict in getIntDictOptions(DICT_TYPE.NOTIFICATION_CHANNELS)"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-select
                  class="module-input"
                  v-model="notificationType.repairModel"
                  placeholder="请选择通知人规则"
                  clearable
                >
                  <el-option
                    v-for="dict in getIntDictOptions(DICT_TYPE.BPM_TASK_ASSIGN_RULE_TYPE)"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item v-if="formData.type === 10" label="指定角色" prop="roleIds">
                <el-select v-model="formData.roleIds" clearable multiple style="width: 100%">
                  <el-option
                    v-for="item in roleOptions"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select>
              </el-form-item>
              <el-form-item
                v-if="formData.type === 20 || formData.type === 21"
                label="指定部门"
                prop="deptIds"
                span="24"
              >
                <el-tree-select
                  ref="treeRef"
                  v-model="formData.deptIds"
                  :data="deptTreeOptions"
                  :props="defaultProps"
                  empty-text="加载中，请稍后"
                  multiple
                  node-key="id"
                  show-checkbox
                />
              </el-form-item>
              <el-form-item v-if="formData.type === 22" label="指定岗位" prop="postIds" span="24">
                <el-select v-model="formData.postIds" clearable multiple style="width: 100%">
                  <el-option
                    v-for="item in postOptions"
                    :key="parseInt(item.id)"
                    :label="item.name"
                    :value="parseInt(item.id)"
                  />
                </el-select>
              </el-form-item>
              <el-form-item
                v-if="formData.type === 30 || formData.type === 31 || formData.type === 32"
                label="指定用户"
                prop="userIds"
                span="24"
              >
                <el-select v-model="formData.userIds" clearable multiple style="width: 100%">
                  <el-option
                    v-for="item in userOptions"
                    :key="parseInt(item.id)"
                    :label="item.nickname"
                    :value="parseInt(item.id)"
                  />
                </el-select>
              </el-form-item>
              <el-form-item v-if="formData.type === 40" label="指定用户组" prop="userGroupIds">
                <el-select v-model="formData.userGroupIds" clearable multiple style="width: 100%">
                  <el-option
                    v-for="item in userGroupOptions"
                    :key="parseInt(item.id)"
                    :label="item.name"
                    :value="parseInt(item.id)"
                  />
                </el-select>
              </el-form-item>
              <el-form-item v-if="formData.type === 50" label="指定脚本" prop="scripts">
                <el-select v-model="formData.scripts" clearable multiple style="width: 100%">
                  <el-option
                    v-for="dict in taskAssignScriptDictDatas"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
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
import * as NotificationTemplateApi from '@/api/notification/template'

defineOptions({ name: 'TemplateForm' })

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
  template: undefined,
  notificationTypeList: [],
  enable: true
})
const formRules = reactive({
  eventName: [{ required: true, message: '事件名称不能为空', trigger: 'blur' }],
  eventKey: [{ required: true, message: '事件KEY不能为空', trigger: 'blur' }],
  template: [{ required: true, message: '内容模板不能为空', trigger: 'blur' }],
  notificationTypeList: [{ required: true, message: '通知方式不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
const notificationKeys = ref([])

const handleEventChange = (value) => {
  const event: any = notificationKeys.value.find((item) => item.label === value)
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
      formData.value = await NotificationTemplateApi.getNotificationTemplateDetail({ id })
    } finally {
      formLoading.value = false
    }
  }

  notificationKeys.value = await NotificationTemplateApi.getNotificationKeys()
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
      await NotificationTemplateApi.createNotificationTemplate(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await NotificationTemplateApi.updateNotificationTemplate(formData.value)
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
    template: undefined,
    notificationTypeList: [],
    enable: true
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
