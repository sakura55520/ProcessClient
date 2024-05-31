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
          <el-form-item label="出库单号" prop="outboundNumber">
            <el-input v-model="formData.outboundNumber" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="日期" prop="outboundDate">
            <el-date-picker
              style="width: 100%"
              v-model="formData.outboundDate"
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
          <el-form-item prop="outboundType">
            <template #label>
              <div class="label">
                <div> 出库类型 </div>
                <el-tooltip>
                  <template #content>
                    <div>请在以下字典中配置选项:</div>
                    <div>
                      <span>字典名称: </span><span class="dict-value">备件管理_出库类型</span></div
                    >
                    <div> <span>字典类型: </span><span class="dict-value">outbound_type</span></div>
                  </template>
                  <el-button type="primary" link>?</el-button>
                </el-tooltip>
              </div>
            </template>
            <el-select class="select" v-model="formData.outboundType" placeholder="请选择类别">
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.OUTBOUND_TYPE)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <h3>出库备件</h3>
      <el-form-item prop="orderOutboundDetailList">
        <div class="eqp-module" v-if="formData.outboundType === 'scrap'">
          <div class="module-header">
            <div>物料编码</div>
            <div>备件名称</div>
            <div>规格型号</div>
            <div>出库数量</div>
          </div>
          <div
            v-for="(orderOutboundDetail, index) in formData.orderOutboundDetailList"
            :key="index"
          >
            <div class="module-container">
              <el-form-item
                :prop="'orderOutboundDetailList.' + index + '.repairNumber'"
                :rules="{
                  required: true,
                  message: '物料编码不能为空',
                  trigger: 'blur'
                }"
              >
                <el-select-v2
                  class="module-input"
                  v-model="orderOutboundDetail.repairNumber"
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
                  v-model="orderOutboundDetail.repairName"
                  placeholder="输入物料编码自动生成"
                  disabled
                />
              </el-form-item>
              <el-form-item>
                <el-input
                  class="module-input"
                  v-model="orderOutboundDetail.repairModel"
                  placeholder="输入物料编码自动生成"
                  disabled
                />
              </el-form-item>
              <el-form-item
                :prop="'orderOutboundDetailList.' + index + '.quantity'"
                :rules="{
                  required: true,
                  message: '数量不能为空',
                  trigger: 'blur'
                }"
              >
                <el-input-number
                  class="module-input"
                  v-model="orderOutboundDetail.quantity"
                  placeholder="请输入数量"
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
        <div class="eqp-module" v-else>
          <div class="module-header">
            <div>物料编码</div>
            <div>备件名称</div>
            <div>规格型号</div>
            <div>出库数量</div>
            <div>关联设备</div>
            <div>领用原因</div>
            <div>领用人</div>
            <div>关联单号</div>
          </div>
          <div
            v-for="(orderOutboundDetail, index) in formData.orderOutboundDetailList"
            :key="index"
          >
            <div class="module-container">
              <el-form-item
                :prop="'orderOutboundDetailList.' + index + '.repairNumber'"
                :rules="{
                  required: true,
                  message: '物料编码不能为空',
                  trigger: 'blur'
                }"
              >
                <el-select-v2
                  class="module-input"
                  v-model="orderOutboundDetail.repairNumber"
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
                  v-model="orderOutboundDetail.repairName"
                  placeholder="输入物料编码自动生成"
                  disabled
                />
              </el-form-item>
              <el-form-item>
                <el-input
                  class="module-input"
                  v-model="orderOutboundDetail.repairModel"
                  placeholder="输入物料编码自动生成"
                  disabled
                />
              </el-form-item>
              <el-form-item
                :prop="'orderOutboundDetailList.' + index + '.quantity'"
                :rules="{
                  required: true,
                  message: '数量不能为空',
                  trigger: 'blur'
                }"
              >
                <el-input-number
                  class="module-input"
                  v-model="orderOutboundDetail.quantity"
                  placeholder="请输入数量"
                  :min="0"
                />
              </el-form-item>
              <el-form-item
                :prop="'orderOutboundDetailList.' + index + '.eqpId'"
                :rules="{
                  required: true,
                  message: '关联设备不能为空',
                  trigger: 'blur'
                }"
              >
                <device-tree-select
                  class="module-input"
                  v-model:modelValue="orderOutboundDetail.eqpId"
                />
              </el-form-item>
              <el-form-item
                :prop="'orderOutboundDetailList.' + index + '.eqpId'"
                :rules="{
                  required: true,
                  message: '领用原因不能为空',
                  trigger: 'blur'
                }"
              >
                <el-input
                  class="module-input"
                  v-model="orderOutboundDetail.reason"
                  placeholder="请输入领用原因"
                />
              </el-form-item>
              <el-form-item
                :prop="'orderOutboundDetailList.' + index + '.eqpId'"
                :rules="{
                  required: true,
                  message: '领用人不能为空',
                  trigger: 'blur'
                }"
              >
                <el-input
                  class="module-input"
                  v-model="orderOutboundDetail.owner"
                  placeholder="请输入领用人"
                />
              </el-form-item>
              <el-form-item>
                <el-input
                  class="module-input"
                  v-model="orderOutboundDetail.taskOrderNumber"
                  placeholder="请输入关联单号"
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
  outboundNumber: guid(),
  repairOrderType: '',
  outboundType: '',
  warehouseId: '',
  outboundDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  orderOutboundDetailList: []
})
const formRules = reactive({
  outboundNumber: [{ required: true, message: '出库单号不能为空', trigger: 'blur' }],
  outboundDate: [{ required: true, message: '日期不能为空', trigger: 'blur' }],
  warehouseId: [{ required: true, message: '仓库不能为空', trigger: 'blur' }],
  outboundType: [{ required: true, message: '出库类型不能为空', trigger: 'blur' }],
  orderOutboundDetailList: [{ required: true, message: '出库备件不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
const repairList = ref<any[]>([])

const handleRepairChange = (repairNumber, index) => {
  const repair = repairList.value.find((item) => item.repairNumber === repairNumber)
  const orderOutboundDetail = formData.value.orderOutboundDetailList[index]
  formData.value.orderOutboundDetailList[index] = {
    ...orderOutboundDetail,
    ...repair,
    repairId: repair.id
  }
}

const addRepair = () => {
  formData.value.orderOutboundDetailList.push({
    repairNumber: '',
    repairName: '',
    repairModel: '',
    quantity: undefined
  })
}

const deleteRepair = (index) => {
  const orderOutboundDetailList = [...formData.value.orderOutboundDetailList]
  orderOutboundDetailList.splice(index, 1)
  formData.value.orderOutboundDetailList = orderOutboundDetailList
}

/** 打开弹窗 */
const open = async (row, warehouseId) => {
  dialogVisible.value = true
  dialogTitle.value = '备件出库'
  resetForm()
  // 修改时，设置数据
  formData.value.warehouseId = warehouseId
  if (row) {
    formLoading.value = true
    try {
      formData.value = {
        ...formData.value,
        ...row,
        orderOutboundDetailList: [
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
    await SparePartApi.createOrderOutbound(data)
    message.success('出库成功')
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
    outboundNumber: guid(),
    repairOrderType: '',
    outboundType: '',
    warehouseId: '',
    outboundDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    orderOutboundDetailList: []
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
  max-width: 900px;
  overflow: auto;
  padding: 14px;
  border: 1px dashed #ccc;
  .module-header {
    display: flex;
    gap: 20px;
    > div {
      min-width: 200px;
    }
  }
  .module-container {
    display: flex;
    gap: 20px;
    margin-bottom: 20px;
    .module-input {
      width: 200px;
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
