<template>
  <ContentWrap>
    <div class="status-tabs">
      <el-tabs v-model="queryParams.wrapResult" @tab-change="getList">
        <el-tab-pane :label="`待确认 (${countMap[0]})`" name="0"> </el-tab-pane>
        <el-tab-pane :label="`处理中 (${countMap[1]})`" name="1"> </el-tab-pane>
        <el-tab-pane :label="`已完成 (${countMap[10]})`" name="10"> </el-tab-pane>
      </el-tabs>
      <el-button
        v-hasPermi="['bpm:process-instance:repairRequest']"
        class="repair-btn"
        type="primary"
        @click="handleRepair"
        size="large"
      >
        <Icon icon="fa-solid:tools" />
        <span style="margin-left: 5px">报修</span>
      </el-button>
    </div>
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
        <el-form-item label="设备名称" prop="eqpIds">
          <device-tree-select-virtual
            style="width: 420px"
            v-model:modelValue="queryParams.eqpIds"
            :selectKey="true"
            :multiple="true"
            :checkable="true"
          />
        </el-form-item>
        <el-form-item>
          <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
          <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
          <el-button type="success" plain @click="handleExport" :loading="exportLoading">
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
            <Tags :values="scope.row.eqps?.map((item) => item.eqpCode)" :maxCount="3" />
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
            <Tags :values="scope.row.eqps?.map((item) => item.eqpName)" :maxCount="3" />
          </template>
        </el-table-column>
        <el-table-column label="当前节点" align="center" prop="tasks" min-width="150px">
          <template #default="scope">
            <el-button type="primary" v-for="task in scope.row.tasks" :key="task.id" link>
              <span>{{ task.name }}</span>
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="操作人" align="center" prop="acceptUser" min-width="100px">
          <template #default="scope">
            <el-tag v-if="scope.row.acceptUser?.nickname">{{
              scope.row.acceptUser?.nickname
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="任务状态" prop="wrapResult" min-width="100px">
          <template #default="scope">
            <dict-tag :type="DICT_TYPE.PROCESS_WRAPPER_STATUS" :value="scope.row.wrapResult" />
          </template>
        </el-table-column>
        <el-table-column
          label="提交人"
          align="center"
          prop="creatorUser.nickname"
          min-width="150px"
        />
        <el-table-column
          label="提交时间"
          align="center"
          prop="createTime"
          width="180"
          :formatter="dateFormatter"
        />
        <el-table-column
          label="完成时间"
          align="center"
          prop="endTime"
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
        <el-table-column label="操作" align="center" width="150" fixed="right">
          <template #default="scope">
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
    <ReportRepair ref="reportRepairRef" @success="getList" />
  </ContentWrap>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { dayjs, ElMessageBox } from 'element-plus'
import * as DeviceApi from '@/api/model/device'
import * as UserApi from '@/api/system/user'
import { isEmpty } from '@/utils/is'
import { throttle } from 'lodash-es'
import ReportRepair from './ReportRepair.vue'

defineOptions({ name: 'MesProcess' })

const router = useRouter() // 路由
const message = useMessage() // 消息弹窗

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  wrapResult: '0',
  processTypeKey: 'check',
  eqpIds: [],
  reason: ''
})
const queryFormRef = ref() // 搜索的表单
const treeSelect = ref()
const exportLoading = ref(false) // 导出的加载中

const userOptions = ref<UserApi.UserVO[]>([]) // 用户列表

const countMap = ref({
  0: 0,
  1: 0,
  10: 0
})

const getProcessCount = throttle(
  () => {
    DeviceApi.getProcessCount({ processTypeKey: queryParams.processTypeKey }).then((data) => {
      data?.forEach((item) => {
        countMap.value[item.id] = item.count
      })
    })
  },
  100,
  { trailing: false }
)

const multipleSelection = ref<any>([])
const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    getProcessCount()
    const data = await DeviceApi.getProcessPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

defineExpose({
  getList
})

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 查看详情 */
const handleDetail = (row) => {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: row.processInstanceId,
      returnPath: '/device/mesProcess'
    }
  })
}

/** 取消按钮操作 */
const handleClose = async (idList) => {
  if (isEmpty(idList)) {
    message.warning('请选择工单')
    return
  }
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

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await DeviceApi.exportProcess(queryParams)
    download.excel(data, `设备点检任务单_${dayjs().format('YYYY-MM-DD_HH_mm_ss')}.xlsx`)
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
      returnPath: '/device/mesProcess'
    }
  })
}

const reportRepairRef = ref()

const handleRepair = () => {
  reportRepairRef.value.open()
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
.status-tabs {
  position: relative;
  .repair-btn {
    position: absolute;
    top: -5px;
    right: 0px;
  }
}
</style>
