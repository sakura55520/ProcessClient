<template>
  <Dialog v-model="dialogVisible" title="导入流程" width="600">
    <div>
      <el-upload
        ref="uploadRef"
        v-model:file-list="fileList"
        :action="importUrl"
        :auto-upload="false"
        :data="formData"
        :disabled="formLoading"
        :headers="uploadHeaders"
        :limit="1"
        :on-error="submitFormError"
        :on-exceed="handleExceed"
        :on-success="submitFormSuccess"
        accept=".bpmn, .xml"
        drag
        name="bpmnFile"
      >
        <Icon class="el-icon--upload" icon="ep:upload-filled" />
        <div class="el-upload__text"> 将文件拖到此处，或 <em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip" style="color: red">
            提示：仅允许导入“bpm”或“xml”格式文件！
          </div>
          <div class="form-container">
            <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px">
              <el-form-item label="流程标识" prop="key">
                <el-input
                  v-model="formData.key"
                  placeholder="请输入流标标识"
                  style="width: 250px"
                />
              </el-form-item>
              <el-form-item label="流程名称" prop="name">
                <el-input v-model="formData.name" clearable placeholder="请输入流程名称" />
              </el-form-item>
              <el-form-item label="流程分类" prop="processTreeId">
                <process-tree-select v-model:modelValue="formData.processTreeId" />
              </el-form-item>
              <!-- <el-form-item v-if="showDevice" label="设备名称" prop="eqpIds">
                <device-tree-select-virtual
                  v-model:modelValue="formData.eqpIds"
                  :selectKey="true"
                  :multiple="true"
                  :checkable="true"
                />
              </el-form-item> -->
              <el-form-item v-if="showJob" label="定时任务" prop="quartzId">
                <el-select v-model="formData.quartzId" clearable style="width: 100%">
                  <el-option
                    v-for="job in jobList"
                    :key="job.id"
                    :label="job.name"
                    :value="job.id"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="流程描述" prop="description">
                <el-input v-model="formData.description" clearable type="textarea" />
              </el-form-item>
              <div>
                <el-form-item label="表单类型" prop="formType">
                  <el-radio-group v-model="formData.formType">
                    <el-radio
                      v-for="dict in getIntDictOptions(DICT_TYPE.BPM_MODEL_FORM_TYPE)"
                      :key="dict.value"
                      :label="dict.value"
                    >
                      {{ dict.label }}
                    </el-radio>
                  </el-radio-group>
                </el-form-item>
                <el-form-item v-if="formData.formType === 10" label="流程表单" prop="formId">
                  <el-select v-model="formData.formId" clearable style="width: 100%">
                    <el-option
                      v-for="form in formList"
                      :key="form.id"
                      :label="form.name"
                      :value="form.id"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item
                  v-if="formData.formType === 20"
                  label="表单提交路由"
                  prop="formCustomCreatePath"
                >
                  <el-input
                    v-model="formData.formCustomCreatePath"
                    placeholder="请输入表单提交路由"
                    style="width: 330px"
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
                <el-form-item
                  v-if="formData.formType === 20"
                  label="表单查看路由"
                  prop="formCustomViewPath"
                >
                  <el-input
                    v-model="formData.formCustomViewPath"
                    placeholder="请输入表单查看路由"
                    style="width: 330px"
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
              </div>
            </el-form>
          </div>
        </template>
      </el-upload>
    </div>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import BpmnModeler from 'bpmn-js/lib/Modeler'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { getAccessToken, getTenantId } from '@/utils/auth'
import * as FormApi from '@/api/bpm/form'
import * as JobApi from '@/api/infra/job'

defineOptions({ name: 'ModelImportForm' })

