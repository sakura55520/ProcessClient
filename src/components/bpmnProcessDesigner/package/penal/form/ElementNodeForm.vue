<template>
  <div class="panel-tab__content">
    <!-- <el-switch v-model="approval" /> -->
    <el-table :data="formPermissionList" border style="width: 100%" size="small">
      <el-table-column prop="name" label="表单字段" />
      <el-table-column prop="hidden" width="70">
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
      <el-table-column prop="disabled" width="70">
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
      <el-table-column prop="required" width="70">
        <template #header>
          <div class="table-btn">
            <el-checkbox
              v-model="requiredAll"
              @change="setRequiredAll"
              :indeterminate="requiredIndeterminate"
            /><div>必填</div>
          </div>
        </template>
        <template #default="scope">
          <el-checkbox
            v-model="scope.row.required"
            @change="permissionChange('required', scope.$index, $event)"
          />
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script lang="ts" setup>
import { getFormPermissionList, updateOptionsAuthority } from '@/utils/form'
import { cloneDeep } from 'lodash-es'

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
const requiredAll = ref(false)
const requiredIndeterminate = ref(false)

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

const setRequiredAll = (value) => {
  formPermissionList.value = formPermissionList.value?.map((item: any) => ({
    ...item,
    required: value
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
    requiredAll.value = val?.every((item: any) => item.required)
    hiddenIndeterminate.value = !hiddenAll.value && val?.some((item: any) => item.hidden)
    disabledIndeterminate.value = !disabledAll.value && val?.some((item: any) => item.disabled)
    requiredIndeterminate.value = !requiredAll.value && val?.some((item: any) => item.required)

    const widgetList = cloneDeep(formWidgetList.value)
    updateOptionsAuthority(widgetList, formPermissionList.value)
    formPermissionMap.value[bpmnELement.value.businessObject.id] = {
      ...formConf.value,
      widgetList,
      start: bpmnELement.value?.type === 'bpmn:StartEvent'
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
