<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
      style="display: flex; justify-content: space-between"
    >
      <div>
        <el-form-item v-if="type === '年'" label="年份" prop="belong">
          <el-select v-model="queryParams.belong" placeholder="请选择年份" style="width: 200px">
            <el-option
              v-for="(item, index) in belongList"
              :key="index"
              :value="item"
              :label="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="设备编号" prop="eqpId">
          <all-selectable-device-tree-select
            @handleChange="handleDeviceTreeChange"
            @handleClear="handleDeviceTreeClear"
            class="!w-240px"
          />
        </el-form-item>
      </div>
      <div class="btn">
        <el-select v-model="type" class="mr-5px" style="min-width: 100px">
          <el-option label="年" value="年" />
          <el-option label="月" value="月" />
        </el-select>
        <el-button @click="handleRefresh"><Icon icon="ep:refresh" class="mr-5px" /> 刷新</el-button>
        <el-button @click="handleApprove"
          ><Icon icon="ep:user" class="mr-5px" /> 发起审批</el-button
        >
        <el-button @click="handleRecord"><Icon icon="ep:list" class="mr-5px" /> 审批记录</el-button>
        <el-button @click="handleEdit"><Icon icon="ep:edit" class="mr-5px" /> 编辑</el-button>
        <el-button type="primary" plain @click="handleView">
          <Icon icon="ep:list" class="mr-5px" /> 列表视图
        </el-button>
      </div>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <div v-if="type === '年'" v-loading="loading">
      <div class="maintenance-number-list">
        <div class="number-item"
          ><div class="number day">{{ yearNumber.day }}</div
          >日度保养</div
        >
        <el-divider direction="vertical" />
        <div class="number-item"
          ><div class="number week">{{ yearNumber.week }}</div
          >周度保养</div
        >
        <el-divider direction="vertical" />
        <div class="number-item"
          ><div class="number month">{{ yearNumber.month }}</div
          >月度保养</div
        >
        <el-divider direction="vertical" />
        <div class="number-item"
          ><div class="number quarter">{{ yearNumber.quarter }}</div
          >季度保养</div
        >
        <el-divider direction="vertical" />
        <div class="number-item"
          ><div class="number halfYear">{{ yearNumber.halfYear }}</div
          >半年度保养</div
        >
        <el-divider direction="vertical" />
        <div class="number-item"
          ><div class="number year">{{ yearNumber.year }}</div
          >年度保养</div
        >
      </div>
      <div class="calendars">
        <div class="calendar" v-for="(item, index) in months" :key="item">
          <el-calendar v-model="months[index]">
            <template #date-cell="{ data }">
              <div class="date-box" @click="handleYearCalendarClick(dayjs(data.date))">
                <p :class="{ highlight: dates.includes(data.day), normal: true }">
                  {{ dayjs(data.date).date() }}
                </p>
                <div class="tags">
                  <div v-if="yearDates.day.includes(data.day)" class="day tag"></div>
                  <div v-if="yearDates.week.includes(data.day)" class="week tag"></div>
                  <div v-if="yearDates.month.includes(data.day)" class="month tag"></div>
                  <div v-if="yearDates.quarter.includes(data.day)" class="quarter tag"></div>
                  <div v-if="yearDates.halfYear.includes(data.day)" class="halfYear tag"></div>
                  <div v-if="yearDates.year.includes(data.day)" class="year tag"></div>
                </div>
              </div>
            </template>
          </el-calendar>
          <div class="month-number">{{ monthTotalNumber[index] }}</div>
        </div>
      </div>
    </div>
    <div v-else v-loading="detailLoading" class="month-detail">
      <div class="month-left">
        <el-calendar v-model="selectedMonth">
          <template #date-cell="{ data }">
            <div
              class="date-box"
              @click="handleMonthCalendarClick(dayjs(data.date).format('YYYY-MM-DD'))"
            >
              <p class="normal">
                {{ dayjs(data.date).date() }}
              </p>
              <div class="tags">
                <div v-if="detailDates.day.includes(data.day)" class="day tag"></div>
                <div v-if="detailDates.week.includes(data.day)" class="week tag"></div>
                <div v-if="detailDates.month.includes(data.day)" class="month tag"></div>
                <div v-if="detailDates.quarter.includes(data.day)" class="quarter tag"></div>
                <div v-if="detailDates.halfYear.includes(data.day)" class="halfYear tag"></div>
                <div v-if="detailDates.year.includes(data.day)" class="year tag"></div>
              </div>
              <div
                v-if="selectedDay === dayjs(data.date).format('YYYY-MM-DD')"
                class="del"
                @click.stop="handleMonthCalendarDelete"
              >
                <el-icon><CircleCloseFilled /></el-icon>
              </div>
              <div
                v-if="selectedDay === dayjs(data.date).format('YYYY-MM-DD')"
                class="line-container"
              >
                <div class="line"></div>
              </div>
            </div>
          </template>
        </el-calendar>
        <div class="number-list">
          <div class="number-item"
            ><div class="number day">{{ monthNumber.day }}</div
            >日度保养</div
          >
          <div class="number-item"
            ><div class="number week">{{ monthNumber.week }}</div
            >周度保养</div
          >
          <div class="number-item"
            ><div class="number month">{{ monthNumber.month }}</div
            >月度保养</div
          >
          <el-divider direction="vertical" />
          <div class="number-item"
            ><div class="number quarter">{{ monthNumber.quarter }}</div
            >季度保养</div
          >
          <el-divider direction="vertical" />
          <div class="number-item"
            ><div class="number halfYear">{{ monthNumber.halfYear }}</div
            >半年度保养</div
          >
          <el-divider direction="vertical" />
          <div class="number-item"
            ><div class="number year">{{ monthNumber.year }}</div
            >年度保养</div
          >
        </div>
      </div>
      <ContentWrap class="month-right">
        <el-table :data="currentList" height="550" :row-style="rowStyle">
          <el-table-column
            label="设备编号"
            align="center"
            prop="eqpNumber"
            width="120"
            fixed="left"
          />
          <el-table-column label="设备名称" align="center" prop="eqpName" width="120" />
          <el-table-column label="设备类型" align="center" prop="category" width="150" />
          <el-table-column label="保养类型" align="center" prop="type" width="120" />
          <el-table-column label="保养状态" align="center" prop="status" width="100">
            <template #default="scope">
              <dict-tag :type="DICT_TYPE.MAINTENANCE_STATUS" :value="scope.row.status" />
            </template>
          </el-table-column>
          <el-table-column label="审批状态" align="center" prop="status" width="100">
            <template #default="scope">
              <dict-tag
                :type="DICT_TYPE.MAINTENANCE_APPROVAL_STATUS"
                :value="scope.row.approvalStatus"
              />
            </template>
          </el-table-column>
          <el-table-column label="保养归属" align="center" prop="belong" width="120" />
          <el-table-column
            label="计划时间"
            align="center"
            prop="planTime"
            width="180"
            :formatter="dateFormatter3"
          />
          <el-table-column
            label="排期时间"
            align="center"
            prop="scheduleTime"
            width="180"
            :formatter="dateFormatter2"
          />
          <el-table-column
            label="实际完成时间"
            align="center"
            prop="actualCompleteTime"
            width="180"
            :formatter="dateFormatter"
          />
          <el-table-column label="保养单号" align="center" prop="processInstances" width="330">
            <template #default="scope">
              <el-button
                v-if="scope.row.status === 0 && scope.row.scheduleTime"
                type="primary"
                link
                @click="handleStartMaintenance(scope.row.id)"
                >开始保养</el-button
              >
              <Tags
                v-else
                :values="scope.row.processInstances?.map((item) => item.processInstanceId)"
                :maxCount="1"
                @handleClick="handleTaskOrderNavigate"
              />
            </template>
          </el-table-column>
          <el-table-column label="备注" align="center" prop="comment" />
        </el-table>
        <div class="pagination">
          <el-pagination
            layout="total, sizes, prev, pager, next"
            :total="total"
            v-model:current-page="pageParams.pageNo"
            v-model:page-size="pageParams.pageSize"
            :page-sizes="[15, 30, 50, 100]"
            @change="handlePageChange"
          />
        </div>
      </ContentWrap>
    </div>
  </ContentWrap>
  <RecordForm ref="recordFormRef" />
  <ApproveForm ref="approveFormRef" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter, dateFormatter2, dateFormatter3 } from '@/utils/formatTime'
