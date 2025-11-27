<template>
  <Dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="1182px"
    :scroll="true"
    :maxHeight="600"
  >
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      label-position="left"
    >
      <el-form-item label="状态模型名称" prop="modelName">
        <el-input v-model="formData.modelName" placeholder="请输入状态模型名称" />
      </el-form-item>
      <el-form-item label="描述" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入描述" />
      </el-form-item>
      <el-form-item label="设备名称" prop="eqpList">
        <device-tree-select-virtual
          v-model:modelValue="formData.eqpList"
          :multiple="true"
          :checkable="true"
        />
      </el-form-item>
      <el-form-item label="状态定义" prop="definitionList">
        <div class="eqp-module">
          <div class="module-header"><div>状态名称</div><div>逻辑</div><div>颜色</div></div>
          <div v-for="(item, index) in formData.definitionList" :key="index">
            <div class="module-container">
              <el-form-item
                :prop="'definitionList.' + index + '.statusName'"
                :rules="[
                  { required: true, message: '请输入状态名称', trigger: ['blur', 'change'] }
                ]"
              >
                <el-input
                  class="module-input"
                  v-model="item.statusName"
                  placeholder="请输入状态名称"
                />
              </el-form-item>
              <el-form-item :prop="'definitionList.' + index + '.logic'">
                <el-input
                  :disabled="item.internal || item.init"
                  class="module-input"
                  v-model="item.logic"
                  placeholder="请输入逻辑"
                />
              </el-form-item>
              <el-form-item
                :prop="'definitionList.' + index + '.color'"
                :rules="[{ required: true, message: '请选择颜色', trigger: ['blur', 'change'] }]"
              >
                <div class="module-color">
                  <el-color-picker v-model="item.color" />
                </div>
              </el-form-item>
              <el-button
                v-if="!item.internal"
                type="danger"
                link
                @click="deleteStatusDefinition(index)"
              >
                <Icon icon="ep:delete" />
              </el-button>
            </div>
          </div>
          <el-button type="primary" link @click="addStatusDefinition">+ 状态定义</el-button>
        </div>
      </el-form-item>
      <el-form-item label="状态互斥设定" prop="mutexList">
        <el-table class="mutex-table" :data="mutexTableList" border>
          <el-table-column width="100" fixed="left">
            <template #header>
              <div class="line-cell">
                <div class="left">起始状态</div>
                <div class="right">目标状态</div>
                <div class="line"></div>
              </div>
            </template>
            <template #default="scope">
              {{ formData.definitionList[scope.$index].statusName }}
            </template>
          </el-table-column>
          <el-table-column
            v-for="(item, index) in formData.definitionList"
            :key="index"
            :label="item.statusName"
            width="100"
          >
            <template #default="scope">
              <div v-if="scope.$index == index" class="line"> </div>
              <div
                v-else
                class="mutex-cell"
                @click="handleMutexChange(scope.$index, index, !scope.row[index])"
              >
                <el-icon v-if="!scope.row[index]" class="mutex-icon"><Close /></el-icon>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as DeviceApi from '@/api/model/device'
import dayjs from 'dayjs'
import { cloneDeep, isEmpty } from 'lodash-es'

const definitionList = [
  {
    statusName: '闲置',
    logic: 'System_Idle',
    color: '#016bc2',
    internal: true
  },
  {
    statusName: '实验借机',
    logic: 'System_Test',
    color: '#850bd2',
    internal: true
  },
  {
    statusName: '生产',
    logic: 'System_Run',
    color: '#339934',
    internal: true
  },
  {
    statusName: '关机',
    logic: 'System_Off',
    color: '#d7d7d7',
    internal: true
  },
  {
    statusName: '带病作业',
    logic: 'System_Sickrun',
    color: '#ec7910',
    internal: true
  },
  {
    statusName: '故障',
    logic: 'System_Down',
    color: '#d92b00',
    internal: true
  },
  {
    statusName: '保养',
    logic: 'System_Maintenance',
    color: '#0be2e2',
    internal: true
  },
  {
    statusName: '验机',
    logic: 'System_Verify',
    color: '#f59a23',
    internal: true
  }
]

