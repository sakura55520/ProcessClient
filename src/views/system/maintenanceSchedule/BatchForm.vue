<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1000">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
    >
      <el-form-item label="设备名称" prop="eqpIdList">
        <device-tree-select-virtual
          v-model:modelValue="formData.eqpIdList"
          :selectKey="true"
          :multiple="true"
          :checkable="true"
        />
      </el-form-item>
      <el-form-item label="保养日期" prop="timeList">
        <div>
          <div class="list-container">
            <div v-for="(item, index) in formData.timeList" :key="index">
              <div class="list-item">
                <el-form-item
                  :prop="'timeList.' + index + '.months'"
                  :rules="{
                    required: true,
                    message: '月份不能为空',
                    trigger: 'change'
                  }"
                >
                  <el-select
                    class="list-select"
                    v-model="formData.timeList[index].months"
                    placeholder="请选择月份"
                    multiple
                  >
                    <el-option
                      v-for="(item, index) in months"
                      :key="index"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item
                  :prop="'timeList.' + index + '.day'"
                  :rules="{
                    required: true,
                    message: '日期不能为空',
                    trigger: 'change'
                  }"
                >
                  <el-select
                    class="list-select"
                    v-model="formData.timeList[index].day"
                    placeholder="请选择日期"
                  >
                    <el-option
                      v-for="(item, index) in days"
                      :key="index"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>

                <el-button type="danger" link @click="deleteTime(index)">
                  <Icon icon="ep:delete" />
                </el-button>
              </div>
            </div>
          </div>
          <el-button class="add-btn" type="primary" link @click="addTime">+ 新增</el-button>
        </div>
      </el-form-item>
      <el-form-item label="保养类型">
        <template #label>
          <div class="label">
            <div> 保养类型 </div>
            <el-tooltip>
              <template #content>
                <div>请在以下字典中配置选项:</div>
                <div> <span>字典名称: </span><span class="dict-value">保养类型_自定义</span></div>
                <div>
                  <span>字典类型: </span><span class="dict-value">maintanence_custom</span></div
                >
              </template>
              <el-button type="primary" link>?</el-button>
            </el-tooltip>
          </div>
        </template>
        <el-select filterable ref="select" v-model="formData.type" @change="handleTypeChange">
          <el-option label="默认模式" value="default" />
          <el-option label="自定义" value="custom" />
          <el-option
            v-for="(item, index) in dictList"
            :key="index"
            :label="item.label"
            :value="item.value"
          >
            <div class="flex justify-between align-center">
              <span> {{ item.label }}</span>
              <div>
                <el-button text type="danger" :icon="Delete" @click.stop="handleDelete(item)" />
              </div>
            </div>
          </el-option>
        </el-select>
        <div v-if="formData.type === 'default'" class="typeList-container">
          <div v-for="(item, index) in formData.typeList" :key="index" class="typeList-item">
            {{ item }}
          </div>
        </div>
        <div v-else>
          <div class="typeList-container">
            <div v-for="(item, index) in formData.typeList" :key="index" class="typeList-item">
              <el-select v-model="formData.typeList[index]" class="typeList-select">
                <el-option
                  v-for="(item, index) in typeList"
                  :key="index"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </div>
          </div>
          <div style="width: 100%; text-align: right; margin-top: 10px">
            <el-button type="primary" @click="handleSave">保存</el-button>
          </div>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
  <el-dialog
    v-model="dictDialogVisible"
    title="保养类型保存"
    width="400px"
    append-to-body
    destroy-on-close
  >
    <el-form ref="dictFormRef" :model="dictFormData" :rules="dictFormRules" label-width="80px">
      <el-form-item label="名称" prop="label">
        <el-input v-model="dictFormData.label" clearable />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleCancel">取 消</el-button>
      <el-button type="primary" @click="handleConfirm">确 定</el-button>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>
import { Edit, Delete } from '@element-plus/icons-vue'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as MaintenanceApi from '@/api/model/maintenance'
import * as DictApi from '@/api/system/dict/dict.data'
import dayjs from 'dayjs'
import { useDictStoreWithOut } from '@/store/modules/dict'

