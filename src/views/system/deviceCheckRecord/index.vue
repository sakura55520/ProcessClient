<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="100px"
    >
      <el-form-item label="设备名称" prop="eqpId">
        <device-tree-select
          v-model:modelValue="queryParams.eqpId"
          class="!w-240px"
          @handleChange="handleDeviceTreeChange"
        />
      </el-form-item>
      <el-form-item label="点检日期" prop="month">
        <el-date-picker
          v-model="queryParams.month"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="month"
          class="!w-240px"
          @change="handleMonthChange"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <div class="check-title" style="margin-bottom: 10px">设备点检表</div>
    <div class="check-device" v-show="queryParams.eqpId">
      <div>设备名：{{ queryParams.eqpName }}</div>
      <div>设备编码：{{ queryParams.eqpCode }}</div>
    </div>
    <el-table
      class="check-table"
      v-loading="loading"
      :data="formData.tableData"
      max-height="500px"
      border
      :span-method="spanMethod"
      scrollbar-always-on
    >
      <el-table-column label="序号" align="center" prop="no" width="80" fixed="left" />
      <el-table-column label="项目" align="center" prop="item" min-width="100" fixed="left" />
      <el-table-column label="基准" align="center" prop="standard" min-width="100" fixed="left" />
      <el-table-column label="方法" align="center" prop="method" min-width="100" fixed="left" />
      <el-table-column
        v-for="(item, index) in Array.from({ length: days })"
        :key="index"
        :label="index + 1"
        align="center"
        width="100"
      >
        <template #default="scope">
          <div v-if="scope.row.itemValue">
            <div class="flex items-center justify-center">
              <Icon
                v-if="scope.row.itemValue[index + 1]?.result == '1'"
                icon="ep:check"
                style="color: green"
              />
              <Icon
                v-if="scope.row.itemValue[index + 1]?.result == '2'"
                icon="ep:close"
                style="color: #f56c6c"
              />
              <div style="margin-left: 5px">{{ scope.row.itemValue[index + 1]?.value }}</div>
            </div>
          </div>
          <div v-if="scope.row.userValue">
            {{ scope.row.userValue[index + 1] }}
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div style="margin-top: 10px">
      <div>异常记录：</div>
      <div>{{ formData.abnormalRecord || '暂无' }}</div>
    </div>
    <div class="flex items-center" style="margin-top: 10px">
      <div> 点检结果： </div>
      <div class="flex items-center">
        <Icon icon="ep:check" style="color: green" />良好
        <Icon
          icon="ep:close"
          style="margin-left: 20px; color: #f56c6c"
        />立即改善：有异常的记录数据，数据超出点检范围及时通知工程师处理。
      </div>
    </div>
  </ContentWrap>

  <!-- 表单弹窗：详情 -->
</template>
<script lang="ts" setup>
import * as DeviceCheckRecord from '@/api/system/deviceCheckRecord'
import * as DeviceApi from '@/api/model/device'
import dayjs from 'dayjs'

defineOptions({ name: 'DeviceCheckRecord' })

const message = useMessage() // 消息弹窗

const loading = ref(false) // 列表的加载中
const queryParams = reactive<any>({
  eqpId: undefined,
  eqpCode: undefined,
  eqpName: undefined,
  month: dayjs().format('YYYY-MM-DD HH:mm:ss')
})
const queryFormRef = ref() // 搜索的表单
const days = ref<number>(dayjs().daysInMonth())
const formData = ref<any>({
  tableData: [],
  abnormalRecord: ''
})

/** 搜索按钮操作 */
const handleQuery = async () => {
  if (!queryParams.eqpId) return message.warning('请选择设备')
  if (!queryParams.month) return message.warning('请选择点检日期')
  loading.value = true
  try {
    const data = await DeviceCheckRecord.getDeviceCheckRecord(queryParams)
    const checkData = (data?.items || []).map((item, index) => {
      return {
        no: index + 1,
        ...item
      }
    })
    const checkUser = {
      no: '点检确认',
      item: '点检确认',
      standard: '点检人',
      method: '点检人',
      userValue: data?.formData?.checkUser || {}
    }
    const confirmUser = {
      no: '点检确认',
      item: '点检确认',
      standard: '班长确认',
      method: '班长确认',
      userValue: data?.formData?.confirmUser || {}
    }
    formData.value.tableData = [...checkData, checkUser, confirmUser]
    formData.value.abnormalRecord = data?.abnormalRecord
  } finally {
    loading.value = false
  }
}

const handleDeviceTreeChange = async (eqpId) => {
  if (!eqpId) {
    queryParams.eqpName = null
    queryParams.eqpCode = null
    return
  }
  const data = await DeviceApi.getDevice(eqpId)
  queryParams.eqpName = data.eqpName
  queryParams.eqpCode = data.eqpNumber
  handleQuery()
}

const handleMonthChange = () => {
  days.value = dayjs(queryParams.month).daysInMonth()
  handleQuery()
}

const spanMethod = ({ row, column, rowIndex, columnIndex }) => {
  const length = formData.value.tableData?.length || 0
  let checkUserIndex = length - 2
  let confirmUserIndex = length - 1
  if (rowIndex == checkUserIndex) {
    if (columnIndex == 0) {
      return {
        rowspan: 2,
        colspan: 2
      }
    }
    if (columnIndex == 1) {
      return {
        rowspan: 0,
        colspan: 0
      }
    }
    if (columnIndex == 2) {
      return {
        rowspan: 1,
        colspan: 2
      }
    }
    if (columnIndex == 3) {
      return {
        rowspan: 1,
        colspan: 0
      }
    }
  }
  if (rowIndex == confirmUserIndex) {
    if (columnIndex == 0) {
      return {
        rowspan: 0,
        colspan: 0
      }
    }
    if (columnIndex == 1) {
      return {
        rowspan: 0,
        colspan: 0
      }
    }
    if (columnIndex == 2) {
      return {
        rowspan: 1,
        colspan: 2
      }
    }
    if (columnIndex == 3) {
      return {
        rowspan: 1,
        colspan: 0
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.check-device {
  display: flex;
  gap: 30px;
  margin-bottom: 10px;
}

.check-title {
  font-size: 24px;
  font-weight: bold;
  text-align: center;
}

.check-table {
  :deep(.is-horizontal){
    height: 10px;
  }
  :deep(.is-horizontal .el-scrollbar__thumb){
    height: 10px !important;
    display: block;
    background-color: green !important;
  }
  :deep(.is-vertical){
    width: 10px;
  }
  :deep(.is-vertical .el-scrollbar__thumb){
    width: 10px !important;
    display: block;
    background-color: green !important;
  }
}
</style>