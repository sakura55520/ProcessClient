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
      <el-table :data="formData.roleList" max-height="300" fit border>
        <el-table-column label="角色名称" prop="name" min-width="120" />
        <el-table-column
          v-for="(item, index) in permissionList"
          :key="index"
          :label="item.modelName"
          :prop="item.modelCode"
          min-width="80"
        >
          <template #header>
            <div style="display: flex; align-items: center">
              <el-checkbox
                v-model="permissionList[index].all"
                @change="(val) => setAll(val, item.modelCode)"
                :indeterminate="permissionList[index].indeterminate"
              />
              <span style="margin-left: 10px">{{ item.modelName }}</span>
            </div>
          </template>
          <template #default="scope">
            <el-checkbox
              v-model="scope.row[item.modelCode]"
              @change="handleCheckChange"
              :disabled="scope.row[`${item.modelCode}_disabled`]"
            />
          </template>
        </el-table-column>
      </el-table>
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
  roleList: []
})

const formRef = ref() // 表单 Ref
const permissionList = ref<any[]>([])

/** 打开弹窗 */
const open = async (devices) => {
  dialogVisible.value = true
  resetForm()
  // 修改时，设置数据
  formLoading.value = true
  try {
    permissionList.value = await RoleApi.getPermissionModel()
    let roleList = await RoleApi.getSimpleRoleList()
    if (devices.length == 1) {
      let roleEqpPermissionBo = devices[0].roleEqpPermissionBo || []
      roleList.forEach((item) => {
        let perm = roleEqpPermissionBo.find((ele) => ele.roleId == item.id)
        if (perm)
          permissionList.value.forEach((val) => {
            if (perm.permissionCodes.indexOf(val.modelCode) > -1) item[val.modelCode] = true
          })
      })
    }
    if (devices.length > 1) {
      let roleEqpPermissionBoList = devices.map((item) => item.roleEqpPermissionBo || [])
      roleList.forEach((item) => {
        permissionList.value.forEach((val) => {
          if (
            roleEqpPermissionBoList.some((roleEqpPermissionBo) => {
              let perm = roleEqpPermissionBo.find((ele) => ele.roleId == item.id)
              if (perm?.permissionCodes?.indexOf(val.modelCode) > -1) return true
              return false
            })
          )
            item[val.modelCode] = true
          if (
            item[val.modelCode] &&
            !roleEqpPermissionBoList.every((roleEqpPermissionBo) => {
              let perm = roleEqpPermissionBo.find((ele) => ele.roleId == item.id)
              if (perm?.permissionCodes?.indexOf(val.modelCode) > -1) return true
              return false
            })
          )
            item[`${val.modelCode}_disabled`] = true
        })
      })
    }
    formData.value = {
      devices,
      roleList
    }
    handleCheckChange()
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
      for (const role of formData.value.roleList) {
        for (const permission of permissionList.value) {
          if (role[permission.modelCode] && !role[`${permission.modelCode}_disabled`]) {
            data.push({
              roleId: role.id,
              equipmentId: device.id,
              permissionId: permission.id
            })
            noData = false
          }
          if (
            role[`${permission.modelCode}_disabled`] &&
            device.roleEqpPermissionBo?.some(
              (ele) =>
                ele.roleId == role.id && ele.permissionCodes.indexOf(permission.modelCode) > -1
            )
          ) {
            data.push({
              roleId: role.id,
              equipmentId: device.id,
              permissionId: permission.id
            })
            noData = false
          }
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
    roleList: []
  }
  formRef.value?.resetFields()
}

const setAll = (val, code) => {
  formData.value.roleList.forEach((item: any) => {
    if (item[`${code}_disabled`]) return
    item[code] = val
  })
  handleCheckChange()
}

const handleCheckChange = () => {
  let list = JSON.parse(JSON.stringify(permissionList.value))
  list.forEach((item) => {
    let roleList = formData.value.roleList
    item.all = roleList.every((role) => role[item.modelCode])
    item.indeterminate = !item.all && roleList.some((role) => role[item.modelCode])
  })
  permissionList.value = list
}
</script>
<style lang="scss" scoped>
</style>
