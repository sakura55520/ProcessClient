<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="600">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="110px"
    >
      <el-form-item label="Level Name" prop="levelName">
        <el-input
          v-model="formData.levelName"
          clearable
          placeholder="Please enter level name"
          :disabled="formData.levelName"
        />
      </el-form-item>
      <el-form-item label="Node Name" prop="name">
        <el-input v-model="formData.name" clearable placeholder="Please enter node name" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as ModelApi from '@/api/bpm/model'

defineOptions({ name: 'ModelForm' })

const props = defineProps({
  processTree: Array
})

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: -1,
  parentId: -1,
  levelName: '',
  name: ''
})
const formRules = reactive({
  levelName: [{ required: true, message: 'The level name cannot be empty', trigger: 'blur' }],
  name: [{ required: true, message: 'The node name cannot be empty', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, info) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  console.log(info)
  formLoading.value = true
  try {
    formData.value = info
  } finally {
    formLoading.value = false
  }
  // 获得菜单列表
  await getTree()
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
    const data = formData.value as unknown as ModelApi.ProcessTypeVO
    if (formType.value === 'create') {
      await ModelApi.createProcessType(data)
      message.success(t('common.createSuccess'))
    } else {
      await ModelApi.updateProcessType(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 获取下拉框[上级菜单]的数据  */
const menuTree = ref<Tree[]>([]) // 树形结构
const getTree = async () => {
  menuTree.value = []

  let menu: Tree = { id: 0, name: '主类目', children: props.processTree }
  menuTree.value.push(menu)
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: -1,
    parentId: -1,
    levelName: '',
    name: ''
  }
  formRef.value?.resetFields()
}
</script>
