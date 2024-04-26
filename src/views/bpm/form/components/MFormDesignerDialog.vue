<template>
  <div class="dialog">
    <el-dialog
      :fullscreen="true"
      v-model="props.dialogVisible"
      width="100%"
      :before-close="handleClose"
    >
      <m-form-designer ref="designer" :global-dsv="dsv" />
      <div style="position: absolute; top: 10px; right: 5px">
        <span class="dialog-footer">
          <el-button @click="handleClose()">取 消</el-button>
          <el-button v-if="props.dialogState !== '查看'" type="primary" @click="submitData"
            >提 交</el-button
          >
        </span>
      </div>
    </el-dialog>
  </div>
  <el-dialog v-model="saveDialogVisible" title="保存表单" width="600">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="80px">
      <el-form-item label="表单名" prop="name">
        <el-input v-model="formData.name" placeholder="请输入表单名" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :label="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入备注" type="textarea" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="saveForm">确 定</el-button>
      <el-button @click="saveDialogVisible = false">取 消</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ElMessageBox } from 'element-plus'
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

const dsv = ref({})
const saveDialogVisible = ref(false)
const formData = ref({})
const formLoading = ref(false) // 表单的加载中：提交的按钮禁用

const formRules = reactive({
  name: [{ required: true, message: '表单名不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '开启状态不能为空', trigger: 'blur' }]
})

const resetFormData = () => {
  formData.value = {}
}

const saveForm = async () => {
  // 校验表单
  if (!proxy.$refs.formRef) return
  const valid = await proxy.$refs.formRef.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    // console.log(proxy.$refs.designer,'proxy');
    // const designer = proxy.$refs.designer
    // console.log(designer.getFormJson(),'designer.getFormJson()');
    // console.log(designer.getFieldWidgets(),'designer.getFieldWidgets()');
    const data = {
      ...formData.value,
      conf: JSON.stringify(proxy.$refs.designer.getFormJson()), // 表单配置
      fields: (proxy.$refs.designer.getFieldWidgets() || []).map((item) => JSON.stringify(item)) // 表单字段
    }
    console.log(data, 'data')
    if (!data.id) {
      await FormApi.createForm(data)
      message.success(t('common.createSuccess'))
    } else {
      await FormApi.updateForm(data)
      message.success(t('common.updateSuccess'))
      ElNotification({
        title: '更新表单权限',
        message: '表单修改后，请在流程设计中更新表单权限!',
        type: 'info'
      })
    }
    props.getList()
    saveDialogVisible.value = false
    resetFormData()
    window.localStorage.removeItem('widget__list__backup')
    props.dialogClose()
  } finally {
    formLoading.value = false
  }
}

function submitData() {
  saveDialogVisible.value = true
}
function handleClose() {
  ElMessageBox.confirm('确认关闭吗？', '提示', {
    confirmButtonText: '确 认',
    cancelButtonText: '取 消'
  })
    .then(() => {
      window.localStorage.removeItem('widget__list__backup')
      props.dialogClose()
    })
    .catch(() => console.info('操作取消'))
}

onMounted(async () => {
  // 场景一：新增表单
  const id = props.formId
  if (!id) {
    return
  }
  // 场景二：修改表单
  const res = await FormApi.getForm(id)
  console.log(res, 'res')
  formData.value = res

  proxy.$refs.designer.setFormJson(
    JSON.parse(res.conf) || { widgetList: [], formConfig: { jsonVersion: 3 } }
  )
  console.log(proxy.$refs.designer, 'proxy')
})
</script>

<style lang="scss" scoped>
.dialog :deep(.el-dialog__body) {
  padding: 5px;
}
.dialog :deep(.el-header) {
  padding: 0px;
}
.dialog :deep(.el-dialog__header) {
  // display: none;
}

.dialog {
  ::-webkit-scrollbar-track {
    background-color: transparent;
  }

  /* 滚动条的滑块 */
  ::-webkit-scrollbar-thumb {
    background-color: transparent;
    border-radius: 5px;
  }

  /* 鼠标悬停在滚动条上时的样式 */
  ::-webkit-scrollbar-thumb:hover {
    background-color: transparent;
  }

  /* 滚动条的按钮 */
  ::-webkit-scrollbar-button {
    display: none;
  }

  /* 滚动条的角落 */
  ::-webkit-scrollbar-corner {
    background-color: transparent;
  }
}
.dialog:hover {
  ::-webkit-scrollbar-track {
    background-color: #f1f1f1;
  }

  /* 滚动条的滑块 */
  ::-webkit-scrollbar-thumb {
    background-color: #e4e4e4;
    border-radius: 5px;
  }

  /* 鼠标悬停在滚动条上时的样式 */
  ::-webkit-scrollbar-thumb:hover {
    background-color: #dbdbdb;
  }

  /* 滚动条的按钮 */
  ::-webkit-scrollbar-button {
    display: none;
  }

  /* 滚动条的角落 */
  ::-webkit-scrollbar-corner {
    background-color: transparent;
  }
}
</style>
