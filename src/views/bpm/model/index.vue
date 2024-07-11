<template>
  <div class="process-container">
    <div class="left">
      <ContentWrap class="h-1/1">
        <ProcessTree @node-click="handleSelected" />
      </ContentWrap>
    </div>
    <div class="right">
      <ContentWrap>
        <!-- 搜索工作栏 -->
        <el-form
          class="-mb-15px"
          :model="queryParams"
          ref="queryFormRef"
          :inline="true"
          label-width="68px"
          @submit.native.prevent
        >
          <!-- <el-form-item label="流程标识" prop="key">
            <el-input
              v-model="queryParams.key"
              placeholder="请输入流程标识"
              clearable
              @keyup.enter="handleQuery"
              class="!w-240px"
            />
          </el-form-item> -->
          <el-form-item label="流程名称" prop="name">
            <el-input
              v-model="queryParams.name"
              placeholder="请输入流程名称"
              clearable
              @keyup.enter="handleQuery"
              class="!w-240px"
            />
          </el-form-item>
          <!-- <el-form-item label="流程分类" prop="category">
            <el-select
              v-model="queryParams.category"
              placeholder="请选择流程分类"
              clearable
              class="!w-240px"
            >
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.BPM_MODEL_CATEGORY)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item> -->
          <el-form-item>
            <el-button @click="handleQuery"
              ><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button
            >
            <el-button @click="resetQuery"
              ><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button
            >
            <el-button
              type="primary"
              plain
              @click="openForm('create')"
              v-hasPermi="['bpm:model:create']"
            >
              <Icon icon="ep:plus" class="mr-5px" /> 新建流程
            </el-button>
            <el-button
              type="success"
              plain
              @click="openImportForm"
              v-hasPermi="['bpm:model:import']"
            >
              <Icon icon="ep:upload" class="mr-5px" /> 导入流程
            </el-button>
            <el-button
              type="success"
              plain
              @click="handleBatchUpdate"
              v-hasPermi="['bpm:model:update']"
            >
              <Icon icon="ep:refresh" class="mr-5px" /> 批量更新
            </el-button>
            <el-button
              type="success"
              plain
              @click="handleBatchDeploy"
              v-hasPermi="['bpm:model:update']"
            >
              <Icon icon="ep:promotion" class="mr-5px" /> 批量发布
            </el-button>
          </el-form-item>
        </el-form>
      </ContentWrap>

      <!-- 列表 -->
      <ContentWrap>
        <el-table v-loading="loading" :data="list" @selection-change="handleSelectionChange">
          <!-- <el-table-column label="流程标识" align="center" prop="key" width="200" /> -->
          <el-table-column type="selection" width="40" fixed="left" />
          <el-table-column
            label="流程名称"
            align="center"
            prop="name"
            min-width="200"
            :show-overflow-tooltip="true"
          >
            <template #default="scope">
              <el-button type="primary" link @click="handleBpmnDetail(scope.row)">
                <span>{{ scope.row.name }}</span>
              </el-button>
            </template>
          </el-table-column>
          <el-table-column label="流程分类" align="center" prop="category" width="130">
            <template #default="scope">
              <el-tag>{{ processTypeMap[scope.row.category]?.name }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="设备"
            align="center"
            prop="eqps"
            min-width="250"
            :show-overflow-tooltip="true"
          >
            <template #default="scope">
              <Tags :values="scope.row.eqps?.map((item) => item.eqpName)" :maxCount="3" />
            </template>
          </el-table-column>

          <el-table-column
            label="表单信息"
            align="center"
            prop="formType"
            min-width="180"
            :show-overflow-tooltip="true"
          >
            <template #default="scope">
              <el-button
                v-if="scope.row.formType === 10"
                type="primary"
                link
                @click="handleFormDetail(scope.row)"
              >
                <span>{{ scope.row.formName }}</span>
              </el-button>
              <el-button
                v-else-if="scope.row.formType === 20"
                type="primary"
                link
                @click="handleFormDetail(scope.row)"
              >
                <span>{{ scope.row.formCustomCreatePath }}</span>
              </el-button>
              <label v-else>暂无表单</label>
            </template>
          </el-table-column>
          <el-table-column
            label="创建时间"
            align="center"
            prop="createTime"
            width="180"
            :formatter="dateFormatter"
          />
          <el-table-column label="最新部署的流程定义" align="center" fixed="right">
            <el-table-column
              label="流程版本"
              align="center"
              prop="processDefinition.version"
              width="100"
            >
              <template #default="scope">
                <el-tag v-if="scope.row.processDefinition">
                  v{{ scope.row.processDefinition.version }}
                </el-tag>
                <el-tag v-else type="warning">未部署</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="激活状态"
              align="center"
              prop="processDefinition.version"
              width="85"
            >
              <template #default="scope">
                <el-switch
                  v-if="scope.row.processDefinition"
                  v-model="scope.row.processDefinition.suspensionState"
                  :active-value="1"
                  :inactive-value="2"
                  @change="handleChangeState(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="部署时间" align="center" prop="deploymentTime" width="180">
              <template #default="scope">
                <span v-if="scope.row.processDefinition">
                  {{ formatDate(scope.row.processDefinition.deploymentTime) }}
                </span>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column label="操作" align="center" width="240" fixed="right">
            <template #default="scope">
              <el-button
                link
                type="primary"
                @click="openForm('update', scope.row)"
                v-hasPermi="['bpm:model:update']"
              >
                修改流程
              </el-button>
              <el-button
                link
                type="primary"
                @click="handleDesign(scope.row)"
                v-hasPermi="['bpm:model:update']"
              >
                设计流程
              </el-button>
              <el-button
                link
                type="primary"
                @click="handleAssignRule(scope.row)"
                v-hasPermi="['bpm:task-assign-rule:query']"
              >
                分配规则
              </el-button>

              <el-button
                link
                type="primary"
                @click="handleDeploy(scope.row)"
                v-hasPermi="['bpm:model:deploy']"
              >
                发布流程
              </el-button>
              <!-- <el-button
                link
                type="primary"
                v-hasPermi="['bpm:process-definition:query']"
                @click="handleDefinitionList(scope.row)"
              >
                流程定义
              </el-button> -->
              <el-button
                link
                type="danger"
                @click="handleDelete(scope.row.id)"
                v-hasPermi="['bpm:model:delete']"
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
        /> </ContentWrap
    ></div>
  </div>
  <!-- 表单弹窗：添加/修改流程 -->
  <ModelForm ref="formRef" @success="getList" :processTypeMap="processTypeMap" />

  <!-- 表单弹窗：导入流程 -->
  <ModelImportForm ref="importFormRef" @success="getList" :processTypeMap="processTypeMap" />

  <!-- 弹窗：表单详情 -->
  <Dialog title="表单详情" v-model="formDetailVisible" width="800">
    <m-form-render
      v-loading="isLoading"
      :element-loading-text="loadingText"
      :form-json="formJson"
      :form-data="formData"
      :option-data="optionData"
      ref="render"
      :global-dsv="{ bpmModelId }"
    />
  </Dialog>

  <!-- 弹窗：流程模型图的预览 -->
  <Dialog title="流程图" v-model="bpmnDetailVisible" width="800">
    <MyProcessViewer
      key="designer"
      v-model="bpmnXML"
      :value="bpmnXML"
      v-bind="bpmnControlForm"
      :prefix="bpmnControlForm.prefix"
    />
  </Dialog>
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter, formatDate } from '@/utils/formatTime'
import { MyProcessViewer } from '@/components/bpmnProcessDesigner/package'
import * as ModelApi from '@/api/bpm/model'
import * as FormApi from '@/api/bpm/form'
import * as ProcessApi from '@/api/model/process'
import ModelForm from './ModelForm.vue'
import ModelImportForm from '@/views/bpm/model/ModelImportForm.vue'
import ProcessTree from '@/components/ProcessTree/ProcessTree.vue'
import { cloneDeep, isEmpty } from 'lodash-es'
import { getFormPermissionList, updateOptionsAuthority } from '@/utils/form'

