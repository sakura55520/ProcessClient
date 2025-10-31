<template>
  <Dialog v-model="dialogVisible" title="设备状态变更权限" width="1250px">
    <div class="form-container">
      <el-table
        ref="tableRef"
        class="form-left"
        :data="statusModelList"
        border
        highlight-current-row
        @row-click="handleSelected"
      >
        <el-table-column label="" width="55">
          <template #default="{ row }">
            <el-radio :label="row.id" v-model="selectedModel" @change="handleSelected(row)"
              >&nbsp;
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column
          label="模型名称"
          align="center"
          prop="modelName"
          :show-overflow-tooltip="true"
          width="120"
        />
        <el-table-column label="关联设备" align="center" prop="eqpList" width="150">
          <template #default="scope">
            <Tags :values="scope.row.eqpList?.map((item) => item.eqpName)" :maxCount="1" />
          </template>
        </el-table-column>
      </el-table>
      <div>
        <el-checkbox v-if="selectedModel" v-model="checkAll" @change="handleCheckAllChange"
          >全选/取消全选</el-checkbox
        >
        <div class="form-right">
          <el-empty v-if="!selectedModel" description="请选择设备状态模型"></el-empty>
          <el-table v-else class="mutex-table" :data="selectedStatusModel.mutexTableList" border>
            <el-table-column width="100" fixed="left">
              <template #header>
                <div class="line-cell">
                  <div class="left">起始状态</div>
                  <div class="right">目标状态</div>
                  <div class="line"></div>
                </div>
              </template>
              <template #default="scope">
                {{ selectedStatusModel.definitionList[scope.$index].statusName }}
              </template>
            </el-table-column>
            <el-table-column
              v-for="(item, index) in selectedStatusModel.definitionList"
              :key="index"
              :label="item.statusName"
              width="100"
            >
              <template #default="scope">
                <div
                  v-if="
                    scope.$index == index ||
                    !selectedStatusModel.enabledMutexTableList[scope.$index][index]
                  "
                  class="line"
                >
                </div>
                <div
                  v-else
                  class="mutex-cell"
                  @click="handleMutexChange(scope.$index, index, !scope.row[index])"
                >
                  <el-icon v-if="scope.row[index]" class="mutex-icon"><Check /></el-icon>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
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

defineOptions({ name: 'SystemRoleDataPermissionForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const tableRef = ref()
const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const selectedModel = ref()
const formData = reactive<any>({
  roleId: null
})
const formRef = ref() // 表单 Ref
const formType = ref('')
const originalMutexList = ref<any[]>([])
const multipleSelection = ref<any>([])
const checkAll = ref(false)
const handleSelectionChange = (val) => {
  multipleSelection.value = val
}
/** 打开弹窗 */
const open = async (row: RoleApi.RoleVO) => {
  dialogVisible.value = true
  resetForm()
  formData.roleId = row.id
  await getPermission()
  getStatusModelList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  formLoading.value = true
  try {
    let list: any[] = []
    statusModelList.value.forEach((item) => {
      list.push(...getMutexList(item))
    })
    if (list.length == 0)
      list.push({
        roleId: formData.roleId
      })
    const fn =
      formType.value === 'create' ? RoleApi.createRoleEqpStatus : RoleApi.updateRoleEqpStatus
    await fn(list)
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
  statusModelList.value = []
  selectedModel.value = null
  multipleSelection.value = []
  // 重置表单
  formData.value = {
    roleId: null
  }
  formRef.value?.resetFields()
}

const handleMutexChange = (i, j, enabled) => {
  selectedStatusModel.value.mutexTableList[i][j] = enabled
}

const statusModelList = ref<any[]>([])
const getStatusModelList = async () => {
  const data = await DeviceApi.getStatusModelPage({ page: 1, rows: 1000 })
  statusModelList.value = data.list

  statusModelList.value.forEach(async (row) => {
    const data = await DeviceApi.getStatusModel({ id: row.id })
    row.definitionList = data.definitionList || []
    row.mutexList = originalMutexList.value || []
    row.mutexTableList = getUpdateTableMutexList(row)
    row.enabledMutexTableList = getEnabledTableMutexList(data)
  })
}

const getPermission = async () => {
  const mutexList = await RoleApi.getPermissionByRoleId({ roleId: formData.roleId })
  originalMutexList.value = mutexList
  if (isEmpty(mutexList)) formType.value = 'create'
  else formType.value = 'update'
}

const getCreateTableMutexList = (row) => {
  const { definitionList, mutexList } = row
  let list: Array<boolean[]> = []
  definitionList.forEach((item) => {
    let temp: boolean[] = []
    definitionList.forEach((ele) => {
      let mutex = mutexList.find(
        (v) => v.statusFromLogic === item.logic && v.statusToLogic === ele.logic
      )
      temp.push(mutex ? mutex.enabled : true)
    })
    list.push(temp)
  })
  return list
}

const getUpdateTableMutexList = (row) => {
  const { definitionList, mutexList, id } = row
  let list: Array<boolean[]> = []
  definitionList.forEach((item) => {
    let temp: boolean[] = []
    definitionList.forEach((ele) => {
      let mutex = mutexList.find(
        (v) =>
          v.roleId == formData.roleId &&
          v.statusModelId == id &&
          v.statusFromLogic === item.logic &&
          v.statusToLogic === ele.logic
      )
      temp.push(mutex ? true : false)
    })
    list.push(temp)
  })
  return list
}

const getEnabledTableMutexList = (row) => {
  const { definitionList = [], mutexList = [] } = row
  let list: Array<boolean[]> = []
  definitionList.forEach((item) => {
    let temp: boolean[] = []
    definitionList.forEach((ele) => {
      let mutex = mutexList.find(
        (v) => v.statusFromLogic === item.logic && v.statusToLogic === ele.logic
      )
      temp.push(mutex ? mutex.enabled : true)
    })
    list.push(temp)
  })
  return list
}

const getMutexList = (row) => {
  const { definitionList = [], mutexTableList = [], id } = row
  let list: any[] = []
  mutexTableList.forEach((item, i) => {
    item.forEach((enabled, j) => {
      if (enabled) {
        list.push({
          roleId: formData.roleId,
          statusModelId: id,
          statusFromLogic: definitionList[i].logic,
          statusToLogic: definitionList[j].logic,
          statusFromName: definitionList[i].statusName,
          statusToName: definitionList[j].statusName
        })
      }
    })
  })
  return list
}

const handleSelected = async (row) => {
  selectedModel.value = row.id
}

const handleSelect = (selection, row) => {
  tableRef.value.setCurrentRow(row)
  handleSelected(row)
}

const handleCheckAllChange = (val) => {
  for (let i = 0; i < selectedStatusModel.value.mutexTableList.length; i++) {
    for (let j = 0; j < selectedStatusModel.value.mutexTableList[i].length; j++) {
      selectedStatusModel.value.mutexTableList[i][j] = val
    }
  }
}

const selectedStatusModel = computed(
  () => statusModelList.value.find((item) => item.id == selectedModel.value) || {}
)
</script>
<style lang="scss" scoped>
.mutex-cell {
  cursor: pointer;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mutex-icon {
  color: green;
}
.mutex-icon-disabled {
  color: gray;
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