<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="流程名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入流程名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          v-hasPermi="['bpm:process-instance:create']"
          @click="handleCreate"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 发起流程
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column
        label="工单编号"
        align="center"
        prop="processInstanceId"
        width="200px"
        :show-overflow-tooltip="true"
      />
      <el-table-column label="工单名称" align="center" prop="name" width="170px" />
      <el-table-column label="流程分类" align="center" prop="processTreeId" width="130">
        <template #default="scope">
          <el-tag>{{ processTypeMap?.[scope.row.processTreeId]?.name }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="设备"
        align="center"
        prop="eqps"
        width="250"
        :show-overflow-tooltip="true"
      >
        <template #default="scope">
          <div class="tag-list">
            <el-tag v-for="eqp in scope.row.eqps" :key="eqp.eqpId">{{ eqp.eqpName }}</el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="当前审批任务" align="center" prop="tasks" width="150px">
        <template #default="scope">
          <el-button type="primary" v-for="task in scope.row.tasks" :key="task.id" link>
            <span>{{ task.name }}</span>
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="任务状态" prop="wrapResult">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.PROCESS_WRAPPER_STATUS" :value="scope.row.wrapResult" />
        </template>
      </el-table-column>
      <el-table-column
        label="提交时间"
        align="center"
        prop="createTime"
        width="180"
        :formatter="dateFormatter"
      />
      <!-- <el-table-column
        label="结束时间"
        align="center"
        prop="endTime"
        width="180"
        :formatter="dateFormatter"
      /> -->
      <el-table-column label="操作" align="center" width="250px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="handleDetail(scope.row)"> 工单详情 </el-button>
          <el-button link type="primary"> 接手 </el-button>
          <el-button link type="primary"> 完成 </el-button>
          <el-button link type="primary" v-if="scope.row.canDelegate"> 指派 </el-button>
          <el-button link type="primary"> 流转 </el-button>
          <el-button link type="danger" v-if="scope.row.canReject" @click="handleReject(scope.row)">
            拒绝
          </el-button>
          <el-button
            link
            type="danger"
            v-if="scope.row.result === 1"
            @click="handleClose(scope.row)"
          >
            关闭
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
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { ElMessageBox } from 'element-plus'
import * as DeviceApi from '@/api/model/device'

defineOptions({ name: 'Completed' })

const props = defineProps({
  processTypeMap: Object,
  processType: Object
})

const router = useRouter() // 路由
const message = useMessage() // 消息弹窗

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  wrapResult: 10,
  bpmProcessTreeId: undefined,
  type: undefined
})
const queryFormRef = ref() // 搜索的表单

/** 查询列表 */
const getList = async () => {
  if (!queryParams.type) return
  loading.value = true
  try {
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
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 发起流程操作 **/
const handleCreate = () => {
  router.push({
    name: 'BpmProcessInstanceCreate'
  })
}

/** 查看详情 */
const handleDetail = (row) => {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: row.id
    }
  })
}

const handleReject = async (row) => {
  await message.delConfirm()
  const params = { id: row.id, type: queryParams.type }
  // 发起取消
  // await DeviceApi.deleteProcess(params)
  message.success('拒绝成功')
  // 刷新列表
  await getList()
}

/** 取消按钮操作 */
const handleClose = async (row) => {
  // 二次确认
  // const { value } = await ElMessageBox.prompt('请输入取消原因', '取消流程', {
  //   confirmButtonText: t('common.ok'),
  //   cancelButtonText: t('common.cancel'),
  //   inputPattern: /^[\s\S]*.*\S[\s\S]*$/, // 判断非空，且非空格
  //   inputErrorMessage: '取消原因不能为空'
  // })
  await message.delConfirm()
  const params = { id: row.id, type: queryParams.type }
  // 发起取消
  await DeviceApi.deleteProcess(params)
  message.success('关闭成功')
  // 刷新列表
  await getList()
}

/** 初始化 **/
onMounted(async () => {
  await getList()
})

watch(
  () => props.processType,
  (val) => {
    queryParams.bpmProcessTreeId = val?.bpmProcessTreeId
    queryParams.type = val?.type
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
