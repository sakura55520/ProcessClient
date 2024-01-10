<template>
  <Dialog
    :title="props.dialogState + '表单'"
    v-model="props.dialogVisible"
    width="80%"
    :before-close="handleClose"
  >
    <div style="minheight: 500px">
      <m-form-render
        v-loading="isLoading"
        :element-loading-text="loadingText"
        :form-json="formJson"
        :form-data="formData"
        :option-data="optionData"
        :global-dsv="{}"
        ref="render"
      />
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose()">取 消</el-button>
      </span>
    </template>
  </Dialog>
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
    require: false
  },
  getList: {
    type: Function,
    required: true
  },
  dialogClose: {
    type: Function,
    required: false
  }
})

const isLoading = ref(false)
const loadingText = ref('')
const setLoading = (state, text) => {
  //设置加载动画
  isLoading.value = state
  loadingText.value = text || 'Loading...'
}
const formJson = ref({ widgetList: [], formConfig: { jsonVersion: 3 } })
const formData = ref({})
const optionData = ref({})
const render = ref(null)

function handleClose() {
  window.localStorage.removeItem('widget__list__backup')
  props.dialogClose()
}

onMounted(async () => {
  setLoading(true, '表单数据正在请求...')
  const id = props.formId
  const res = await FormApi.getForm(id)
  render.value?.setFormJson(
    JSON.parse(res.conf) || { widgetList: [], formConfig: { jsonVersion: 3 } }
  )
  setLoading(false)
})
</script>

<style lang="scss" scoped></style>