const props = defineProps({
  processTypeMap: Object
})
const showDevice = ref(false)
const showJob = ref(false)

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中
const formData = ref({
  key: '',
  formType: 10,
  name: '',
  category: undefined,
  description: '',
  formId: '',
  formCustomCreatePath: '',
  formCustomViewPath: '',
  processTreeId: undefined,
  eqpIds: [],
  quartzId: '',
  formPermission: {}
})
const formRules = reactive({
  category: [{ required: true, message: '参数分类不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '参数名称不能为空', trigger: 'blur' }],
  key: [{ required: true, message: '参数键名不能为空', trigger: 'blur' }],
  value: [{ required: true, message: '参数键值不能为空', trigger: 'blur' }],
  visible: [{ required: true, message: '是否可见不能为空', trigger: 'blur' }],
  processTreeId: [{ required: true, message: '流程分类不能为空', trigger: 'blur' }],
  eqpIds: [{ required: true, message: '设备不能为空', trigger: 'blur' }],
  formType: [{ required: true, message: '表单类型不能为空', trigger: 'blur' }],
  formId: [{ required: true, message: '流程表单不能为空', trigger: 'blur' }],
  formCustomCreatePath: [{ required: true, message: '表单提交路由不能为空', trigger: 'blur' }],
  formCustomViewPath: [{ required: true, message: '表单查看路由不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
const uploadRef = ref() // 上传 Ref
const importUrl = import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL + '/bpm/model/import'
const uploadHeaders = ref() // 上传 Header 头
const fileList = ref<any>([]) // 文件列表
const formList = ref([]) // 流程表单的下拉框的数据
const jobList = ref([]) // 定时任务的下拉框的数据

/** 打开弹窗 */
const open = async () => {
  dialogVisible.value = true
  resetForm()
  // 获得流程表单的下拉框的数据
  formList.value = await FormApi.getSimpleFormList()
  // 获取定时任务的下拉框的数据
  jobList.value = await JobApi.getJobList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

// 加载本地文件
const importLocalFile = () => {
  const file = fileList.value[0].raw
  const reader = new FileReader()
  reader.readAsText(file)
  reader.onload = async function () {
    let bpmnModeler = new BpmnModeler({})
    await bpmnModeler.importXML(this.result)
    updatePermission(bpmnModeler)
    await updateProcess(bpmnModeler)
    uploadRef.value!.submit()
  }
}

const updatePermission = (bpmnModeler) => {
  let formPermission = {}
  const allElements = bpmnModeler?.get('elementRegistry')?._elements || {}
  Object.keys(allElements).forEach((key) => {
    const type = allElements[key].element.type
    if (type === 'bpmn:UserTask' || type === 'bpmn:StartEvent' || type === 'bpmn:EndEvent')
      formPermission[key] = {
        start: allElements[key]?.element?.type === 'bpmn:StartEvent'
      }
  })
  formData.value.formPermission = JSON.stringify(formPermission)
}

const updateProcess = async (bpmnModeler) => {
  let bpmnElement =
    bpmnModeler.get('elementRegistry').find((el) => el.type === 'bpmn:Process') ??
    bpmnModeler.get('elementRegistry').find((el) => el.type === 'bpmn:Collaboration')
  bpmnModeler.get('modeling').updateProperties(toRaw(bpmnElement), {
    id: formData.value.key,
    name: formData.value.name,
    di: { id: `${formData.value.key}_di` }
  })
  let { xml } = await bpmnModeler.saveXML({ format: true })
  let blob = new Blob([xml], { type: 'text/xml' })
  let file: any = new File([blob], fileList.value[0].name, { type: 'text/xml' })
  file.uid = fileList.value[0].raw.uid
  fileList.value[0].raw = file
}

/** 提交表单 */
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  if (fileList.value.length == 0) {
    message.error('请上传文件')
    return
  }
  // 提交请求
  uploadHeaders.value = {
  Authorization: getAccessToken() ? 'Bearer ' + getAccessToken() : null,
  Token: sessionStorage.getItem('Admin-Token'),
    'tenant-id': getTenantId()
  }
  formLoading.value = true
  importLocalFile()
}

/** 文件上传成功 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitFormSuccess = async (response: any) => {
  if (response.code !== 200) {
    message.error(response.msg)
    resetUpload()
    return
  }
  // 提示成功
  message.success('导入流程成功！请点击【设计流程】按钮，进行编辑保存后，才可以进行【发布流程】')
  dialogVisible.value = false
  // 发送操作成功的事件
  emit('success')
}

/** 上传错误提示 */
const submitFormError = (): void => {
  message.error('导入流程失败，请您重新上传！')
  resetUpload()
}

/** 重置上传 */
const resetUpload = () => {
  nextTick(() => {
    // 重置上传状态和文件
    formLoading.value = false
    uploadRef.value?.clearFiles()
  })
}

/** 重置表单 */
const resetForm = () => {
  nextTick(() => {
    // 重置上传状态和文件
    formLoading.value = false
    uploadRef.value?.clearFiles()
    // 重置表单
    formData.value = {
      key: '',
      formType: 10,
      name: '',
      category: undefined,
      description: '',
      formId: '',
      formCustomCreatePath: '',
      formCustomViewPath: '',
      processTreeId: undefined,
      eqpIds: [],
      quartzId: '',
      formPermission: {}
    }
    formRef.value?.resetFields()
  })
}

/** 文件数超出提示 */
const handleExceed = (): void => {
  message.error('最多只能上传一个文件！')
}

watch(
  () => formData.value.processTreeId,
  (val) => {
    const dictType = props.processTypeMap?.[val]?.dictType
    if (dictType === 'process_check_type') {
      showJob.value = true
    } else {
      showJob.value = false
      formData.value.quartzId = ''
    }
    if (dictType === 'maintanence_plan_approval') {
      showDevice.value = false
      formData.value.eqpIds = []
    } else {
      showDevice.value = true
    }
  },
  {
    immediate: true
  }
)
</script>
<style lang="scss" scoped>
.form-container {
  margin-top: 10px;
}
</style>
