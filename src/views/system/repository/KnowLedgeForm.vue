<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="600">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="110px"
    >
      <el-form-item label="知识名称" prop="name">
        <el-input v-model="formData.name" clearable placeholder="请输入知识名称" />
      </el-form-item>
      <el-form-item label="关联设备" prop="eqpRelationList">
        <device-tree-select-virtual
          v-model:modelValue="formData.eqpRelationList"
          :multiple="true"
          :checkable="true"
        />
      </el-form-item>
      <el-form-item label="关键词" prop="keyWord">
        <el-input v-model="formData.keyWord" clearable placeholder="请输入关键词" />
      </el-form-item>
      <el-form-item label="知识内容" prop="content">
        <el-input v-model="formData.content" clearable type="textarea" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { dayjs } from 'element-plus'
import * as RepositoryApi from '@/api/system/repository'

defineOptions({ name: 'KnowLedgeForm' })

const props = defineProps({
  warehouseId: Number
})

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref<any>({
  id: undefined,
  name: undefined,
  warehouseId: undefined,
  keyWord: undefined,
  content: undefined,
  eqpRelationList: []
})
const formRules = reactive({
  name: [{ required: true, message: '知识名称不能为空', trigger: 'blur' }],
  eqpRelationList: [{ required: true, message: '关联设备不能为空', trigger: 'blur' }],
  keyWord: [{ required: true, message: '关键词不能为空', trigger: 'blur' }],
  content: [{ required: true, message: '知识内容不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
/** 打开弹窗 */
const open = async (type: string, row?) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (row) {
    formData.value = await RepositoryApi.getKnowledgeById({
      knowledgeId: row.id
    })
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
    const data = {
      ...formData.value,
      warehouseId: props.warehouseId,
      eqpRelationList: formData.value.eqpRelationList.map((item) => ({
        eqpId: item.eqpId,
        eqpName: item.name
      }))
    }
    if (formType.value === 'create') {
      await RepositoryApi.createKnowledge([data])
      message.success(t('common.createSuccess'))
    } else {
      await RepositoryApi.updateKnowledge(data)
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
    name: undefined,
    warehouseId: undefined,
    keyWord: undefined,
    content: undefined,
    eqpRelationList: []
  }
  formRef.value?.resetFields()
}
</script>
