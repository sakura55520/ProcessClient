<template>
  <div class="btn">
    <el-button v-hasPermi="['bpm:eqp-life:create']" type="primary" @click="openForm('create')"
      >+ 新增</el-button
    >
  </div>
  <ContentWrap>
    <el-table ref="table" v-loading="loading" :data="tableDatas" :row-class-name="fnRowClass">
      <el-table-column label="组件" align="center" prop="component" min-width="100" fixed="left">
        <template #default="scope">
          {{ scope.row.component || '未知' }}
        </template>
      </el-table-column>
      <!-- <el-table-column label="备件" align="center" prop="keyRepair" min-width="200">
        <template #default="scope">
          {{ scope.row.keyRepair || '未知' }}
        </template>
      </el-table-column> -->
      <el-table-column label="备件名称" align="center" prop="repairName" min-width="200" />
      <el-table-column label="备件规格" align="center" prop="repairModel" min-width="120" />
      <el-table-column label="备件编码" align="center" prop="repairNumber" min-width="200" />
      <el-table-column label="剩余寿命(天)" align="center" prop="life" min-width="120" />
      <el-table-column label="操作" align="center" fixed="right" width="120">
        <template #default="scope">
          <el-button
            v-hasPermi="['bpm:eqp-life:update']"
            link
            type="primary"
            @click="openForm('update', scope.row)"
          >
            编辑
          </el-button>
          <el-button
            v-hasPermi="['bpm:eqp-life:delete']"
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
  <EditForm :eqpId="eqpId" ref="editFormRef" @success="getList" />
</template>
<script lang="ts" setup>
import * as DeviceApi from '@/api/model/device'
import EditForm from './EditForm.vue'

defineOptions({ name: 'Life' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const props = defineProps({
  eqpId: Number
})

const table = ref()
const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const tableDatas = ref([]) // 列表的数
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  eqpId: undefined
})

const editFormRef = ref()
const openForm = (type, row) => {
  editFormRef.value.open(type, row)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await DeviceApi.deleteRepairLife({ id })
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await DeviceApi.getRepairLifePage(queryParams)
    let list = data.list || []
    let expiredList = []
    let normalList = []
    list.forEach((item) => {
      if (Number(item.life) <= 0) expiredList.push(item)
      else normalList.push(item)
    })
    tableDatas.value = [...expiredList, ...normalList]
    total.value = data.total
  } finally {
    loading.value = false
  }
}

defineExpose({ getList })

const fnRowClass = ({ row }) => {
  return Number(row.life) <= 0 ? 'red' : ''
}

watch(
  () => props.eqpId,
  (val) => {
    if (!val) return
    queryParams.eqpId = val
    getList()
  },
  {
    immediate: true
  }
)
</script>
<style lang="scss" scoped>
.btn {
  width: 100%;
  text-align: right;
}
</style>
