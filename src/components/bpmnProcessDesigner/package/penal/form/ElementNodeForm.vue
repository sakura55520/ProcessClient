<template>
  <div class="panel-tab__content">
    <!-- <el-switch v-model="approval" /> -->
    <el-table :data="formPermissionList" border style="width: 100%" size="small">
      <el-table-column prop="name" label="表单字段" />
      <el-table-column prop="hidden" width="80">
        <template #header>
          <div class="table-btn">
            <el-checkbox
              v-model="hiddenAll"
              @change="setHiddenAll"
              :indeterminate="hiddenIndeterminate"
            /><div>隐藏</div>
          </div>
        </template>
        <template #default="scope">
          <el-checkbox
            v-model="scope.row.hidden"
            @change="permissionChange('hidden', scope.$index, $event)"
          />
        </template>
      </el-table-column>
      <el-table-column prop="disabled" width="80">
        <template #header>
          <div class="table-btn">
            <el-checkbox
              v-model="disabledAll"
              @change="setDisabledAll"
              :indeterminate="disabledIndeterminate"
            /><div>禁用</div>
          </div>
        </template>
        <template #default="scope">
          <el-checkbox
            v-model="scope.row.disabled"
            @change="permissionChange('disabled', scope.$index, $event)"
          />
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script lang="ts" setup>
import { cloneDeep, isEmpty } from 'lodash-es'

defineOptions({ name: 'ElementForm' })

const props = defineProps({
  id: String,
  type: String
})

// const approval = ref(false)

const bpmnELement = ref()

const formConf: any = inject('formConf')
const formWidgetList: any = inject('formWidgetList')
const formPermissionMap: any = inject('formPermissionMap')

const formPermissionList = ref<any>([])
const hiddenAll = ref(false)
const hiddenIndeterminate = ref(false)
const disabledAll = ref(false)
const disabledIndeterminate = ref(false)

const permissionChange = (type, index, value) => {
  formPermissionList.value[index][type] = value
  formPermissionList.value = [...formPermissionList.value]
}

const setHiddenAll = (value) => {
  formPermissionList.value = formPermissionList.value?.map((item: any) => ({
    ...item,
    hidden: value
  }))
}

const setDisabledAll = (value) => {
  formPermissionList.value = formPermissionList.value?.map((item: any) => ({
    ...item,
    disabled: value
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
        if (ele.disabled) {
          item.options.required = false
          item.options.disabled = true
        }
        if (ele.hidden) item.options.hidden = true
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
    if (item.category !== 'container' && item.options) {
      result.push({
        id: item.id,
        name: item.options.label || item.options.name,
        hidden: item.options.hidden,
        disabled: item.options.disabled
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
    hiddenAll.value = val?.every((item: any) => item.hidden)
    disabledAll.value = val?.every((item: any) => item.disabled)
    hiddenIndeterminate.value = !hiddenAll.value && val?.some((item: any) => item.hidden)
    disabledIndeterminate.value = !disabledAll.value && val?.some((item: any) => item.disabled)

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