defineOptions({ name: 'SystemPostForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗
const dictStore = useDictStoreWithOut()

const treeRef = ref()
const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref<any>({
  eqpIdList: []
})
const formRules = reactive({
  eqpIdList: [{ required: true, message: '设备不能为空', trigger: ['blur'] }],
  timeList: [{ required: true, message: '保养时间不能为空', trigger: ['change'] }]
})
const formRef = ref() // 表单 Ref
const typeList = ref<any[]>([])
const belongList = ref<any[]>([])

const months = Array.from({ length: 13 }).map((v, i) =>
  i === 0 ? { label: '全年', value: 'all' } : { label: i + '月', value: i - 1 }
)

const days = Array.from({ length: 32 }).map((v, i) =>
  i === 0 ? { label: '最后一天', value: 'last' } : { label: i + '号', value: i }
)

/** 打开弹窗 */
const open = async (type: string, data) => {
  dialogVisible.value = true
  dialogTitle.value = '批量' + t('action.' + type)
  formType.value = type

  typeList.value = await MaintenanceApi.gettMaintenanceType({})
  belongList.value = await MaintenanceApi.getMaintenanceBelong({})
  getDictOptions()

  formData.value = {
    ...data,
    timeList: undefined,
    type: 'default',
    typeList: [
      '月度保养',
      '月度保养',
      '季度保养',
      '月度保养',
      '月度保养',
      '半年度保养',
      '月度保养',
      '月度保养',
      '季度保养',
      '月度保养',
      '月度保养',
      '年度保养'
    ]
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
    let scheduleTimeList: any[] = []
    let year = formData.value.belong.substring(0, 4)

    let setAllYear = formData.value.timeList.find((item) =>
      item.months.some((ele) => ele === 'all')
    )
    if (setAllYear) {
      Array.from({ length: 12 }).forEach((v, i) => {
        let date = dayjs().year(year).month(i)
        if (setAllYear.day === 'last')
          scheduleTimeList.push({
            scheduleTime: date.endOf('month').startOf('d').valueOf(),
            type: formData.value.typeList[i]
          })
        else
          scheduleTimeList.push({
            scheduleTime: date.date(setAllYear.day).startOf('d').valueOf(),
            type: formData.value.typeList[i]
          })
      })
    } else
      formData.value.timeList.forEach((item) => {
        item.months.forEach((ele) => {
          let date = dayjs().year(year).month(ele)
          if (item.day === 'last')
            scheduleTimeList.push({
              scheduleTime: date.endOf('month').startOf('d').valueOf(),
              type: formData.value.typeList[ele]
            })
          else
            scheduleTimeList.push({
              scheduleTime: date.date(item.day).startOf('d').valueOf(),
              type: formData.value.typeList[ele]
            })
        })
      })
    const params = {
      ...formData.value,
      scheduleTimeList
    }

    let fn =
      formType.value === 'create'
        ? MaintenanceApi.batchCreateMaintenancePlan
        : MaintenanceApi.batchUpdateMaintenancePlan
    let data = await fn(params)

    // 拼接提示语
    let text = ''
    text += '<div>操作成功数量：' + data.success + '</div>'
    text += '<div>操作失败数量：' + data.fail + '</div>'
    for (const fail of data.failList) {
      text +=
        `<div style="margin-left:20px;">${fail.eqpName}-${fail.type}-${fail.month}` +
        ': ' +
        fail.failReason +
        '</div>'
    }
    ElMessageBox.alert(text, '批量操作结果', {
      dangerouslyUseHTMLString: true
    })

    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const addTime = () => {
  if (!formData.value.timeList) formData.value.timeList = []
  formData.value.timeList.push({
    months: [],
    day: undefined
  })
}

const deleteTime = (index) => {
  formData.value.timeList.splice(index, 1)
}

const handleTypeChange = (val) => {
  if (val === 'default')
    formData.value.typeList = [
      '月度保养',
      '月度保养',
      '季度保养',
      '月度保养',
      '月度保养',
      '半年度保养',
      '月度保养',
      '月度保养',
      '季度保养',
      '月度保养',
      '月度保养',
      '年度保养'
    ]

  if (val !== 'default' && val !== 'custom') {
    formData.value.typeList = val?.split(',') || []
  }
}

const select = ref()
const dictList = ref<any[]>([])

const getDictOptions = () => {
  dictList.value = getIntDictOptions(DICT_TYPE.MAINTENANCE_CUSTOM)
}

const showOptions = () => {
  select.value.focus()
  select.value.toggleMenu()
}

const dictDialogVisible = ref(false)
const dictFormRef = ref()
const dictFormData = ref({
  label: ''
})
const dictFormRules = ref({
  label: [{ required: true, message: '请输入', trigger: 'change' }]
})

const handleSave = () => {
  const matched = dictList.value.find((item) => item.value == formData.value.type)
  dictFormData.value.label = matched?.label
  dictDialogVisible.value = true
}

const handleCancel = () => {
  dictDialogVisible.value = false
}

const handleConfirm = async () => {
  dictFormRef.value.validate(async (valid) => {
    if (!valid) return
    const { label } = dictFormData.value
    const value = formData.value.typeList.join(',')
    const data: any = {
      label,
      value,
      sort: 999,
      dictType: DICT_TYPE.MAINTENANCE_CUSTOM,
      status: 0
    }
    const matched = dictList.value.find((item) => item.label == label)
    if (matched) {
      data.id = matched.id
      await DictApi.updateDictData(data)
    } else {
      await DictApi.createDictData(data)
    }
    await dictStore.resetDict()
    getDictOptions()
    formData.value.type = value
    handleTypeChange(formData.value.type)
    dictDialogVisible.value = false
  })
}

const handleDelete = async (row) => {
  try {
    await message.delConfirm()
    await DictApi.deleteDictData(row.id)
    await dictStore.resetDict()
    getDictOptions()
    if (formData.value.type == row.value) {
      formData.value.type = 'default'
      handleTypeChange(formData.value.type)
    }
  } finally {
    showOptions()
  }
}
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}

.list-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 10px;
  .list-item {
    display: flex;
    align-items: center;
    gap: 10px;
    .list-select {
      width: 350px;
    }
  }
}

.typeList-container {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  margin-top: 10px;
  gap: 10px;
  .typeList-select {
    width: 120px;
  }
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
