<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1100" :scroll="true" :maxHeight="500">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      label-position="left"
    >
      <h3>基本信息</h3>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="入库单号" prop="inboundNumber">
            <el-input v-model="formData.inboundNumber" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="日期" prop="inBoundDate">
            <el-date-picker
              style="width: 100%"
              v-model="formData.inBoundDate"
              type="datetime"
              placeholder="请选择日期"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="仓库" prop="warehouseId">
            <warehouse-tree-select
              v-model:modelValue="formData.warehouseId"
              :inOutFlittingDisabled="true"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item prop="inboundType">
            <template #label>
              <div class="label">
                <div> 入库类型 </div>
                <el-tooltip>
                  <template #content>
                    <div>请在以下字典中配置选项:</div>
                    <div>
                      <span>字典名称: </span><span class="dict-value">备件管理_入库类型</span></div
                    >
                    <div> <span>字典类型: </span><span class="dict-value">inbound_type</span></div>
                  </template>
                  <el-button type="primary" link>?</el-button>
                </el-tooltip>
              </div>
            </template>
            <el-select
              class="select"
              v-model="formData.inboundType"
              placeholder="请选择类别"
              @change="handleInboundTypeChange"
            >
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.INBOUND_TYPE)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <h3>入库备件</h3>
      <el-form-item prop="orderInboundDetailList">
        <div class="eqp-module">
          <div class="module-header"
            ><div>物料编码</div><div>备件名称</div><div>规格型号</div><div>入库数量</div
            ><div>使用期限(天)</div></div
          >
          <div v-for="(orderInboundDetail, index) in formData.orderInboundDetailList" :key="index">
            <div class="module-container">
              <el-form-item
                :prop="'orderInboundDetailList.' + index + '.repairNumber'"
                :rules="{
                  required: true,
                  message: '物料编码不能为空',
                  trigger: 'blur'
                }"
              >
                <el-select-v2
                  class="module-input"
                  v-model="orderInboundDetail.repairNumber"
                  filterable
                  :options="
                    repairList?.map((item) => ({
                      label: item.repairNumber,
                      value: item.repairNumber
                    })) || []
                  "
                  placeholder="请选择物料编码"
                  @change="($event) => handleRepairChange($event, index)"
                />
              </el-form-item>
              <el-form-item>
                <el-input
                  class="module-input"
                  v-model="orderInboundDetail.repairName"
                  placeholder="输入物料编码自动生成"
                  disabled
                />
              </el-form-item>
              <el-form-item>
                <el-select
                  class="module-input"
                  v-model="orderInboundDetail.repairModel"
                  placeholder="输入物料编码自动生成"
                  disabled
                >
                  <el-option
                    v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_REPAIR_MODEL)"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item
                :prop="'orderInboundDetailList.' + index + '.quantity'"
                :rules="{
                  required: true,
                  message: '数量不能为空',
                  trigger: 'blur'
                }"
              >
                <el-input-number
                  class="module-input"
                  v-model="orderInboundDetail.quantity"
                  placeholder="请输入数量"
                  :min="0"
                />
              </el-form-item>
              <el-form-item
                :prop="'orderInboundDetailList.' + index + '.expiryDate'"
                :rules="{
                  required: true,
                  message: '使用期限不能为空',
                  trigger: 'blur'
                }"
              >
                <el-input-number
                  class="module-input"
                  v-model="orderInboundDetail.expiryDate"
                  placeholder="使用期限"
                  :min="0"
                />
              </el-form-item>
              <el-button type="danger" link @click="deleteRepair(index)">
                <Icon icon="ep:delete" />
              </el-button>
            </div>
          </div>
          <el-button type="primary" link @click="addRepair">+ 新增</el-button>
        </div>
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
import * as SparePartApi from '@/api/model/sparePart'
import dayjs from 'dayjs'
import { guid } from '@/utils'

defineOptions({ name: 'InOfStorageForm' })
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用

const formData = ref<any>({
  inboundNumber: guid(),
  repairOrderType: '',
  inboundType: '',
  warehouseId: '',
  inBoundDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  orderInboundDetailList: []
})
const formRules = reactive({
  inboundNumber: [{ required: true, message: '入库单号不能为空', trigger: 'blur' }],
  inBoundDate: [{ required: true, message: '日期不能为空', trigger: 'blur' }],
  warehouseId: [{ required: true, message: '仓库不能为空', trigger: 'blur' }],
  inboundType: [{ required: true, message: '入库类型不能为空', trigger: 'blur' }],
  orderInboundDetailList: [{ required: true, message: '入库备件不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
const repairList = ref<any[]>([])

const handleRepairChange = (repairNumber, index) => {
  const repair = repairList.value.find((item) => item.repairNumber === repairNumber)
  const orderInboundDetail = formData.value.orderInboundDetailList[index]
  const inboundTypeItem = getIntDictOptions(DICT_TYPE.INBOUND_TYPE).find(
    (item) => item.value == formData.value.inboundType
  )
  formData.value.orderInboundDetailList[index] = {
    ...orderInboundDetail,
    ...repair,
    repairId: repair.id
  }
  if (inboundTypeItem?.cssClass == '1')
    formData.value.orderInboundDetailList[index].expiryDate = repair.ratedLife
}

const handleInboundTypeChange = () => {
  const inboundTypeItem = getIntDictOptions(DICT_TYPE.INBOUND_TYPE).find(
    (item) => item.value == formData.value.inboundType
  )
  if (inboundTypeItem?.cssClass == '1') {
    let list = formData.value.orderInboundDetailList.map((item) => {
      const repair = repairList.value.find((ele) => item.repairNumber === ele.repairNumber)
      return {
        ...item,
        expiryDate: repair.ratedLife || item.expiryDate
      }
    })
    formData.value.orderInboundDetailList = [...list]
  }
}

const addRepair = () => {
  formData.value.orderInboundDetailList.push({
    repairNumber: '',
    repairName: '',
    repairModel: '',
    quantity: undefined,
    expiryDate: undefined
  })
}

const deleteRepair = (index) => {
  const orderInboundDetailList = [...formData.value.orderInboundDetailList]
  orderInboundDetailList.splice(index, 1)
  formData.value.orderInboundDetailList = orderInboundDetailList
}

/** 打开弹窗 */
const open = async (row, warehouseId) => {
  dialogVisible.value = true
  dialogTitle.value = '备件入库'
  resetForm()
  // 修改时，设置数据
  formData.value.warehouseId = warehouseId
  if (row) {
    formLoading.value = true
    try {
      formData.value = {
        ...formData.value,
        ...row,
        orderInboundDetailList: [
          {
            repairId: row.repairId,
            repairName: row.repairName,
            repairNumber: row.repairNumber,
            repairModel: row.repairModel || row.repairInfoDTO?.repairModel
          }
        ]
      }
    } finally {
      formLoading.value = false
    }
  }

  const data = await SparePartApi.getSparePartAll()
  repairList.value = data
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
    await SparePartApi.createOrderInbound(data)
    message.success('入库成功')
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
    inboundNumber: guid(),
    repairOrderType: '',
    inboundType: '',
    warehouseId: '',
    inBoundDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    orderInboundDetailList: []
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
  .number {
    flex: 1;
  }
}

.eqp-module {
  padding: 14px;
  border: 1px dashed #ccc;
  width: 940px;
  .module-header {
    display: flex;
    gap: 20px;
    > div {
      width: 160px;
    }
  }
  .module-container {
    display: flex;
    gap: 20px;
    margin-bottom: 20px;
    .module-input {
      width: 160px;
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
</style>
