<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="100px"
      @submit.native.prevent
    >
      <el-form-item label="工单名称" prop="reason">
        <el-input
          v-model="queryParams.reason"
          placeholder="请输入工单名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工单编号" prop="processInstanceId">
        <el-input
          v-model="queryParams.processInstanceId"
          placeholder="请输入工单编号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="设备名称" prop="eqpId">
        <device-tree-select style="width: 240px" v-model:modelValue="queryParams.eqpId" />
      </el-form-item>
      <el-form-item label="提交时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="车间" prop="factoryTreeId" v-if="queryParams.processTypeKey !== 'other'">
        <factory-tree-select
          ref="treeSelect"
          v-model:modelValue="queryParams.factoryTreeId"
          @handleSelected="handleSelected"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="人员" prop="director">
        <el-select v-model="queryParams.director" clearable class="!w-240px" filterable>
          <el-option
            v-for="item in userOptions"
            :key="item.nickname"
            :label="item.nickname"
            :value="item.nickname"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="点检是否异常"
        prop="checkAbnormal"
        v-if="queryParams.processTypeKey === 'check'"
      >
        <el-select v-model="queryParams.checkAbnormal" clearable class="!w-240px">
          <el-option :key="true" label="是" :value="true" />
          <el-option :key="false" label="否" :value="false" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-if="queryParams.processTypeKey !== 'other'"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
        <el-button
          v-hasPermi="['bpm:process-instance:delete']"
          type="danger"
          plain
          @click="handleClose(multipleSelection?.map((item) => item.id))"
        >
          <Icon icon="ep:delete" class="mr-5px" /> 批量删除
        </el-button>
        <el-button
          type="primary"
          plain
          v-hasPermi="['bpm:process-instance:create']"
          @click="handleCreate"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 发起流程
        </el-button>
        <el-button type="primary" plain @click="handleDelayRecord(null)">
          <Icon icon="ep:search" class="mr-5px" /> 延期记录
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="40" fixed="left" />
      <el-table-column label="工单名称" align="center" prop="reason" min-width="200px" />
      <el-table-column
        label="设备编号"
        align="center"
        prop="eqps"
        width="200"
        :show-overflow-tooltip="true"
      >
        <template #default="scope">
          <Tags
            v-if="queryParams.processTypeKey === 'other' && scope.row.eqpCode"
            :values="[scope.row.eqpCode]"
            :maxCount="1"
          />
          <Tags v-else :values="scope.row.eqps?.map((item) => item.eqpCode)" :maxCount="3" />
        </template>
      </el-table-column>
      <el-table-column
        label="设备名称"
        align="center"
        prop="eqps"
        width="200"
        :show-overflow-tooltip="true"
      >
        <template #default="scope">
          <Tags
            v-if="queryParams.processTypeKey === 'other' && scope.row.eqpName"
            :values="[scope.row.eqpName]"
            :maxCount="1"
          />
          <Tags v-else :values="scope.row.eqps?.map((item) => item.eqpName)" :maxCount="3" />
        </template>
      </el-table-column>
      <el-table-column label="操作人" align="center" prop="acceptUser" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.acceptUser?.nickname">{{
            scope.row.acceptUser?.nickname
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="当前节点" align="center" prop="tasks" min-width="150px">
        <template #default="scope">
          <el-button type="primary" v-for="task in scope.row.tasks" :key="task.id" link>
            <span>{{ task.name }}</span>
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="任务状态" prop="wrapResult" min-width="100px">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.PROCESS_WRAPPER_STATUS" :value="scope.row.wrapResult" />
        </template>
      </el-table-column>
      <el-table-column
        v-if="queryParams.processTypeKey === 'repair'"
        label="故障原因"
        align="center"
        prop="errorReason"
        min-width="170px"
      />
      <el-table-column
        label="提交时间"
        align="center"
        prop="createTime"
        width="180"
        :formatter="dateFormatter"
      />
      <el-table-column
        label="工单编号"
        align="center"
        prop="processInstanceId"
        width="320px"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        v-if="queryParams.processTypeKey !== 'other'"
        label="关联工单"
        align="center"
        prop="relation.processInstanceId"
        :show-overflow-tooltip="true"
        width="250"
      >
        <template #default="scope">
          <el-button
            type="text"
            @click="handleTaskOrderNavigate(scope.row.relation?.processInstanceId)"
            >{{ scope.row.relation?.processInstanceId }}</el-button
          >
        </template>
      </el-table-column>
      <el-table-column
        label="拒绝/撤回理由"
        align="center"
        prop="withdrawReason"
        width="250px"
        :show-overflow-tooltip="true"
      />
      <!-- <el-table-column
        label="结束时间"
        align="center"
        prop="endTime"
        width="180"
        :formatter="dateFormatter"
      /> -->
      <el-table-column
        label="操作"
        align="center"
        :width="queryParams.processTypeKey == 'maintanence' ? 300 : 150"
        fixed="right"
      >
        <template #default="scope">
          <template v-if="queryParams.processTypeKey == 'maintanence'">
            <el-button link type="primary" @click="handleDelay(scope.row)"> 延期执行 </el-button>
            <el-button link type="primary" @click="handleDelayRecord(scope.row?.processInstanceId)">
              延期记录
            </el-button>
          </template>
          <el-button link type="primary" @click="handleDetail(scope.row)"> 工单详情 </el-button>
          <el-button
            v-hasPermi="['bpm:process-instance:delete']"
            link
            type="danger"
            @click="handleClose([scope.row.id])"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
  <DelayRecord ref="delayRecordRef" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { ElMessageBox } from 'element-plus'
