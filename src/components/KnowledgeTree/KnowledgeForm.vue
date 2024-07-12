<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="600">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="110px"
    >
      <el-form-item label="层级" prop="levelName">
        <el-input
          v-model="formData.levelName"
          clearable
          placeholder="请输入层级"
          :disabled="editDisabled"
        />
      </el-form-item>
      <el-form-item label="分类名称" prop="nodeName">
        <el-input v-model="formData.nodeName" clearable placeholder="请输入分类名称" />
      </el-form-item>
      <el-form-item label="描述" prop="remark">
        <el-input v-model="formData.remark" clearable placeholder="请输入描述" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as RepositoryApi from '@/api/system/repository'

defineOptions({ name: 'KnowledgeForm' })

const props = defineProps({
  knowledgeTree: Array
})

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  parentId: undefined,
  levelName: undefined,
  nodeName: undefined,
  remark: undefined
})
const formRules = reactive({
  levelName: [{ required: true, message: '层级不能为空', trigger: 'change' }],
  nodeName: [{ required: true, message: '分类名称不能为空', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref
const editDisabled = ref()

/** 打开弹窗 */
const open = async (type: string, info) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  formLoading.value = true
  try {
    formData.value = info
    editDisabled.value = !!info.levelName
  } finally {
    formLoading.value = false
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value
    if (formType.value === 'create') {
      await RepositoryApi.createKnowledgeTree(data)
      message.success(t('common.createSuccess'))
    } else {
      await RepositoryApi.updateKnowledgeTree(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    parentId: undefined,
    levelName: undefined,
    nodeName: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}
</style>
