<template>
  <Dialog v-model="dialogVisible" title="设备权限" width="600px">
    <div class="form-container">
      <el-table
        ref="tableRef"
        :data="devices"
        border
        highlight-current-row
        @row-click="handleSelected"
      >
        <el-table-column
          label="设备编号"
          align="center"
          prop="eqpNumber"
          :show-overflow-tooltip="true"
          min-width="120"
        />
        <el-table-column
          label="设备名称"
          align="center"
          prop="eqpName"
          :show-overflow-tooltip="true"
          min-width="120"
        />
        <el-table-column label="查看权限" align="center" prop="eqpList" min-width="120">
          <template #default="scope">
            <el-icon
              v-if="
                scope.row.roleEqpPermissionBo?.find(
                  (item) => item.permissionCodes?.indexOf('query') > -1
                )
              "
              style="color: green"
              ><Check
            /></el-icon>
            <el-icon v-else style="color: red"><Close /></el-icon>
          </template>
        </el-table-column>
        <el-table-column label="编辑权限" align="center" prop="eqpList" min-width="120">
          <template #default="scope">
            <el-icon
              v-if="
                scope.row.roleEqpPermissionBo?.find(
                  (item) => item.permissionCodes?.indexOf('edit') > -1
                )
              "
              style="color: green"
              ><Check
            /></el-icon>
            <el-icon v-else style="color: red"><Close /></el-icon>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { defaultProps, handleTree } from '@/utils/tree'
import { definitionList, SystemDataScopeEnum } from '@/utils/constants'
import * as RoleApi from '@/api/system/role'
import * as DeptApi from '@/api/system/dept'
import * as PermissionApi from '@/api/system/permission'
import * as DeviceApi from '@/api/model/device'
import { cloneDeep, isEmpty } from 'lodash-es'

defineOptions({ name: 'RoleDevicePermissionForm' })

const { t } = useI18n() // 国际化

const dialogVisible = ref(false) // 弹窗的是否展示
const devices = ref<any[]>([])
/** 打开弹窗 */
const open = async (row: RoleApi.RoleVO) => {
  dialogVisible.value = true
  resetForm()
  devices.value = await RoleApi.getRoleEqpPermission({ id: row.id })
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 重置表单 */
const resetForm = () => {
  // 重置表单
  devices.value = []
}
</script>
<style lang="scss" scoped>
.mutex-cell {
  cursor: pointer;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-container {
  display: flex;
  gap: 10px;
  overflow: auto;
  .form-left {
    min-width: 325px;
    max-width: 325px;
  }
  .form-right {
    min-width: 800px;
    max-width: 800px;
    display: flex;
    justify-content: center;
    align-items: center;
    border: 1px solid #ebeef5;
  }
  :deep(.el-table__header-wrapper .el-checkbox) {
    display: none;
  }
}

.mutex-table {
  :deep(.el-table__cell) {
    padding: 0px !important;
  }

  :deep(.cell) {
    padding: 0px !important;
    height: 60px;
    text-align: center;
    line-height: 60px;
  }

  .line-cell {
    position: relative;
    height: 100%;
  }

  .left {
    position: absolute;
    left: 5px;
    bottom: 0;
    line-height: 22px;
  }

  .right {
    position: absolute;
    right: 5px;
    top: 0;
    line-height: 22px;
  }

  .line {
    width: 2px;
    height: 116.6px;
    transform: rotate(-58.5deg); /*这里需要自己调整，根据线的位置*/
    transform-origin: top;
    background-color: #ebeef5;
  }
}
</style>