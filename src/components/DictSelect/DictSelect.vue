<template>
  <el-select
    ref="select"
    :model-value="value"
    placeholder="请选择"
    filterable
    allow-create
    default-first-option
    @change="handleChange"
    :disabled="disabled"
  >
    <span class="tip">填写后按下回车键即可添加</span>
    <el-option v-for="dict in dictList" :key="dict.value" :value="dict.value">
      <div class="option">
        <span> {{ dict.label }}</span>
        <div>
          <el-button text type="primary" :icon="Edit" @click.stop="handleEdit(dict)" />
          <el-button text type="danger" :icon="Delete" @click.stop="handleDelete(dict)" />
        </div>
      </div>
    </el-option>
    <el-dialog v-model="dialogVisible" title="编辑" width="400px" append-to-body destroy-on-close>
      <el-form :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="选项名称" prop="value">
          <el-input v-model="formData.value" clearable />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleCancel">取 消</el-button>
        <el-button type="primary" @click="handleConfirm">确 定</el-button>
      </template>
    </el-dialog>
  </el-select>
</template>

<script lang="ts" setup>
import { getIntDictOptions } from '@/utils/dict'
import * as DictApi from '@/api/system/dict/dict.data'
import { useDictStoreWithOut } from '@/store/modules/dict'
import { Edit, Delete } from '@element-plus/icons-vue'

const dictStore = useDictStoreWithOut()

const props = defineProps({
  value: Object,
  type: {
    type: String,
    required: true
  },
  disabled: Boolean
})
const emits = defineEmits(['update:value'])

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false)
const formData = ref({
  id: null,
  value: null
})
const formRules = ref({
  value: [{ required: true, message: '请输入', trigger: 'change' }]
})

const select = ref()
const dictList = ref<any[]>([])

const getDictOptions = () => {
  dictList.value = getIntDictOptions(props.type)
}

const handleChange = async (val) => {
  emits('update:value', val)
  if (dictList.value.every((item) => item.value !== val)) {
    const data = {
      label: val,
      value: val,
      sort: 999,
      dictType: props.type,
      status: 0
    }
    await DictApi.createDictData(data)
    await dictStore.resetDict()
    getDictOptions()
  }
}

const showOptions = () => {
  select.value.focus()
  select.value.toggleMenu()
}

const handleEdit = (row) => {
  formData.value = { ...row }
  dialogVisible.value = true
}

const handleCancel = (row) => {
  showOptions()
  dialogVisible.value = false
}

const handleConfirm = async () => {
  const { id, value } = formData.value
  let dict = await DictApi.getDictData(id)
  const data = {
    ...dict,
    label: value,
    value
  }
  await DictApi.updateDictData(data)
  await dictStore.resetDict()
  getDictOptions()
  showOptions()
  dialogVisible.value = false
}

const handleDelete = async (row) => {
  try {
    await message.delConfirm()
    await DictApi.deleteDictData(row.id)
    await dictStore.resetDict()
    getDictOptions()
  } finally {
    showOptions()
  }
}

onMounted(() => {
  getDictOptions()
})
</script>
<style lang="scss" scoped>
.tip {
  padding-left: 20px;
  font-size: 14px;
  line-height: 34px;
  color: #409eff;
}

.option {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>