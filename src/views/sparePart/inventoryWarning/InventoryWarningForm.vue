<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="800">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="140px"
    >
      <el-form-item label="物料编码" prop="repairNumber">
        <el-select-v2
          class="select"
          v-model="formData.repairNumber"
          filterable
          :options="
            repairList?.map((item) => ({
              label: item.repairNumber,
              value: item.repairNumber
            })) || []
          "
          placeholder="请选择物料编码"
          @change="($event) => handleRepairChange($event)"
        />
      </el-form-item>
      <el-form-item label="备件名称" prop="repairName">
        <el-input v-model="formData.repairName" :disabled="true" />
      </el-form-item>
      <el-form-item label="规格型号" prop="repairModel">
        <el-input v-model="formData.repairModel" :disabled="true" />
      </el-form-item>
      <el-form-item label="库存预警值" prop="alertValue">
        <el-input-number v-model="formData.alertValue" />
      </el-form-item>
      <el-form-item label="仓库选择" prop="treeIds">
        <warehouse-tree-select
          v-model:modelValue="formData.treeIds"
          :multiple="true"
          :checkable="true"
        />
      </el-form-item>
      <el-form-item prop="messageKey">
        <template #label>
          <div class="label">
            <div> 通知方式选择 </div>
            <el-tooltip>
              <template #content>
                <div>请在以下字典中配置选项:</div>
                <div>
                  <span>字典名称: </span
                  ><span class="dict-value">通知中心-消息事件渠道-外部调用入口</span></div
                >
                <div> <span>字典类型: </span><span class="dict-value">notification_keys</span></div>
              </template>
              <el-button type="primary" link>?</el-button>
            </el-tooltip>
          </div>
        </template>
        <el-select
          class="select"
          v-model="formData.messageKey"
          placeholder="请选择通知方式"
          filterable
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.NOTIFICATION_KEYS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as SparePartInventoryWarningApi from '@/api/model/sparePart/inventoryWarning'
import * as SparePartApi from '@/api/model/sparePart'

defineOptions({ name: 'InventoryWarningForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  repairId: undefined,
  repairNumber: undefined,
  repairName: '',
  repairModel: '',
  alertValue: undefined,
  treeIds: [],
  messageKey: undefined
})
const formRules = reactive({
  repairNumber: [{ required: true, message: '物料编码不能为空', trigger: 'blur' }],
  repairName: [{ required: true, message: '备件名称不能为空', trigger: 'blur' }],
  repairModel: [{ required: true, message: '规格模型不能为空', trigger: 'blur' }],
  alertValue: [{ required: true, message: '寿命预警值不能为空', trigger: 'blur' }],
  treeIds: [{ required: true, message: '仓库不能为空', trigger: 'blur' }],
  messageKey: [{ required: true, message: '通知方式不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
const repairList = ref<any[]>([])

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SparePartInventoryWarningApi.getSparePartInventoryWarningDetail({ id })
    } finally {
      formLoading.value = false
    }
  }

  const data = await SparePartApi.getSparePartPage({ pageNo: 1, pageSize: 10000 })
  repairList.value = data.list
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

const handleRepairChange = (repairNumber) => {
  const repair = repairList.value.find((item) => item.repairNumber === repairNumber)
  formData.value.repairId = repair.id
  formData.value.repairName = repair.repairName
  formData.value.repairModel = repair.repairModel
}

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
    if (formType.value === 'create') {
      await SparePartInventoryWarningApi.createSparePartInventoryWarning(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SparePartInventoryWarningApi.updateSparePartInventoryWarning(formData.value)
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
    repairId: undefined,
    repairNumber: undefined,
    repairName: '',
    repairModel: '',
    alertValue: undefined,
    treeIds: [],
    messageKey: undefined
  }
  formRef.value?.resetFields()
}
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}
.label {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
