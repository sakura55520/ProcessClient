<template>
  <Dialog v-model="dialogVisible" title="设备状态变更权限" width="80%">
    <div class="form-container">
      <el-table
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
        <el-table-column label="关联设备" align="center" prop="eqpList" width="250">
          <template #default="scope">
            <Tags :values="scope.row.eqpList?.map((item) => item.eqpName)" :maxCount="2" />
          </template>
        </el-table-column>
      </el-table>
      <div class="form-right">
        <el-empty v-if="!selectedModel" description="请选择设备状态模型"></el-empty>
        <el-table v-else :data="selectedStatusModel.mutexTableList" border>
          <el-table-column label="起始状态\目标状态">
            <template #default="scope">
              {{ selectedStatusModel.definitionList[scope.$index].statusName }}
            </template>
          </el-table-column>
          <el-table-column
            v-for="(item, index) in selectedStatusModel.definitionList"
            :key="index"
            :label="item.statusName"
          >
            <template #default="scope">
              <div
                class="mutex-cell"
                @click="handleMutexChange(scope.$index, index, !scope.row[index])"
              >
                <el-icon v-if="!scope.row[index]" class="mutex-icon"><Close /></el-icon>
              </div>
            </template>
          </el-table-column>
        </el-table>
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

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const selectedModel = ref()
const formData = reactive({
  id: 0
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (row: RoleApi.RoleVO) => {
  dialogVisible.value = true
  resetForm()
  getStatusModelList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // formLoading.value = true
  try {
    let list = []
    statusModelList.value.forEach((item) => {
      list.push(...getMutexList(item))
    })
    const data = {
      roleId: formData.id,
      list
    }
    console.log(data, 222)
    return
    await PermissionApi.assignRoleDataScope(data)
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
  selectedModel.value = null
  // 重置表单
  formData.value = {
    id: null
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
}

const getInitTableMutexList = (row) => {
  const { definitionList, mutexList } = row
  let list: Array<boolean[]> = []
  definitionList.forEach((item) => {
    let temp: boolean[] = []
    definitionList.forEach((ele) => {
      let mutex = mutexList.find(
        (v) => v.statusFromName === item.statusName && v.statusToName === ele.statusName
      )
      temp.push(mutex ? mutex.enabled : true)
    })
    list.push(temp)
  })
  return list
}

const getMutexList = (row) => {
  const { definitionList, mutexTableList, id } = row
  let list: any[] = []
  mutexTableList.forEach((item, i) => {
    item.forEach((enabled, j) => {
      list.push({
        statusFromName: definitionList[i].statusName,
        statusToName: definitionList[j].statusName,
        enabled,
        roleId: formData.id,
        modelId: id
      })
    })
  })
  return list
}

const handleSelected = async (row) => {
  selectedModel.value = row.id
  if (isEmpty(row.mutexTableList)) {
    const data = await DeviceApi.getStatusModel({ id: row.id })
    row.mutexTableList = getInitTableMutexList(data)
    row.definitionList = data.definitionList || []
    row.mutexList = data.mutexList || []
  }
}

const selectedStatusModel = computed(
  () => statusModelList.value.find((item) => item.id == selectedModel.value) || {}
)
</script>
<style lang="scss" scoped>
.mutex-cell {
  cursor: pointer;
  height: 22px;
}

.mutex-icon {
  color: red;
}
.form-container {
  display: flex;
  gap: 10px;
  overflow: auto;
  .form-left {
    min-width: 425px;
    max-width: 425px;
  }
  .form-right {
    min-width: 800px;
    max-width: 800px;
    display: flex;
    justify-content: center;
    align-items: center;
    border: 1px solid #ebeef5;
  }
}
</style>