import * as DeviceApi from '@/api/model/device'
import * as UserApi from '@/api/system/user'
import { isEmpty } from '@/utils/is'
import DelayRecord from './DelayRecord.vue'

defineOptions({ name: 'Completed' })

const props = defineProps({
  processType: Object
})

const emits = defineEmits(['getProcessCount'])

const router = useRouter() // 路由
const message = useMessage() // 消息弹窗

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  reason: '',
  processInstanceId: undefined,
  wrapResult: 1,
  bpmProcessTreeId: undefined,
  processTypeKey: undefined,
  createTime: undefined,
  factoryTreeId: undefined,
  factoryTreeIds: undefined,
  director: null,
  checkAbnormal: undefined,
  eqpId: undefined
})
const queryFormRef = ref() // 搜索的表单
const treeSelect = ref()
const exportLoading = ref(false) // 导出的加载中

const userOptions = ref<UserApi.UserVO[]>([]) // 用户列表

const multipleSelection = ref<any>([])
const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

const handleSelected = () => {
  queryParams.factoryTreeIds = treeSelect.value.getIdsById()
}

/** 查询列表 */
const getList = async () => {
  if (!queryParams.processTypeKey) return
  loading.value = true
  try {
    emits('getProcessCount', queryParams)
    const data = await DeviceApi.getProcessPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryParams.factoryTreeIds = undefined
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 发起流程操作 **/
const handleCreate = () => {
  router.push({
    name: 'BpmProcessInstanceCreate',
    query: {
      returnPath: '/device/process'
    }
  })
}

const delayRecordRef = ref()
const handleDelayRecord = (processInstanceId) => {
  delayRecordRef.value.open(processInstanceId)
}

const handleDelay = (row) => {
  router.push({
    name: 'BpmProcessInstanceCreate',
    query: {
      dictType: 'maintenance_plan_delay',
      processInstanceId: row.processInstanceId,
      returnPath: '/device/process'
    }
  })
}

/** 查看详情 */
const handleDetail = (row) => {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: row.processInstanceId,
      returnPath: '/device/process'
    }
  })
}

/** 取消按钮操作 */
const handleClose = async (idList) => {
  if (isEmpty(idList)) {
    message.warning('请选择工单')
    return
  }
  // 二次确认
  // const { value } = await ElMessageBox.prompt('请输入取消原因', '取消流程', {
  //   confirmButtonText: t('common.ok'),
  //   cancelButtonText: t('common.cancel'),
  //   inputPattern: /^[\s\S]*.*\S[\s\S]*$/, // 判断非空，且非空格
  //   inputErrorMessage: '取消原因不能为空'
  // })
  await message.delConfirm()
  const params = {
    idList,
    batchFlag: idList?.length > 1,
    processTypeKey: queryParams.processTypeKey
  }
  // 发起取消
  await DeviceApi.deleteProcess(params)
  message.success('删除成功')
  // 刷新列表
  await getList()
}

const processTypeMap = {
  check: '设备点检',
  repair: '设备维修',
  maintanence: '设备保养',
  other: '其他流程'
}

/** 导出按钮操作 */
const handleExport = async () => {
  if (!queryParams.bpmProcessTreeId) {
    message.warning('请先选择过程分类')
    return
  }
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await DeviceApi.exportProcess(queryParams)
    download.excel(data, `${processTypeMap[queryParams.processTypeKey]}任务单.xlsx`)
  } catch {
  } finally {
    exportLoading.value = false
  }
}

const handleTaskOrderNavigate = (taskOrderNumber) => {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: taskOrderNumber,
      returnPath: '/device/process'
    }
  })
}

/** 初始化 **/
onMounted(async () => {
  await getList()
  // 获得用户列表
  userOptions.value = await UserApi.getSimpleUserList()
})

onActivated(() => {
  getList()
})

watch(
  () => props.processType,
  (val) => {
    queryParams.bpmProcessTreeId = val?.bpmProcessTreeId
    queryParams.processTypeKey = val?.processTypeKey
    getList()
  }
)
</script>
<style lang="scss" scoped>
.process-container {
  display: flex;
  gap: 20px;
  .left {
    width: 220px;
  }
  .right {
    width: calc(100% - 240px);
  }
}
.tag-list {
  display: flex;
  gap: 5px;
}
</style>
