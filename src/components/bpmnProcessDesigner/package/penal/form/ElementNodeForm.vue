<template>
  <div class="panel-tab__content">
    <el-form label-width="90px">
      <el-table :data="formPermissionList" border style="width: 100%" size="small">
        <el-table-column prop="name" label="表单字段" />
        <el-table-column prop="readable" width="80">
          <template #header>
            <div class="table-btn">
              <el-checkbox
                v-model="readableAll"
                @change="setReadableAll"
                :indeterminate="readableIndeterminate"
              /><div>可读</div>
            </div>
          </template>
          <template #default="scope">
            <el-checkbox
              v-model="scope.row.readable"
              @change="permissionChange('readable', scope.$index, $event)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="editable" width="80">
          <template #header>
            <div class="table-btn">
              <el-checkbox
                v-model="editableAll"
                @change="setEditableAll"
                :indeterminate="editableIndeterminate"
              /><div>编辑</div>
            </div>
          </template>
          <template #default="scope">
            <el-checkbox
              v-model="scope.row.editable"
              @change="permissionChange('editable', scope.$index, $event)"
            />
          </template>
        </el-table-column>
      </el-table>
    </el-form>
  </div>
</template>

<script lang="ts" setup>
import { cloneDeep, isEmpty } from 'lodash-es'

defineOptions({ name: 'ElementForm' })

const props = defineProps({
  id: String,
  type: String
})

const bpmnELement = ref()

const formConf: any = inject('formConf')
const formWidgetList: any = inject('formWidgetList')
const formPermissionMap: any = inject('formPermissionMap')

const formPermissionList = ref<any>([])
const readableAll = ref(false)
const readableIndeterminate = ref(false)
const editableAll = ref(false)
const editableIndeterminate = ref(false)

const permissionChange = (type, index, value) => {
  formPermissionList.value[index][type] = value
  formPermissionList.value = [...formPermissionList.value]
}

const setReadableAll = (value) => {
  formPermissionList.value = formPermissionList.value?.map((item: any) => ({
    ...item,
    readable: value
  }))
}

const setEditableAll = (value) => {
  formPermissionList.value = formPermissionList.value?.map((item: any) => ({
    ...item,
    editable: value
  }))
}

const bpmnInstances = () => (window as any)?.bpmnInstances

const resetFormList = () => {
  bpmnELement.value = bpmnInstances().bpmnElement

  const widgetList =
    formPermissionMap.value[bpmnELement.value.businessObject.id]?.widgetList || formWidgetList.value
  const list = []
  getFormPermissionList(widgetList, list)
  formPermissionList.value = list
}

const updateOptionsAuthority = (widgetList, permissionList) => {
  widgetList.forEach((item) => {
    // 目标层
    permissionList.forEach((ele) => {
      if (ele.id === item.id && item.options) {
        item.options.disabled = !ele.editable
        item.options.hidden = !ele.readable
        if (!ele.editable) item.options.required = false
      }
    })
    // tabs容器层
    if (!isEmpty(item.tabs)) {
      updateOptionsAuthority(item.tabs, permissionList)
    }
    // 表格容器层
    if (!isEmpty(item.rows)) {
      item.rows.forEach((v) => {
        updateOptionsAuthority(v.cols, permissionList)
      })
    }
    // 栅格容器层
    if (!isEmpty(item.cols)) {
      updateOptionsAuthority(item.cols, permissionList)
    }
    // 容器子组件层
    if (!isEmpty(item.widgetList)) {
      updateOptionsAuthority(item.widgetList, permissionList)
    }
  })
}

const getFormPermissionList = (list, result) => {
  list.forEach((item) => {
    if (item.options) {
      result.push({
        id: item.id,
        name: item.options.label || item.options.name,
        readable: !item.options.hidden,
        editable: !item.options.disabled
      })
    }
    // tabs容器层
    if (!isEmpty(item.tabs)) {
      getFormPermissionList(item.tabs, result)
    }
    // 表格容器层
    if (!isEmpty(item.rows)) {
      item.rows.forEach((v) => {
        getFormPermissionList(v.cols, result)
      })
    }
    // 栅格容器层
    if (!isEmpty(item.cols)) {
      getFormPermissionList(item.cols, result)
    }
    // 容器子组件层
    if (!isEmpty(item.widgetList)) {
      getFormPermissionList(item.widgetList, result)
    }
  })
}

watch(
  () => props.id,
  (val) => {
    val && val.length && resetFormList()
  },
  { immediate: true }
)

watch(
  formPermissionList,
  (val) => {
    readableAll.value = val?.every((item: any) => item.readable)
    editableAll.value = val?.every((item: any) => item.editable)
    readableIndeterminate.value = !readableAll.value && val?.some((item: any) => item.readable)
    editableIndeterminate.value = !editableAll.value && val?.some((item: any) => item.editable)

    const widgetList = cloneDeep(formWidgetList.value)
    updateOptionsAuthority(widgetList, formPermissionList.value)
    formPermissionMap.value[bpmnELement.value.businessObject.id] = {
      ...formConf.value,
      widgetList
    }
  },
  { immediate: true }
)
</script>
<style lang="scss" scoped>
.table-btn {
  display: flex;
  align-items: center;
  gap: 5px;
}
</style>
