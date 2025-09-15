<template>
  <Dialog v-model="dialogVisible" title="设备权限分配" width="600" :scroll="true">
    <div>当前选择设备：</div>
    <div>{{ formData.devices.map((item) => item.eqpNumber).join('、') }}</div>
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      label-width="80px"
      label-position="left"
      style="margin-top: 20px"
    >
      <div v-for="(item, index) in formData.permissionList" :key="index">
        <el-form-item :label="item.modelName" :prop="'permissionList.' + index + '.roles'">
          <el-select v-model="item.roles" placeholder="请选择角色" filterable multiple>
            <el-option
              v-for="(item, index) in roleList"
              :key="index"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      </div>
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
import dayjs from 'dayjs'
import { isEmpty } from 'lodash-es'
import { downloadByUrl } from '@/utils/filt'
import { UploadProps } from 'element-plus'

defineOptions({ name: 'SystemUserForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formData = ref<any>({
  devices: [],
  permissionList: []
})

const formRef = ref() // 表单 Ref

const roleList = ref<any[]>([])

/** 打开弹窗 */
const open = async (devices) => {
  dialogVisible.value = true
  resetForm()
  // 修改时，设置数据
  formLoading.value = true
  try {
    let res = await RoleApi.getPermissionModel()
    formData.value = {
      devices,
      permissionList: res.map((item) => ({
        ...item,
        roles: []
      }))
    }
  } finally {
    formLoading.value = false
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
    let data: any[] = []
    for (const device of formData.value.devices) {
      let noData = true
      for (const permission of formData.value.permissionList) {
        for (const role of permission.roles) {
          data.push({
            roleId: role,
            equipmentId: device.id,
            permissionId: permission.id
          })
          noData = false
        }
      }
      if (noData)
        data.push({
          equipmentId: device.id
        })
    }
    await RoleApi.batchGrantEqpPermission(data)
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
    devices: [],
    permissionList: []
  }
  formRef.value?.resetFields()
}

onMounted(async () => {
  RoleApi.getSimpleRoleList().then((res) => {
    roleList.value = res
  })
})
</script>
<style lang="scss" scoped>
</style>
