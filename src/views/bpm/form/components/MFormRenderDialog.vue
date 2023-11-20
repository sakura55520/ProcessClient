<template>
  <el-dialog :title="props.dialogState+'表单'" v-model="props.dialogVisible" width="600px" :before-close="handleClose">
    <div style="minHeight:500px">
      <v-form-render :form-json="formJson" :form-data="formData" :option-data="optionData" ref="render"/>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose()">取 消</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import * as FormApi from '@/api/bpm/form'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { provide, inject } from 'vue'
import * as Api from './temApi.js'
const message = useMessage() // 消息
const { t } = useI18n() // 国际化
const { proxy } = getCurrentInstance()
const props = defineProps({
  dialogVisible: {
    type: Boolean,
    required: false,
    default: false
  },
  dialogState: {
    type: String,
    require: false,
    default: '新建'
  },
  formId: {
    type: Number,
    require: false,
  },
  getList: {
    type: Function,
    required: true
  },
  dialogClose: {
    type: Function,
    required: false
  },
})

const formJson = ref({})
const formData = ref({})
const optionData = ref({})
const render = ref(null)

function handleClose () {
  window.localStorage.removeItem('widget__list__backup')
  props.dialogClose()
}

onMounted(async () => {
  const id = props.formId
  const res = await FormApi.getForm(id)
  console.log(res,'res');
  proxy.$refs.render.setFormJson(JSON.parse(res.conf))
  proxy.$refs.render.setReadMode(true)
  console.log(proxy.$refs.designer,'proxy');
})
</script>

<style lang="scss" scoped></style>
