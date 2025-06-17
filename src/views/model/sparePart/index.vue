<template>
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="备件名称" prop="repairName">
        <el-input
          v-model="queryParams.repairName"
          placeholder="请输入备件名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="物料编码" prop="repairNumber">
        <el-input
          v-model="queryParams.repairNumber"
          placeholder="请输入物料编码"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="规格型号" prop="repairModel">
        <el-input
          v-model="queryParams.repairModel"
          placeholder="请输入规格型号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" />重置</el-button>
        <el-button
          v-hasPermi="['system:repair:create']"
          type="primary"
          plain
          @click="openForm('create')"
        >
          <Icon icon="ep:plus" /> 新增
        </el-button>
        <el-button v-hasPermi="['system:repair:create']" type="warning" plain @click="handleImport">
          <Icon icon="ep:upload" /> 导入
        </el-button>
        <el-button type="success" plain @click="handleExport" :loading="exportLoading">
          <Icon icon="ep:download" />导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column
        label="备件名称"
        align="center"
        prop="repairName"
        :show-overflow-tooltip="true"
        width="120"
      />
      <el-table-column
        label="物料编码"
        align="center"
        prop="repairNumber"
        :show-overflow-tooltip="true"
        width="120"
      />
      <el-table-column
        label="备件类型"
        align="center"
        prop="categoryVos"
        :show-overflow-tooltip="true"
        width="150"
      >
        <template #default="scope">
          <Tags
            :values="
              scope.row.categoryVos?.map((item) =>
                getDictLabel(DICT_TYPE.SYSTEM_REPAIR_CATEGORY, item.category)
              )
            "
            :maxCount="2"
          />
        </template>
      </el-table-column>
      <el-table-column
        label="规格型号"
        align="center"
        prop="repairModel"
        :show-overflow-tooltip="true"
        width="120"
      >
        <template #default="scope"
          >{{ getDictLabel(DICT_TYPE.SYSTEM_REPAIR_MODEL, scope.row.repairModel) }}
        </template>
      </el-table-column>
      <el-table-column
        label="生产厂家"
        align="center"
        prop="manufacturer"
        :show-overflow-tooltip="true"
        width="100"
      />
      <el-table-column
        label="代替配件"
        align="center"
        prop="replacePartInfos"
        :show-overflow-tooltip="true"
        width="150"
      >
        <template #default="scope">
          <Tags
            :values="
              scope.row.replacePartInfos?.map((item) => repairMap[item.replaceId]?.repairName)
            "
            :maxCount="2"
          />
        </template>
      </el-table-column>
      <el-table-column label="关联设备" align="center" prop="eqpModules" width="250">
        <template #default="scope">
          <Tags
            :values="scope.row.eqpModules?.map((item) => eqpMap?.[item.eqpId]?.name)"
            :maxCount="3"
          />
        </template>
      </el-table-column>
      <el-table-column
        label="额定寿命(天)"
        align="center"
        prop="ratedLife"
        :show-overflow-tooltip="true"
        width="120"
      />
      <el-table-column
        label="寿命监控"
        align="center"
        prop="lifeMonitor"
        :show-overflow-tooltip="true"
      >
        <template #default="scope">
          {{ `${scope.row.lifeMonitor} ${scope.row.lifeMonitorUnit}` }}
        </template>
      </el-table-column>
      <el-table-column
        label="单位"
        align="center"
        prop="repairUnit"
        :show-overflow-tooltip="true"
        width="100"
      />
      <el-table-column
        label="参考单价"
        align="center"
        prop="repairCost"
        :show-overflow-tooltip="true"
        width="100"
      />
      <!-- <el-table-column
        label="更新时间"
        align="center"
        prop="updateTime"
        :formatter="dateFormatter"
        :show-overflow-tooltip="true"
      /> -->
      <el-table-column label="操作" align="center" width="140" fixed="right">
        <template #default="scope">
          <div class="flex items-center justify-center">
            <el-button
              v-hasPermi="['system:repair:update']"
              type="primary"
              link
              @click="openForm('update', scope.row)"
            >
              <Icon icon="ep:edit" />修改
            </el-button>
            <el-button
              v-hasPermi="['system:repair:delete']"
              type="danger"
              link
              @click="handleDelete(scope.row.id)"
            >
              <Icon icon="ep:delete" />删除
            </el-button>
          </div>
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

  <!-- 添加或修改用户对话框 -->
  <SparePartForm ref="formRef" @success="getList" :repairList="repairList" />
  <!-- 用户导入对话框 -->
  <SparePartImportForm ref="importFormRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getDictLabel } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import * as SparePartApi from '@/api/model/sparePart'
import SparePartForm from './SparePartForm.vue'
import SparePartImportForm from './SparePartImportForm.vue'
import * as FactoryApi from '@/api/model/factory'
import { isEmpty } from 'lodash-es'

defineOptions({ name: 'ModelDevice' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  repairName: undefined,
  repairNumber: undefined,
  repairModel: undefined
})
const queryFormRef = ref() // 搜索的表单
const eqpMap = ref({})
const repairMap = ref({})
const repairList = ref([])

const getRepairMap = async () => {
  const data = await SparePartApi.getSparePartAll()

  repairList.value = data.map((item) => {
    repairMap.value[item.id] = item
    return {
      label: item.repairName,
      value: {
        replaceId: item.id,
        replaceName: item.repairName
      }
    }
  })
}

const handleTree = (treeData) => {
  treeData.forEach((item) => {
    if (item.levelName === 'eqp') eqpMap.value[item.eqpId] = item

    if (!isEmpty(item.childrenTrees)) handleTree(item.childrenTrees)
  })
}

const getEqpMap = async () => {
  const data = await FactoryApi.getEqpTree(1)
  handleTree(data)
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await SparePartApi.getSparePartPage(queryParams)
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
  queryFormRef.value?.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, row?) => {
  formRef.value.open(type, row)
}

/** 用户导入 */
const importFormRef = ref()
const handleImport = () => {
  importFormRef.value.open()
}

/** 导出按钮操作 */
const exportLoading = ref(false)
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await SparePartApi.exportSparePart(queryParams)
    download.excel(data, '备件列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await SparePartApi.deleteSparePart(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 初始化 */
onMounted(async () => {
  await getRepairMap()
  await getEqpMap()
  await getList()
})
</script>
<style lang="scss" scoped>
.tab-pane {
  width: 100%;
  .tab-container {
    display: flex;
    gap: 20px;
    width: 100%;
    .left {
      width: 300px;
    }
    .right {
      width: calc(100% - 320px);
    }
  }
}
.tags {
  display: flex;
  gap: 5px;
}
</style>