import download from '@/utils/download'
import * as MaintenanceApi from '@/api/model/maintenance'
import { exportMaintenancePlanTemplate } from '@/api/model/maintenance'
import dayjs, { Dayjs } from 'dayjs'
import ApproveForm from './ApproveForm.vue'
import RecordForm from './RecordForm.vue'

const router = useRouter() // 路由对象

defineOptions({ name: 'DeviceMaintenance' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const queryParams = reactive({
  belong: dayjs().year() + '年',
  eqpId: undefined,
  treeIds: undefined
})
const type = ref('年')

const selectedMonth = ref(dayjs())
const selectedDay = ref()

const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const yearNumber = ref({
  day: 0,
  week: 0,
  month: 0,
  quarter: 0,
  halfYear: 0,
  year: 0
})
const monthTotalNumber = ref(Array.from({ length: 12 }).fill(0))

const dates = ref<any[]>([])
const belongList = ref<any[]>([])

const months = computed(() =>
  Array.from({ length: 12 }, (val, index) => {
    return dayjs()
      .year(Number(queryParams.belong.substring(0, 4)))
      .month(index)
  })
)

const yearDates = ref<any>({
  day: [],
  week: [],
  month: [],
  quarter: [],
  halfYear: [],
  year: []
})

/** 查询保养计划列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await MaintenanceApi.getMaintenancePlanList(queryParams)

    let yearDatesTemp = {
      day: new Set(),
      week: new Set(),
      month: new Set(),
      quarter: new Set(),
      halfYear: new Set(),
      year: new Set()
    }

    let set = new Set()
    let number = {
      day: 0,
      week: 0,
      month: 0,
      quarter: 0,
      halfYear: 0,
      year: 0
    }
    let totalNumber: number[] = Array.from<number>({ length: 12 }).fill(0)
    data
      ?.filter((item) => item.scheduleTime)
      .forEach((item) => {
        let date = dayjs(item.scheduleTime)
        let dateFormat = date.format('YYYY-MM-DD')
        set.add(dateFormat)

        if (item.type === '日度保养') {
          number.day += 1
          yearDatesTemp.day.add(dateFormat)
        }
        if (item.type === '周度保养') {
          number.week += 1
          yearDatesTemp.week.add(dateFormat)
        }
        if (item.type === '月度保养') {
          number.month += 1
          yearDatesTemp.month.add(dateFormat)
        }
        if (item.type === '季度保养') {
          number.quarter += 1
          yearDatesTemp.quarter.add(dateFormat)
        }
        if (item.type === '半年度保养') {
          number.halfYear += 1
          yearDatesTemp.halfYear.add(dateFormat)
        }
        if (item.type === '年度保养') {
          number.year += 1
          yearDatesTemp.year.add(dateFormat)
        }

        totalNumber[date.month()] += 1
      })
    dates.value = Array.from(set)
    yearDates.value = {
      day: Array.from(yearDatesTemp.day),
      week: Array.from(yearDatesTemp.week),
      month: Array.from(yearDatesTemp.month),
      quarter: Array.from(yearDatesTemp.quarter),
      halfYear: Array.from(yearDatesTemp.halfYear),
      year: Array.from(yearDatesTemp.year)
    }
    yearNumber.value = number
    monthTotalNumber.value = totalNumber
  } finally {
    loading.value = false
  }
}

const handleRefresh = () => {
  getList()
  getDetailList()
}

const approveFormRef = ref()
const handleApprove = () => {
  approveFormRef.value.open()
}

const recordFormRef = ref()
const handleRecord = () => {
  recordFormRef.value.open()
}

const handleEdit = () => {
  router.push({
    path: '/device/maintenance-edit'
  })
}

const handleView = () => {
  router.push({
    path: '/device/maintenance'
  })
}

const handleDeviceTreeChange = ({ eqpId, treeIds }) => {
  queryParams.eqpId = eqpId
  queryParams.treeIds = treeIds
}

const handleDeviceTreeClear = () => {
  queryParams.eqpId = undefined
  queryParams.treeIds = undefined
}

const detailLoading = ref(true)
const detailList = ref<any[]>([])
const currentList = ref<any[]>([])
const originalMonthList = ref<any[]>([])

const monthNumber = ref({
  day: 0,
  week: 0,
  month: 0,
  quarter: 0,
  halfYear: 0,
  year: 0
})

const detailDates = ref<any>({
  day: [],
  week: [],
  month: [],
  quarter: [],
  halfYear: [],
  year: []
})

const currentMonth = computed(() => dayjs(selectedMonth.value).format('YYYY-MM'))

const total = ref(100) // 列表的总页数
const pageParams = reactive({
  pageNo: 1,
  pageSize: 15
})
const handlePageChange = () => {
  currentList.value = detailList.value.slice(
    (pageParams.pageNo - 1) * pageParams.pageSize,
    pageParams.pageNo * pageParams.pageSize
  )
}

const getDetailList = async () => {
  detailLoading.value = true
  try {
    const data = await MaintenanceApi.getMaintenancePlanList(queryParams)
    let monthList = data.filter(
      (item) => dayjs(item.scheduleTime).format('YYYY-MM') === currentMonth.value
    )
    let dates = {
      day: new Set(),
      week: new Set(),
      month: new Set(),
      quarter: new Set(),
      halfYear: new Set(),
      year: new Set()
    }
    let number = {
      day: 0,
      week: 0,
      month: 0,
      quarter: 0,
      halfYear: 0,
      year: 0
    }

    monthList.forEach((item) => {
      let date = dayjs(item.scheduleTime).format('YYYY-MM-DD')
      if (item.type === '日度保养') {
        number.day += 1
        dates.day.add(date)
      }
      if (item.type === '周度保养') {
        number.week += 1
        dates.week.add(date)
      }
      if (item.type === '月度保养') {
        number.month += 1
        dates.month.add(date)
      }
      if (item.type === '季度保养') {
        number.quarter += 1
        dates.quarter.add(date)
      }
      if (item.type === '半年度保养') {
        number.halfYear += 1
        dates.halfYear.add(date)
      }
      if (item.type === '年度保养') {
        number.year += 1
        dates.year.add(date)
      }
    })

    detailDates.value = {
      day: Array.from(dates.day),
      week: Array.from(dates.week),
      month: Array.from(dates.month),
      quarter: Array.from(dates.quarter),
      halfYear: Array.from(dates.halfYear),
      year: Array.from(dates.year)
    }
    monthNumber.value = number
    detailList.value = monthList
    originalMonthList.value = monthList

    total.value = detailList.value.length
    pageParams.pageNo = 1
    handlePageChange()
  } finally {
    detailLoading.value = false
  }
}

const getDayList = () => {
  detailList.value = selectedDay.value
    ? originalMonthList.value.filter(
        (item) => dayjs(item.scheduleTime).format('YYYY-MM-DD') === selectedDay.value
      )
    : originalMonthList.value
  total.value = detailList.value.length
  pageParams.pageNo = 1
  handlePageChange()
}

const handleStartMaintenance = async (id) => {
  await message.confirm('请确认是否开始保养?', '开始保养')
  await MaintenanceApi.startMaintenance({ id })
  message.success('保养已开始')
  await getDetailList()
}

const handleTaskOrderNavigate = (taskOrderNumber) => {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: taskOrderNumber
    }
  })
}

let callback = new Function()

const handleYearCalendarClick = (date) => {
  type.value = '月'
  selectedMonth.value = date
  callback = () => {
    selectedDay.value = date.format('YYYY-MM-DD')
  }
}

const handleMonthCalendarClick = (val) => {
  selectedDay.value = val
}

const handleMonthCalendarDelete = () => {
  selectedDay.value = undefined
}

const rowStyle = ({ row }) => {
  const diff = (row.scheduleTime || 0) - dayjs().valueOf()
  if (diff < 0) return {}
  else if (diff <= 3 * 24 * 60 * 60 * 1000) {
    return { color: 'red' }
  } else if (diff <= 7 * 24 * 60 * 60 * 1000) {
    return { color: '#E6A23C' }
  } else return {}
}

onMounted(async () => {
  belongList.value = await MaintenanceApi.getMaintenanceBelong({})
})

watch(
  queryParams,
  () => {
    getList()
    getDetailList()
  },
  {
    immediate: true
  }
)

watch(
  currentMonth,
  async () => {
    selectedDay.value = undefined
    await getDetailList()
    callback?.()
    callback = new Function()
  },
  {
    immediate: true
  }
)

watch(selectedDay, () => {
  getDayList()
})
</script>
<style lang="scss" scoped>
.btn {
  display: flex;
  justify-content: flex-end;
}

.calendars {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(3, 1fr);
  .calendar {
    position: relative;
    border: 1px solid rgba(0, 0, 0, 0.15);
    border-radius: 5px;
    .month-number {
      position: absolute;
      top: 8px;
      right: 20px;
      width: 40px;
      background: rgb(210, 210, 210);
      padding: 4px;
      color: white;
      text-align: center;
      border-radius: 8px;
    }
  }
  ::v-deep .el-calendar__button-group {
    display: none;
  }
}

.highlight {
  color: rgb(64, 158, 255);
}
.normal {
  text-align: center;
}

.maintenance-number-list {
  display: flex;
  align-items: center;
  width: 100%;
  justify-content: end;
  margin-bottom: 20px;
  .number {
    color: white;
    width: 100px;
    text-align: center;
    border-radius: 5px;
    padding: 3px 0px;
  }
}

.month-detail {
  display: flex;
  gap: 10px;
  .month-left {
    width: 40%;
    .tags {
      position: absolute;
      display: flex;
      flex-direction: column;
      gap: 3px;
      top: 0px;
      right: 0px;
      .tag {
        width: 10px;
        height: 10px;
        border-radius: 2px;
      }
    }
    .del {
      position: absolute;
      right: -5px;
      top: -20px;
      color: rgb(64, 158, 255);
      z-index: 999;
    }
    .line-container {
      position: absolute;
      bottom: 20px;
      width: 100%;
      display: flex;
      justify-content: center;
      .line {
        z-index: 999;
        height: 5px;
        width: 80%;
        background-color: rgb(64, 158, 255);
        border-radius: 3px;
      }
    }
  }
  .month-right {
    width: calc(60% - 10px);
    .pagination {
      width: 100%;
      display: flex;
      justify-content: end;
      margin-top: 10px;
    }
  }
}

.date-box {
  width: 100%;
  height: 100%;
  position: relative;
  .tags {
    position: absolute;
    display: flex;
    flex-direction: column;
    gap: 3px;
    top: 0px;
    right: -5px;
    .tag {
      width: 10px;
      height: 10px;
      border-radius: 2px;
    }
  }
}

.day {
  background-color: rgb(255, 96, 96);
}

.week {
  background-color: rgb(65, 65, 255);
}

.month {
  background-color: rgb(51, 153, 15);
}

.quarter {
  background-color: rgb(245, 154, 35);
}

.halfYear {
  background-color: rgb(0, 118, 192);
}

.year {
  background-color: rgb(133, 11, 130);
}

::v-deep .is-selected {
  background-color: white !important;
}

::v-deep .is-today {
  color: black !important;
}

.btn {
  min-width: 380px;
}

.number-list {
  display: flex;
  width: 100%;
  justify-content: center;
}

.number-item {
  display: flex;
  align-items: center;
  gap: 10px;
  .number {
    color: white;
    width: 50px;
    text-align: center;
    border-radius: 5px;
    padding: 3px 0px;
  }
}
</style>