defineOptions({ name: 'BpmModel' })
const { proxy } = getCurrentInstance()

const isLoading = ref(false)
const loadingText = ref('')
const setLoading = (state, text) => {
  //设置加载动画
  isLoading.value = state
  loadingText.value = text || 'Loading...'
}

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
const { push } = useRouter() // 路由

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  key: undefined,
  name: undefined,
  processTreeId: undefined
})
const queryFormRef = ref() // 搜索的表单

const formJson = { widgetList: [], formConfig: { jsonVersion: 3 } }
const formData = ref({})
const optionData = ref({})
const multipleSelection = ref<any>([])

const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

const processTypeMap = ref({})

const getProcessTypeMap = async () => {
  const data = await ProcessApi.getProcessTree()
  data.forEach((item) => {
    processTypeMap.value[item.id] = item
  })
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ModelApi.getModelPage(queryParams)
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

const handleSelected = async (row) => {
  queryParams.processTreeId = row.id
  await getList()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, row?) => {
  formRef.value.open(type, row)
}

/** 添加/修改操作 */
const importFormRef = ref()
const openImportForm = () => {
  importFormRef.value.open()
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await ModelApi.deleteModel(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

const handleBatchUpdate = async () => {
  if (isEmpty(multipleSelection.value)) {
    message.warning('请选择流程')
    return
  }
  let modelUpdateList = multipleSelection.value.map((item) => {
    let formJson = JSON.parse(item.formJson || '{}')
    let formWidgetList = formJson.widgetList
    let formPermission = JSON.parse(item.formPermission || '{}')
    Object.keys(formPermission).forEach((key) => {
      const formPermissionList = []
      getFormPermissionList(formPermission[key]?.widgetList, formPermissionList)
      let widgetList = cloneDeep(formWidgetList)
      updateOptionsAuthority(widgetList, formPermissionList)
      formPermission[key].widgetList = widgetList
      formPermission[key].formConfig = formJson.formConfig
    })

    let eqpIds = item.eqps?.map((item) => item.eqpId) || []
    return {
      ...item,
      formPermission: JSON.stringify(formPermission),
      eqpIds
    }
  })
  let params = {
    modelUpdateList
  }
  try {
    await message.confirm('是否批量更新流程！！')
    // 发起更新
    let data = await ModelApi.batchUpdateModel(params)
    // 拼接提示语
    let text = '<div>更新总数量：' + data.total + '</div>'
    text += '<div>更新成功数量：' + data.success + '</div>'
    text += '<div>更新失败数量：' + data.failList.length + '</div>'
    for (const fail of data.failList) {
      text += `<div style="margin-left:20px;">${fail.name}` + ': ' + fail.failReason + '</div>'
    }
    ElMessageBox.alert(text, '批量更新结果', {
      dangerouslyUseHTMLString: true
    })
    // 刷新列表
    await getList()
  } catch {}
}

const handleBatchDeploy = async () => {
  if (isEmpty(multipleSelection.value)) {
    message.warning('请选择流程')
    return
  }
  let params = {
    modelUpdateList: multipleSelection.value.map((item) => ({ id: item.id, name: item.name }))
  }
  try {
    await message.confirm('是否批量发布流程！！')
    // 发起更新
    loading.value = true
    let data = await ModelApi.batchDeployModel(params)
    // 拼接提示语
    let text = '<div>发布总数量：' + data.total + '</div>'
    text += '<div>发布成功数量：' + data.success + '</div>'
    text += '<div>发布失败数量：' + data.failList.length + '</div>'
    for (const fail of data.failList) {
      text += `<div style="margin-left:20px;">${fail.name}` + ': ' + fail.failReason + '</div>'
    }
    ElMessageBox.alert(text, '批量发布结果', {
      dangerouslyUseHTMLString: true
    })
    loading.value = false
    // 刷新列表
    await getList()
  } catch {}
}

/** 更新状态操作 */
const handleChangeState = async (row) => {
  const state = row.processDefinition.suspensionState
  try {
    // 修改状态的二次确认
    const id = row.id
    const statusState = state === 1 ? '激活' : '挂起'
    const content = '是否确认' + statusState + '流程名字为"' + row.name + '"的数据项?'
    await message.confirm(content)
    // 发起修改状态
    await ModelApi.updateModelState(id, state)
    // 刷新列表
    await getList()
  } catch {
    // 取消后，进行恢复按钮
    row.processDefinition.suspensionState = state === 1 ? 2 : 1
  }
}

/** 设计流程 */
const handleDesign = (row) => {
  push({
    name: 'BpmModelEditor',
    query: {
      modelId: row.id,
      formId: row.formId
    }
  })
}

/** 发布流程 */
const handleDeploy = async (row) => {
  try {
    // 删除的二次确认
    await message.confirm('是否部署该流程！！')
    // 发起部署
    await ModelApi.deployModel(row.id)
    message.success(t('部署成功'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 点击任务分配按钮 */
const handleAssignRule = (row) => {
  push({
    name: 'BpmTaskAssignRuleList',
    query: {
      modelId: row.id
    }
  })
}

/** 跳转到指定流程定义列表 */
const handleDefinitionList = (row) => {
  push({
    name: 'BpmProcessDefinition',
    query: {
      key: row.key
    }
  })
}

const bpmModelId = ref('')
/** 流程表单的详情按钮操作 */
const formDetailVisible = ref(false)
const formDetailPreview = ref({
  rule: [],
  option: {}
})
const handleFormDetail = async (row) => {
  if (row.formType == 10) {
    // 设置表单
    setLoading(true, '表单数据正在请求...')
    bpmModelId.value = row.id
    const data = await FormApi.getForm(row.formId)
    formDetailVisible.value = true
    nextTick(() => {
      proxy.$refs.render.setFormJson(JSON.parse(data.conf))
      setLoading(false, '')
    })
    // 弹窗打开
  } else {
    await push({
      path: row.formCustomCreatePath
    })
  }
}

/** 流程图的详情按钮操作 */
const bpmnDetailVisible = ref(false)
const bpmnXML = ref(null)
const bpmnControlForm = ref({
  prefix: 'flowable'
})
const handleBpmnDetail = async (row) => {
  const data = await ModelApi.getModel(row.id)
  bpmnXML.value = data.bpmnXml || ''
  bpmnDetailVisible.value = true
}

defineExpose({ handleQuery })

/** 初始化 **/
onMounted(async () => {
  await getProcessTypeMap()
  await getList()
})
</script>
<style lang="scss" scoped>
.tag-list {
  display: flex;
  gap: 5px;
}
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
</style>
