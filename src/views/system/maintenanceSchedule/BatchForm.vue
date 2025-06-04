<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1000">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
    >
      <el-form-item label="设备" prop="eqpIdList">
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
                  :prop="'timeList.' + index + '.type'"
                  :rules="{
                    required: true,
                    message: '保养类型不能为空',
                    trigger: 'change'
                  }"
                >
                  <el-select
                    style="width: 200px"
                    v-model="formData.timeList[index].type"
                    placeholder="请选择保养类型"
                  >
                    <el-option label="月度保养" value="月度保养" />
                    <el-option label="季度保养" value="季度保养" />
                    <el-option label="半年度保养" value="半年度保养" />
                    <el-option label="年度保养" value="年度保养" />
                  </el-select>
                </el-form-item>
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
                    style="width: 200px"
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
      <!-- <el-form-item label="保养类型">
        <el-select v-model="formData.type" @change="handleTypeChange">
          <el-option label="默认模式" value="default" />
          <el-option label="自定义" value="custom" />
          <el-option
            v-for="(item, index) in getIntDictOptions(DICT_TYPE.MAINTENANCE_CUSTOM)"
            :key="index"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <div v-if="formData.type === 'default'" class="typeList-container">
          <div v-for="(item, index) in formData.typeList" :key="index" class="typeList-item">
            {{ item }}
          </div>
        </div>
        <div v-else class="typeList-container">
          <div v-for="(item, index) in formData.typeList" :key="index" class="typeList-item">
            <el-select v-model="formData.typeList[index]" class="typeList-select">
              <el-option label="月度保养" value="月度保养" />
              <el-option label="季度保养" value="季度保养" />
              <el-option label="半年度保养" value="半年度保养" />
              <el-option label="年度保养" value="年度保养" />
            </el-select>
          </div>
        </div>
      </el-form-item> -->
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as MaintenanceApi from '@/api/model/maintenance'
import dayjs from 'dayjs'

defineOptions({ name: 'SystemPostForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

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
            type: setAllYear.type
          })
        else
          scheduleTimeList.push({
            scheduleTime: date.date(setAllYear.day).startOf('d').valueOf(),
            type: setAllYear.type
          })
      })
    } else
      formData.value.timeList.forEach((item) => {
        item.months.forEach((ele) => {
          let date = dayjs().year(year).month(ele)
          if (item.day === 'last')
            scheduleTimeList.push({
              scheduleTime: date.endOf('month').startOf('d').valueOf(),
              type: item.type
            })
          else
            scheduleTimeList.push({
              scheduleTime: date.date(item.day).startOf('d').valueOf(),
              type: item.type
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
</style>
