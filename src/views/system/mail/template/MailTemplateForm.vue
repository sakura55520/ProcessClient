<template>
  <Dialog
    v-model="dialogVisible"
    :max-height="500"
    :scroll="true"
    :title="dialogTitle"
    :width="800"
  >
    <Form
      label-width="120px"
      ref="formRef"
      v-loading="formLoading"
      :rules="rules"
      :schema="allSchemas.formSchema"
    />
    <el-form ref="formDataRef" :model="formData" :rules="formRules" label-width="120px">
      <el-form-item label="收件人类型" prop="receiverType">
        <el-select
          v-model="formData.receiverType"
          filterable
          clearable
          style="width: 100%"
          @change="handleReceiverTypeChange"
        >
          <el-option
            v-for="item in userTypeList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="formData.receiverType == 1" label="收件人" prop="receiver">
        <el-select
          v-model="formData.receiver"
          filterable
          clearable
          multiple
          style="width: 100%"
          placeholder="指定用户"
        >
          <el-option
            v-for="item in userOptions"
            :key="parseInt(item.id)"
            :label="item.nickname"
            :value="parseInt(item.id)"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="formData.receiverType == 2" label="收件人" prop="receiver">
        <el-select
          v-model="formData.receiver"
          filterable
          clearable
          multiple
          style="width: 100%"
          placeholder="指定角色"
        >
          <el-option
            v-for="item in roleOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="formData.receiverType === 3" label="收件人" prop="receiver">
        <el-select
          v-model="formData.receiver"
          filterable
          clearable
          multiple
          style="width: 100%"
          placeholder="指定用户组"
        >
          <el-option
            v-for="item in userGroupOptions"
            :key="parseInt(item.id)"
            :label="item.name"
            :value="parseInt(item.id)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="抄送人类型" prop="ccType">
        <el-select
          v-model="formData.ccType"
          filterable
          clearable
          style="width: 100%"
          @change="handleCcTypeChange"
        >
          <el-option
            v-for="item in userTypeList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="formData.ccType == 1" label="抄送人" prop="cc">
        <el-select
          v-model="formData.cc"
          filterable
          clearable
          multiple
          style="width: 100%"
          placeholder="指定用户"
        >
          <el-option
            v-for="item in userOptions"
            :key="parseInt(item.id)"
            :label="item.nickname"
            :value="parseInt(item.id)"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="formData.ccType == 2" label="抄送人" prop="cc">
        <el-select
          v-model="formData.cc"
          filterable
          clearable
          multiple
          style="width: 100%"
          placeholder="指定角色"
        >
          <el-option
            v-for="item in roleOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="formData.ccType === 3" label="收件人" prop="cc">
        <el-select
          v-model="formData.cc"
          filterable
          clearable
          multiple
          style="width: 100%"
          placeholder="指定用户组"
        >
          <el-option
            v-for="item in userGroupOptions"
            :key="parseInt(item.id)"
            :label="item.name"
            :value="parseInt(item.id)"
          />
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
import * as MailTemplateApi from '@/api/system/mail/template'
import { allSchemas, rules } from './template.data'
import * as UserApi from '@/api/system/user'
import * as RoleApi from '@/api/system/role'
import * as UserGroupApi from '@/api/bpm/userGroup'

defineOptions({ name: 'SystemMailTemplateForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formRef = ref() // 表单 Ref
const formDataRef = ref()

const userOptions = ref<UserApi.UserVO[]>([]) // 用户列表
const roleOptions = ref<RoleApi.RoleVO[]>([]) // 角色列表
const userGroupOptions = ref<UserGroupApi.UserGroupVO[]>([]) // 用户组列表

const userTypeList = ref([
  { label: '用户', value: 1 },
  { label: '角色', value: 2 },
  { label: '用户组', value: 3 }
])

const formData = ref<any>({
  receiverType: null,
  receiver: null,
  ccType: null,
  cc: null
})

const formRules = ref({
  receiverType: [{ required: true, message: '必填项', trigger: 'blur' }],
  receiver: [{ required: true, message: '必填项', trigger: 'blur' }]
})

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      const data = await MailTemplateApi.getMailTemplate(id)
      formRef.value.setValues(data)
      data.receiver =
        data.receiver
          ?.split(',')
          .filter((item) => item)
          .map((item) => Number(item)) || []
      data.cc =
        data.cc
          ?.split(',')
          .filter((item) => item)
          .map((item) => Number(item)) || []
      formData.value = {
        receiverType: data.receiverType,
        receiver: data.receiver,
        ccType: data.ccType,
        cc: data.cc
      }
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
  const valid = await Promise.all([
    formRef.value.getElFormRef().validate(),
    formDataRef.value.validate()
  ])
  console.log(await formRef.value.getElFormRef().validate())
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const data = {
      ...formRef.value.formModel,
      ...formData.value,
      receiver: formData.value.receiver?.join(','),
      cc: formData.value.cc?.join(',')
    }
    if (formType.value === 'create') {
      await MailTemplateApi.createMailTemplate(data)
      message.success(t('common.createSuccess'))
    } else {
      await MailTemplateApi.updateMailTemplate(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const handleReceiverTypeChange = () => {
  formData.value.receiver = []
}

const handleCcTypeChange = () => {
  formData.value.cc = []
}

onMounted(() => {
  // 获得用户列表
  UserApi.getSimpleUserList().then((res) => {
    userOptions.value = res
  })
  // 获得角色列表
  RoleApi.getSimpleRoleList().then((res) => {
    roleOptions.value = res
  })
  // 获得用户组列表
  UserGroupApi.getSimpleUserGroupList().then((res) => {
    userGroupOptions.value = res
  })
})
</script>
