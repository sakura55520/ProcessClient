<template>
  <Dialog v-if="dialogVisible" v-model="dialogVisible" :title="dialogTitle" width="80%">
    <div style="minheight: 500px">
      <m-form-render
        v-if="bpmModelId"
        v-loading="isLoading"
        :element-loading-text="loadingText"
        :form-json="formJson"
        :form-data="formData"
        :option-data="optionData"
        :global-dsv="{ orderId: orderId, bpmModelId }"
        ref="render"
      />
    </div>
    <template #footer>
      <!-- <el-button type="primary" @click="submitForm">确 定</el-button> -->
      <el-button @click="handleClose">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { ElMessage } from 'element-plus'
import { defineExpose, watch, getCurrentInstance, nextTick, onBeforeUnmount } from 'vue'

defineOptions({ name: 'SystemUserForm' })

const isLoading = ref(false)
const loadingText = ref('')
const setLoading = (state, text) => {
  //设置加载动画
  isLoading.value = state
  loadingText.value = text || 'Loading...'
}

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const orderId = ref(null)
const bpmModelId = ref('')
const formJson = ref({ widgetList: [], formConfig: { jsonVersion: 3 } })
const formData = ref({})
const optionData = ref({})
const DSV = ref({})
const render = ref(null)
const dialogTitle = ref('') // 弹窗的标题

defineExpose({ dialogVisible, orderId })

watch(dialogVisible, async (newVal) => {
  if (!newVal) {
    bpmModelId.value = ''
    return
  }
  if (!orderId.value) return ElMessage.error('工单号不存在！')
  setLoading(true, '表单数据正在请求...')
  $req
    .get({
      url: '/bpm/process-instance/get',
      params: {
        id: orderId.value
      }
    })
    .then(async (res: any) => {
      bpmModelId.value = res.processDefinitionModelId
      await nextTick()
      render.value?.setFormJson(res.formConf || { widgetList: [], formConfig: { jsonVersion: 3 } })
      await nextTick()
      render.value?.setFormData(res.formVariables)
      DSV.value = {
        orderId: orderId.value
      }
      setLoading(false, '')
    })
})

const submitForm = () => {
  dialogVisible.value = false
}
const handleClose = () => {
  formJson.value = { widgetList: [], formConfig: { jsonVersion: 3 } }
  dialogVisible.value = false
}

/** 提交表单 */
</script>