defineOptions({ name: 'StatusForm' })
const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref<any>({
  id: undefined,
  modelName: undefined,
  remark: undefined,
  eqpList: [],
  definitionList: cloneDeep(definitionList),
  mutexList: []
})
const formRules = reactive({
  modelName: [{ required: true, message: '状态模型名称不能为空', trigger: 'blur' }],
  eqpList: [{ required: true, message: '设备不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

const addStatusDefinition = () => {
  formData.value.definitionList.push({
    statusName: undefined,
    logic: undefined,
    color: undefined
  })
  mutexTableList.value.push(
    Array.from({ length: formData.value.definitionList.length - 1 }).fill(true)
  )
  mutexTableList.value.forEach((item) => {
    item.push(true)
  })
}

const deleteStatusDefinition = (index) => {
  formData.value.definitionList.splice(index, 1)
  mutexTableList.value.splice(index, 1)
  mutexTableList.value.forEach((item) => {
    item.splice(index, 1)
  })
}

const handleMutexChange = (i, j, enabled) => {
  mutexTableList.value[i][j] = enabled
}

const mutexTableList = ref<any[]>([])
const initTableMutexList = () => {
  let list: Array<boolean[]> = []
  formData.value.definitionList.forEach((item) => {
    let temp: boolean[] = []
    formData.value.definitionList.forEach((ele) => {
      let mutex = formData.value.mutexList.find(
        (v) => v.statusFromName === item.statusName && v.statusToName === ele.statusName
      )
      temp.push(mutex ? mutex.enabled : true)
    })
    list.push(temp)
  })
  mutexTableList.value = list
}

const getMutexList = () => {
  let list: any[] = []
  mutexTableList.value.forEach((item, i) => {
    item.forEach((enabled, j) => {
      let definitionList = formData.value.definitionList
      list.push({
        statusFromName: definitionList[i].statusName,
        statusToName: definitionList[j].statusName,
        enabled
      })
    })
  })
  return list
}

/** 打开弹窗 */
const open = async (type: string, row?) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (row) {
    formLoading.value = true
    try {
      formData.value = await DeviceApi.getStatusModel({ id: row.id })
      formData.value.definitionList = formData.value.definitionList.map(item => ({
        ...item,
        init: true
      }))
    } finally {
      formLoading.value = false
    }
  }
  initTableMutexList()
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
    const { eqpList } = formData.value
    formData.value.eqpList = eqpList.map((item) => ({
      eqpId: item.eqpId,
      eqpName: item.eqpName || item.name
    }))
    formData.value.mutexList = getMutexList()

    if (formType.value === 'create') {
      await DeviceApi.createStatusModel(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await DeviceApi.updateStatusModel(formData.value)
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
    modelName: undefined,
    remark: undefined,
    eqpList: [],
    definitionList: cloneDeep(definitionList),
    mutexList: []
  }
  formRef.value?.resetFields()
}
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}

.expiry-period {
  width: 100%;
  display: flex;
  gap: 20px;
  align-items: center;
  .number-box {
    flex: 1;
    .number {
      width: 100%;
    }
  }

  .unit {
    width: 60px;
  }
}

.eqp-module {
  padding: 14px;
  border: 1px dashed #ccc;
  .module-header {
    display: flex;
    gap: 20px;
    > div {
      width: 200px;
    }
  }
  .module-container {
    display: flex;
    gap: 20px;
    margin-bottom: 20px;
    .module-input {
      width: 200px;
    }
    .module-color {
      width: 100px;
    }
    .repairs {
      width: 250px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  }
}
.upload {
  width: 500px;
}
.department-id {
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
.module-type {
  display: flex;
  align-items: center;
}

.doc {
  display: flex;
  flex-direction: column;
}

.upload {
  width: 104px;
}

.mutex-header {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.mutex-cell {
  cursor: pointer;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mutex-icon {
  color: red;
}

.mutex-table {
  :deep(.el-table__cell) {
    padding: 0px !important;
  }

  :deep(.cell) {
    padding: 0px !important;
    height: 60px;
    text-align: center;
    line-height: 60px;
  }

  .line-cell {
    position: relative;
    height: 100%;
  }

  .left {
    position: absolute;
    left: 5px;
    bottom: 0;
    line-height: 22px;
  }

  .right {
    position: absolute;
    right: 5px;
    top: 0;
    line-height: 22px;
  }

  .line {
    width: 2px;
    height: 116.6px;
    transform: rotate(-58.5deg); /*这里需要自己调整，根据线的位置*/
    transform-origin: top;
    background-color: #ebeef5;
  }
}
</style>
