<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1000">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item prop="eventName">
        <template #label>
          <div class="label">
            <div> 事件名称 </div>
            <el-tooltip>
              <template #content>
                <div>请在以下字典中配置选项:</div>
                <div>
                  <span>字典名称: </span
                  ><span class="dict-value">通知中心-消息事件渠道-外部调用入口</span></div
                >
                <div> <span>字典类型: </span><span class="dict-value">notification_keys</span></div>
              </template>
              <el-button type="primary" link>?</el-button>
            </el-tooltip>
          </div>
        </template>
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
        <el-input autosize v-model="formData.template" type="textarea" />
      </el-form-item>
      <el-form-item label="通知方式" prop="notifications">
        <div class="eqp-module">
          <div class="module-header">
            <div class="notification-type-title">
              <div> 通知方式 </div>
              <el-tooltip>
                <template #content>
                  <div>请在以下字典中配置选项:</div>
                  <div>
                    <span>字典名称: </span
                    ><span class="dict-value">通知中心-通知渠道管理</span></div
                  >
                  <div>
                    <span>字典类型: </span
                    ><span class="dict-value">notification_channels</span></div
                  >
                </template>
                <el-button type="primary" link>?</el-button>
              </el-tooltip> </div
            ><div class="notification-type-title">
              <div> 通知事件点 </div>
              <el-tooltip>
                <template #content>
                  <div>请在以下字典中配置选项:</div>
                  <div>
                    <span>字典名称: </span
                    ><span class="dict-value">通知中心-事件管理（通知事件点）</span></div
                  >
                  <div>
                    <span>字典类型: </span><span class="dict-value">notification_events</span></div
                  >
                </template>
                <el-button type="primary" link>?</el-button>
              </el-tooltip> </div
            ><div>通知人规则</div><div>指定通知人</div></div
          >
          <div v-for="(notificationType, index) in formData.notifications" :key="index">
            <div class="module-container">
              <el-form-item
                :prop="'notifications.' + index + '.channelKey'"
                :rules="{
                  required: true,
                  message: '通知方式不能为空',
                  trigger: 'blur'
                }"
              >
                <el-select
                  class="module-input"
                  v-model="notificationType.channelKey"
                  placeholder="请选择通知方式"
                >
                  <el-option
                    v-for="dict in getIntDictOptions(DICT_TYPE.NOTIFICATION_CHANNELS)"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item
                :prop="'notifications.' + index + '.timeEventKey'"
                :rules="{
                  required: true,
                  message: '通知事件点不能为空',
                  trigger: 'blur'
                }"
              >
                <el-select
                  class="module-input"
                  v-model="notificationType.timeEventKey"
                  placeholder="请选择通知事件点"
                >
                  <el-option
                    v-for="dict in getIntDictOptions(DICT_TYPE.NOTIFICATION_EVENTS)"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value + ''"
                  />
                </el-select>
              </el-form-item>
              <el-form-item
                :prop="'notifications.' + index + '.type'"
                :rules="{
                  required: true,
                  message: '通知人规则不能为空',
                  trigger: 'blur'
                }"
              >
                <el-select
                  class="module-input"
                  v-model="notificationType.type"
                  placeholder="请选择通知人规则"
                  clearable
                  @change="() => handleTypeChange(index)"
                >
                  <el-option
                    v-for="dict in getIntDictOptions(DICT_TYPE.BPM_TASK_ASSIGN_RULE_TYPE)"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item
                :prop="'notifications.' + index + '.options'"
                :rules="{
                  required: true,
                  message: '指定通知人不能为空',
                  trigger: 'blur'
                }"
              >
                <el-select
                  v-if="!notificationType.type"
                  class="module-input"
                  v-model="notificationType.options"
                  placeholder="请选择指定通知人"
                  clearable
                  multiple
                />
                <el-select
                  v-if="notificationType.type === 10"
                  class="module-input"
                  v-model="notificationType.options"
                  placeholder="请选择指定通知人"
                  clearable
                  multiple
                >
                  <el-option
                    v-for="item in roleOptions"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select>
                <el-tree-select
                  v-if="notificationType.type === 20 || notificationType.type === 21"
                  ref="treeRef"
                  v-model="notificationType.options"
                  :data="deptTreeOptions"
                  :props="defaultProps"
                  empty-text="加载中，请稍后"
                  multiple
                  node-key="id"
                  show-checkbox
                />
                <el-select
                  v-if="notificationType.type === 22"
                  class="module-input"
                  v-model="notificationType.options"
                  clearable
                  multiple
                >
                  <el-option
                    v-for="item in postOptions"
                    :key="parseInt(item.id)"
                    :label="item.name"
                    :value="parseInt(item.id)"
                  />
                </el-select>
                <el-select
                  v-if="
                    notificationType.type === 30 ||
                    notificationType.type === 31 ||
                    notificationType.type === 32
                  "
                  class="module-input"
                  v-model="notificationType.options"
                  clearable
                  multiple
                >
                  <el-option
                    v-for="item in userOptions"
                    :key="parseInt(item.id)"
                    :label="item.nickname"
                    :value="parseInt(item.id)"
                  />
                </el-select>
                <el-select
                  v-if="notificationType.type === 40"
                  class="module-input"
                  v-model="notificationType.options"
                  clearable
                  multiple
                >
                  <el-option
                    v-for="item in userGroupOptions"
                    :key="parseInt(item.id)"
                    :label="item.name"
                    :value="parseInt(item.id)"
                  />
                </el-select>
                <el-input
                  v-if="notificationType.type === 50"
                  class="module-input"
                  v-model="notificationType.options"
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
import { defaultProps, handleTree } from '@/utils/tree'
import * as NotificationTemplateApi from '@/api/notification/template'
import * as TaskAssignRuleApi from '@/api/bpm/taskAssignRule'
import * as RoleApi from '@/api/system/role'
import * as DeptApi from '@/api/system/dept'
import * as PostApi from '@/api/system/post'
import * as UserApi from '@/api/system/user'
import * as UserGroupApi from '@/api/bpm/userGroup'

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
  notifications: [],
  enable: true
})
const formRules = reactive({
  eventName: [{ required: true, message: '事件名称不能为空', trigger: 'blur' }],
  eventKey: [{ required: true, message: '事件KEY不能为空', trigger: 'blur' }],
  template: [{ required: true, message: '内容模板不能为空', trigger: 'blur' }],
  notifications: [{ required: true, message: '通知方式不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
const notificationKeys = ref([])
const roleOptions = ref<RoleApi.RoleVO[]>([]) // 角色列表
const deptOptions = ref<DeptApi.DeptVO[]>([]) // 部门列表
const deptTreeOptions = ref() // 部门树
const postOptions = ref<PostApi.PostVO[]>([]) // 岗位列表
const userOptions = ref<UserApi.UserVO[]>([]) // 用户列表
const userGroupOptions = ref<UserGroupApi.UserGroupVO[]>([]) // 用户组列表

const handleTypeChange = (index) => {
  formData.value.notifications[index].options = []
}

const handleEventChange = (value) => {
  const event: any = notificationKeys.value.find((item) => item.label === value)
  formData.value.eventKey = event?.value
}

const handleAddNotificationType = () => {
  formData.value.notifications.push({
    channelKey: '',
    timeEventKey: '',
    type: '',
    options: ''
  })
}

const handleDeleteNotificationType = (index) => {
  const notifications = [...formData.value.notifications]
  notifications.splice(index, 1)
  formData.value.notifications = notifications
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
      let data = await NotificationTemplateApi.getNotificationTemplateDetail({ id })
      let notifications =
        data.notifications?.map((item) => ({
          ...item,
          options: item.type !== 50 ? item.options : item.options[0]
        })) || []
      formData.value = {
        ...data,
        notifications
      }
    } finally {
      formLoading.value = false
    }
  }

  notificationKeys.value = await NotificationTemplateApi.getNotificationKeys()
  // 获得角色列表
  roleOptions.value = await RoleApi.getSimpleRoleList()
  // 获得部门列表
  deptOptions.value = await DeptApi.getSimpleDeptList()
  deptTreeOptions.value = handleTree(deptOptions.value, 'id')
  // 获得岗位列表
  postOptions.value = await PostApi.getSimplePostList()
  // 获得用户列表
  userOptions.value = await UserApi.getSimpleUserList()
  // 获得用户组列表
  userGroupOptions.value = await UserGroupApi.getSimpleUserGroupList()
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
  let notifications =
    formData.value.notifications?.map((item) => ({
      ...item,
      options: item.type !== 50 ? item.options : [item.options]
    })) || []
  formData.value.notifications = notifications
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
    notifications: [],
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
  width: 870px;
  padding: 14px;
  border: 1px dashed #ccc;
  .module-header {
    display: flex;
    gap: 20px;
    > div {
      width: 185px;
    }
  }
  .module-container {
    display: flex;
    gap: 20px;
    margin-bottom: 20px;
    .module-input {
      width: 185px;
    }
  }
}
.label {
  display: flex;
  align-items: center;
  justify-content: center;
}
.notification-type-title {
  display: flex;
  align-items: center;
}
</style>
