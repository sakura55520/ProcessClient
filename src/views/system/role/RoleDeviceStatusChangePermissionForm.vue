<template>
  <Dialog v-model="dialogVisible" title="设备状态变更权限" width="80%">
    <el-form ref="formRef" v-loading="formLoading" :model="formData">
      <el-form-item label="状态互斥设定" prop="mutexList">
        <el-table :data="mutexTableList" border>
          <el-table-column label="起始状态\目标状态">
            <template #default="scope">
              {{ formData.definitionList[scope.$index].statusName }}
            </template>
          </el-table-column>
          <el-table-column
            v-for="(item, index) in formData.definitionList"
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
import { definitionList, SystemDataScopeEnum } from '@/utils/constants'
import * as RoleApi from '@/api/system/role'
import * as DeptApi from '@/api/system/dept'
import * as PermissionApi from '@/api/system/permission'
import { cloneDeep } from 'lodash-es'

defineOptions({ name: 'SystemRoleDataPermissionForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formData = reactive({
  id: 0,
  name: '',
  code: '',
  dataScope: undefined,
  dataScopeDeptIds: [],
  definitionList: cloneDeep(definitionList),
  mutexList: []
})
const formRef = ref() // 表单 Ref
const deptOptions = ref<any[]>([]) // 部门树形结构
const deptExpand = ref(false) // 展开/折叠
const treeRef = ref() // 菜单树组件 Ref
const treeNodeAll = ref(false) // 全选/全不选
const checkStrictly = ref(true) // 是否严格模式，即父子不关联

/** 打开弹窗 */
const open = async (row: RoleApi.RoleVO) => {
  dialogVisible.value = true
  resetForm()
  initTableMutexList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  formLoading.value = true
  try {
    const data = {
      roleId: formData.id,
      dataScope: formData.dataScope,
      dataScopeDeptIds:
        formData.dataScope !== SystemDataScopeEnum.DEPT_CUSTOM
          ? []
          : treeRef.value.getCheckedKeys(false)
    }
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
  // 重置选项
  treeNodeAll.value = false
  deptExpand.value = false
  checkStrictly.value = true
  // 重置表单
  formData.value = {
    id: 0,
    name: '',
    code: '',
    dataScope: undefined,
    dataScopeDeptIds: []
  }
  treeRef.value?.setCheckedNodes([])
  formRef.value?.resetFields()
}

/** 全选/全不选 */
const handleCheckedTreeNodeAll = () => {
  treeRef.value.setCheckedNodes(treeNodeAll.value ? deptOptions.value : [])
}

/** 展开/折叠全部 */
const handleCheckedTreeExpand = () => {
  const nodes = treeRef.value?.store.nodesMap
  for (let node in nodes) {
    if (nodes[node].expanded === deptExpand.value) {
      continue
    }
    nodes[node].expanded = deptExpand.value
  }
}

const handleMutexChange = (i, j, enabled) => {
  mutexTableList.value[i][j] = enabled
}

const mutexTableList = ref<any[]>([])
const initTableMutexList = () => {
  let list: Array<boolean[]> = []
  formData.definitionList.forEach((item) => {
    let temp: boolean[] = []
    formData.definitionList.forEach((ele) => {
      let mutex = formData.mutexList.find(
        (v) => v.statusFromName === item.statusName && v.statusToName === ele.statusName
      )
      temp.push(mutex ? mutex.enabled : true)
    })
    list.push(temp)
  })
  mutexTableList.value = list
}

const getMutexList = () => {
  let list: any[] = []
  mutexTableList.value.forEach((item, i) => {
    item.forEach((enabled, j) => {
      let definitionList = formData.value.definitionList
      list.push({
        statusFromName: definitionList[i].statusName,
        statusToName: definitionList[j].statusName,
        enabled
      })
    })
  })
  return list
}
</script>
<style lang="scss" scoped>
.mutex-cell {
  cursor: pointer;
  height: 22px;
}

.mutex-icon {
  color: red;
}
</style>