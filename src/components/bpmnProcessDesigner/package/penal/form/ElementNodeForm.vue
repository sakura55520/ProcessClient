<template>
  <div class="panel-tab__content">
    <el-form label-width="90px">
      <el-form-item label="表单类型">
        <el-radio-group v-model="formType" @change="updateElement('pmsFormType', $event)">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.BPM_MODEL_FORM_TYPE)"
            :key="dict.value"
            :label="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="formType === 10" label="流程表单">
        <el-select
          v-model="formId"
          clearable
          style="width: 100%"
          @change="updateElement('pmsFormId', $event)"
        >
          <el-option v-for="form in formList" :key="form.id" :label="form.name" :value="form.id" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="formType === 20" label="提交路由">
        <el-input
          v-model="formCustomCreatePath"
          placeholder="请输入表单提交路由"
          style="width: 330px"
          @change="updateElement('pmsFormCustomCreatePath', $event)"
        />
        <el-tooltip
          class="item"
          content="自定义表单的提交路径，使用 Vue 的路由地址，例如说：bpm/oa/leave/create"
          effect="light"
          placement="top"
        >
          <i class="el-icon-question" style="padding-left: 5px"></i>
        </el-tooltip>
      </el-form-item>
      <el-form-item v-if="formType === 20" label="查看路由">
        <el-input
          v-model="formCustomViewPath"
          placeholder="请输入表单查看路由"
          style="width: 330px"
          @change="updateElement('pmsFormCustomViewPath', $event)"
        />
        <el-tooltip
          class="item"
          content="自定义表单的查看路径，使用 Vue 的路由地址，例如说：bpm/oa/leave/view"
          effect="light"
          placement="top"
        >
          <i class="el-icon-question" style="padding-left: 5px"></i>
        </el-tooltip>
      </el-form-item>
    </el-form>
  </div>
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as FormApi from '@/api/bpm/form'

defineOptions({ name: 'ElementForm' })

const props = defineProps({
  id: String,
  type: String
})

const formList = ref<any[]>([]) // 流程表单的下拉框的数据

const formType = ref(10)
const formId = ref<any>('')
const formCustomCreatePath = ref('')
const formCustomViewPath = ref('')

const bpmnELement = ref()

const bpmnInstances = () => (window as any)?.bpmnInstances

const fetchFormList = async () => {
  formList.value = await FormApi.getSimpleFormList()
}

const resetFormList = () => {
  fetchFormList()
  bpmnELement.value = bpmnInstances().bpmnElement

  const obj = bpmnELement.value.businessObject?.$attrs

  obj?.pmsFormType && (formType.value = Number(obj.pmsFormType))
  obj?.pmsFormId && (formId.value = Number(obj.pmsFormId))
  formCustomCreatePath.value = obj?.pmsFormCustomCreatePath
  formCustomViewPath.value = obj?.pmsFormCustomViewPath
}
const updateElement = (key, value) => {
  bpmnInstances().modeling.updateProperties(toRaw(bpmnELement.value), {
    [key]: value
  })
}

watch(
  () => props.id,
  (val) => {
    val &&
      val.length &&
      nextTick(() => {
        resetFormList()
      })
  },
  { immediate: true }
)
</script>
