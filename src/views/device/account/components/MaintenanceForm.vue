<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="800">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
    >
      <el-form-item label="设备名称" prop="eqpId">
        <device-tree-select
          :disabled="formData.id"
          ref="treeRef"
          v-model:modelValue="formData.eqpId"
        />
      </el-form-item>
      <el-form-item label="保养类型" prop="type">
        <el-select
          :disabled="disabled"
          class="select"
          v-model="formData.type"
          placeholder="请选择保养类型"
          filterable
        >
          <el-option v-for="dict in typeList" :key="dict" :label="dict" :value="dict" />
        </el-select>
      </el-form-item>
      <el-form-item label="保养归属" prop="belong">
        <template #label>
          <div class="label">
            <div> 保养归属 </div>
            <el-tooltip>
              <template #content>
                <div>请在以下字典中配置选项:</div>
                <div>
                  <span>字典名称: </span
                  ><span class="dict-value">保养计划-保养归属</span></div
                >
                <div> <span>字典类型: </span><span class="dict-value">maintanence_plan_belongs</span></div>
              </template>
              <el-button type="primary" link>?</el-button>
            </el-tooltip>
          </div>
        </template>
        <dict-select
          :disabled="disabled"
          class="select"
          v-model="formData.belong"
          :type="DICT_TYPE.MAINTANENCE_PLAN_BELONGS"
        />
      </el-form-item>
      <el-form-item label="计划时间" prop="planTime">
        <el-date-picker
          :disabled="disabled"
          style="width: 100%"
          v-model="formData.planTime"
          type="month"
          placeholder="请输入计划时间"
        />
      </el-form-item>
      <el-form-item label="排期时间" prop="scheduleTime">
        <el-date-picker
          :disabled="disabled"
          style="width: 100%"
          v-model="formData.scheduleTime"
          type="date"
          placeholder="请输入排期时间"
          :disabled-date="disabledDate"
        />
      </el-form-item>
      <el-form-item label="备注" prop="comment">
        <el-input v-model="formData.comment" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as MaintenanceApi from '@/api/model/maintenance'
import dayjs from 'dayjs'
import { DICT_TYPE } from '@/utils/dict'

defineOptions({ name: 'SystemPostForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const treeRef = ref()
const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref<any>({
  id: undefined,
  eqpId: undefined,
  type: '',
  belong: '',
  planTime: undefined,
  scheduleTime: undefined,
  comment: '',
  status: undefined
})
const formRules = reactive({
  eqpId: [{ required: true, message: '设备不能为空', trigger: ['blur', 'change'] }],
  type: [{ required: true, message: '保养类型不能为空', trigger: ['blur', 'change'] }],
  belong: [{ required: true, message: '保养归属不能为空', trigger: ['blur', 'change'] }],
  planTime: [{ required: true, message: '计划时间不能为空', trigger: ['blur', 'change'] }]
})
const formRef = ref() // 表单 Ref
const typeList = ref<any[]>([])
const belongList = ref<any[]>([])

const disabled = computed(() => {
  let value = formData.value
  return (
    value.id &&
    (value.status == 1 ||
      value.status == 100 ||
      value.status == 101 ||
      value.approvalStatus === 1 ||
      (value.scheduleTime && dayjs() > dayjs(value.scheduleTime)))
  )
})

const disabledDate = (time) => {
  return time.getTime() < Date.now()
}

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
      formData.value = await MaintenanceApi.getMaintenancePlan({ id })
    } finally {
      formLoading.value = false
    }
  }

  typeList.value = await MaintenanceApi.gettMaintenanceType({})
  belongList.value = await MaintenanceApi.getMaintenanceBelong({})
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
      planTime: formData.value.planTime?.valueOf() || null,
      scheduleTime: formData.value.scheduleTime?.valueOf() || null,
      eqpName: treeRef.value.getSelectNode()?.name
    }
    if (formType.value === 'create') {
      await MaintenanceApi.createMaintenancePlan(data)
      message.success(t('common.createSuccess'))
    } else {
      await MaintenanceApi.updateMaintenancePlan(data)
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
    eqpId: undefined,
    type: '',
    belong: '',
    planTime: undefined,
    scheduleTime: undefined,
    comment: '',
    status: undefined
  } as any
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
.dict-value {
  margin-left: 5px;
}
</style>
