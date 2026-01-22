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
        <el-button @click="handleExport"><Icon icon="ep:download" class="mr-5px" /> 导出</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <div class="check-title" style="margin-bottom: 10px">设备点检表</div>
    <div class="check-device" v-show="queryParams.eqpId">
      <div>设备名：{{ queryParams.eqpName }}</div>
      <div>设备编码：{{ queryParams.eqpCode }}</div>
      <div>工序名：{{ queryParams.treeName }}</div>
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
import * as ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import * as FactoryApi from '@/api/model/factory'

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
  abnormalRecord: '',
  checkData: [],
  checkUser: {},
  confirmUser: {}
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
    formData.value.checkData = checkData
    formData.value.checkUser = data?.formData?.checkUser || {}
    formData.value.confirmUser = data?.formData?.confirmUser || {}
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
  queryParams.treeName = findTreeNodeById(eqpTree.value, data.treeId)?.name
  handleQuery()
}

const handleMonthChange = () => {
  days.value = dayjs(queryParams.month).daysInMonth()
  handleQuery()
}

const handleExport = async () => {
  if (!queryParams.eqpId) return message.warning('请选择设备')
  if (!queryParams.month) return message.warning('请选择点检日期')

  try {
    // 读取模板文件
    const response = await fetch('/excelTemplate/deviceCheckRecord.xlsx')
    const data = await response.arrayBuffer()

    // 解析Excel模板
    const workbook = new ExcelJS.Workbook()
    await workbook.xlsx.load(data) //读取buffer
    const worksheet = workbook.getWorksheet(1) //读取第一张表

    worksheet!.unMergeCells('A4:AI10')

    // 填充数据
    const rowDatas: any[] = []
    formData.value.checkData?.forEach((row, index) => {
      const rowData = [row.no, row.item, row.standard, row.method]
      for (let i = 1; i <= days.value; i++) {
        if (row.itemValue) {
          const itemValue = row.itemValue[i]
          if (itemValue) {
            let result = ''
            if (itemValue.result == '1') {
              result = '√ ' + (itemValue.value || '')
            } else if (itemValue.result == '2') {
              result = '× ' + (itemValue.value || '')
            } else {
              result = itemValue.value || ''
            }
            rowData.push(result)
          } else {
            rowData.push('')
          }
        } else {
          rowData.push('')
        }
      }
      rowDatas.push(rowData)
    })

    // 保存原始第3行的样式，用于后续复制
    const styleSourceRow = worksheet!.getRow(3)

    // 插入新数据行
    worksheet!.spliceRows(4, 0, ...rowDatas)

    // 复制样式到新插入的行和单元格
    formData.value.checkData?.forEach((row, index) => {
      const newRow = worksheet!.getRow(index + 4)
      // 复制单元格级样式
      styleSourceRow.eachCell((sourceCell, colNumber) => {
        const newCell = newRow.getCell(colNumber)
        // 复制单元格样式
        if (sourceCell.style) {
          newCell.style = { ...sourceCell.style }
        }
        // 复制单元格边框
        if (sourceCell.border) {
          newCell.border = { ...sourceCell.border }
        }
        // 复制单元格填充
        if (sourceCell.fill) {
          newCell.fill = { ...sourceCell.fill }
        }
        // 复制单元格字体
        if (sourceCell.font) {
          newCell.font = { ...sourceCell.font }
        }
        // 复制单元格对齐方式
        if (sourceCell.alignment) {
          newCell.alignment = { ...sourceCell.alignment }
        }
      })

      // 提交行修改
      newRow.commit()
    })

    // 填充标题信息
    let titleEqpCell = worksheet!.getCell('M1')
    titleEqpCell.value = queryParams.eqpName
    let titleDateCell = worksheet!.getCell('P1')
    titleDateCell.value = `设备点检表（${dayjs(queryParams.month).format('YYYY年MM月')}）`
    let treeCell = worksheet!.getCell('K2')
    treeCell.value = `工序名：${queryParams.treeName}`
    let eqpNameCell = worksheet!.getCell('B2')
    eqpNameCell.value = queryParams.eqpName
    let eqpCodeCell = worksheet!.getCell('F2')
    eqpCodeCell.value = queryParams.eqpCode

    // 计算行号，考虑插入的行数
    const insertedRowCount = formData.value.checkData.length
    const checkRow = 4 + insertedRowCount // 点检确认行
    const confirmRow = checkRow + 1 // 班长确认行
    const abnormalRecordRow = confirmRow + 1 // 异常记录行
    const checkResultRow = abnormalRecordRow + 4 // 点检结果行

    // 填充异常记录
    let abnormalRecordCell = worksheet!.getCell(abnormalRecordRow, 1)
    abnormalRecordCell.value = `异常记录：${formData.value.abnormalRecord || '暂无'}`

    // 填充点检确认和班长确认数据
    for (let i = 1; i <= days.value; i++) {
      let checkCell = worksheet!.getCell(checkRow, i + 4)
      checkCell.value = formData.value.checkUser[i] || ''
      let confirmCell = worksheet!.getCell(confirmRow, i + 4)
      confirmCell.value = formData.value.confirmUser[i] || ''
    }

    // 设置点检确认和班长确认的标题
    worksheet!.getCell(checkRow, 1).value = '点检确认'
    worksheet!.getCell(checkRow, 3).value = '点检人'
    worksheet!.getCell(confirmRow, 3).value = '班长确认'

    // 合并单元格
    // 合并点检确认和班长确认的序号和项目列
    worksheet!.mergeCells(checkRow, 1, confirmRow, 2)
    // 合并点检确认的基准和方法列
    worksheet!.mergeCells(checkRow, 3, checkRow, 4)
    // 合并班长确认的基准和方法列
    worksheet!.mergeCells(confirmRow, 3, confirmRow, 4)

    // 设置合并单元格
    worksheet!.mergeCells(abnormalRecordRow, 1, abnormalRecordRow + 3, 35)
    worksheet!.mergeCells(checkResultRow, 1, checkResultRow, 35)

    await workbook.xlsx.writeBuffer().then(async (buffer) => {
      let blob = new Blob([buffer], { type: 'application/octet-stream' })
      saveAs(
        blob,
        `${queryParams.eqpName || '设备'}点检表_${dayjs(queryParams.month).format('YYYY-MM')}.xlsx`
      )
    })

    message.success('导出成功')
  } catch (error) {
    message.error('导出失败')
    console.error('导出失败:', error)
  }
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

const findTreeNodeById = (treeData, targetId) => {
  if (!treeData || !Array.isArray(treeData)) {
    return null
  }

  for (const node of treeData) {
    // 如果当前节点ID匹配目标ID，返回该节点
    if (node.id === targetId) {
      return node
    }

    // 如果当前节点有子节点，递归搜索
    if (node.childrenTrees && Array.isArray(node.childrenTrees)) {
      const foundInChildren = findTreeNodeById(node.childrenTrees, targetId)
      if (foundInChildren) {
        return foundInChildren
      }
    }
  }

  // 没有找到匹配的节点
  return null
}

const eqpTree = ref([])
onMounted(async () => {
  eqpTree.value = await FactoryApi.getEqpTree(1)
})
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
  :deep(.is-horizontal) {
    height: 10px;
  }
  :deep(.is-horizontal .el-scrollbar__thumb) {
    height: 10px !important;
    display: block;
    background-color: green !important;
  }
  :deep(.is-vertical) {
    width: 10px;
  }
  :deep(.is-vertical .el-scrollbar__thumb) {
    width: 10px !important;
    display: block;
    background-color: green !important;
  }
}
</style>