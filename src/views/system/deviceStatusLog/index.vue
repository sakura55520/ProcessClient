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
      <el-form-item label="设备编号" prop="eqpId">
        <device-tree-select v-model:modelValue="queryParams.eqpId" class="!w-240px" />
      </el-form-item>
      <el-form-item label="变更前状态名" prop="statusBeforeName">
        <el-select
          v-model="queryParams.statusBeforeName"
          placeholder="请选择状态"
          clearable
          class="!w-180px"
        >
          <el-option v-for="item in statusList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="变更后状态名" prop="statusAfterName">
        <el-select
          v-model="queryParams.statusAfterName"
          placeholder="请选择状态"
          clearable
          class="!w-180px"
        >
          <el-option v-for="item in statusList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="变更人" prop="creator">
        <el-select v-model="queryParams.creator" clearable class="!w-180px" filterable>
          <el-option
            v-for="item in userOptions"
            :key="item.id"
            :label="item.nickname"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="变更时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="设备名" align="center" prop="eqpName" min-width="120" />
      <el-table-column label="设备类别" align="center" prop="category" min-width="120" />
      <el-table-column
        label="变更前状态名"
        align="center"
        prop="statusBeforeName"
        min-width="120"
      />
      <el-table-column label="变更后状态名" align="center" prop="statusAfterName" min-width="120" />
      <el-table-column
        label="变更人"
        align="center"
        prop="creator"
        width="100"
        :formatter="(row) => userMap[row.creator]"
      />
      <el-table-column
        label="变更时间"
        align="center"
        prop="createTime"
        width="180"
        :formatter="dateFormatter"
      />
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：详情 -->
</template>
<script lang="ts" setup>
import { DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import * as DeviceStatusLogApi from '@/api/system/deviceStatusLog'
import * as DeviceApi from '@/api/model/device'
import * as UserApi from '@/api/system/user'

defineOptions({ name: 'SystemLoginLog' })

const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  eqpId: undefined,
  statusBeforeId: undefined,
  statusAfterId: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { createTime, ...rest } = queryParams
    let params = {
      ...rest,
      startTime: queryParams.createTime?.[0],
      endTime: queryParams.createTime?.[1]
    }
    const data = await DeviceStatusLogApi.getEqpStatusChangeLog(params)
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

const statusList = ref([])
const getStatusList = () => {
  DeviceApi.getStatusList({}).then((res) => {
    statusList.value = res
  })
}

const userOptions = ref<UserApi.UserVO[]>([]) // 用户列表
const userMap = ref<any>({})

/** 初始化 **/
onMounted(async () => {
  getList()
  getStatusList()
  userOptions.value = await UserApi.getSimpleUserList()
  let map = {}
  userOptions.value.forEach((item) => {
    map[item.id] = item.nickname
  })
  userMap.value = map
})
</script>
