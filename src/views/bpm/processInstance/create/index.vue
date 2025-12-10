<template>
  <!-- 第一步，通过流程定义的列表，选择对应的流程 -->
  <div class="process-container" v-if="!selectProcessInstance">
    <div class="left">
      <ContentWrap class="h-1/1">
        <ProcessTree ref="processTreeRef" disabled-parent @node-click="handleSelected" />
      </ContentWrap>
    </div>
    <div class="right">
      <div v-if="returnPath" style="text-align: right">
        <el-button @click="goBack">返回</el-button>
      </div>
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
          <el-form-item label="流程名称" prop="name">
            <el-input
              v-model="queryParams.name"
              placeholder="请输入流程名称"
              clearable
              @keyup.enter="getList"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="getList"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
            <el-button @click="resetQuery"
              ><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button
            >
          </el-form-item>
        </el-form>
      </ContentWrap>
      <ContentWrap>
        <el-table v-loading="loading" :data="list">
          <el-table-column label="流程名称" align="center" prop="name" />
          <el-table-column label="流程分类" align="center" prop="category">
            <template #default="scope">
              <el-tag>{{ processTypeMap[scope.row.category]?.name }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="设备名称"
            align="center"
            prop="eqps"
            width="250"
            :show-overflow-tooltip="true"
          >
            <template #default="scope">
              <Tags :values="scope.row.eqps?.map((item) => item.eqpName)" :maxCount="3" />
            </template>
          </el-table-column>
          <el-table-column label="流程版本" align="center" prop="version">
            <template #default="scope">
              <el-tag>v{{ scope.row?.processDefinition?.version }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="流程描述" align="center" prop="description" />
          <el-table-column label="操作" align="center">
            <template #default="scope">
              <el-button link type="primary" @click="handleSelect(scope.row)">
                <Icon icon="ep:plus" /> 选择
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </ContentWrap>
    </div>
  </div>
  <!-- 第二步，填写表单，进行流程的提交 -->
  <ContentWrap v-else>
    <el-card class="box-card">
      <div class="clearfix">
        <span class="el-icon-document">申请信息【{{ selectProcessInstance.name }}】</span>
        <el-button style="float: right" type="primary" @click="selectProcessInstance = undefined">
          <Icon icon="ep:delete" /> 选择其它流程
        </el-button>
      </div>
      <el-col style="margin-top: 20px">
        <div v-if="!isLoading">
          <m-form-render
            style="min-height: 300px"
            v-loading="isLoading"
            :element-loading-text="loadingText"
            :form-json="formJson"
            :form-data="formData"
            :option-data="optionData"
            ref="render"
            :global-dsv="{ bpmModelId }"
          />
        </div>
        <el-empty v-else v-loading="isLoading" :element-loading-text="loadingText" />
        <div class="submit">
          <el-button type="primary" class="btn" @click="submitForm">提交</el-button>
        </div>
      </el-col>
    </el-card>
    <!-- 流程图预览 -->
    <ProcessInstanceBpmnViewer :bpmn-xml="bpmnXML" />
  </ContentWrap>
</template>
<script setup>
import { DICT_TYPE } from '@/utils/dict'
import * as DefinitionApi from '@/api/bpm/definition'
import * as ModelApi from '@/api/bpm/model'
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import * as ProcessApi from '@/api/model/process'
import ProcessInstanceBpmnViewer from '../detail/ProcessInstanceBpmnViewer.vue'

const { proxy } = getCurrentInstance()
defineOptions({ name: 'BpmProcessInstanceCreate' })

const router = useRouter() // 路由
const message = useMessage() // 消息
const { query } = useRoute() // 路由的查询

const returnPath = query.returnPath
const formJson = ref({ widgetList: [], formConfig: { jsonVersion: 3 } })
const formData = ref({})
const optionData = ref({})
const render = ref(null)

const processTreeRef = ref()

const isLoading = ref(false)
const loadingText = ref('')
const setLoading = (state, text) => {
  //设置加载动画
  isLoading.value = state
  loadingText.value = text || 'Loading...'
}

// ========== 列表相关 ==========
const loading = ref(false) // 列表的加载中
const list = ref([]) // 列表的数据
const queryParams = reactive({
  name: null,
  processTreeId: null
})
const selectTreeNode = ref()

const queryFormRef = ref()

const handleSelected = async (row) => {
  let processTypeKey = ''
  if (row.dictValue === '设备保养' || row.dictType === 'process_maintanence_type')
    processTypeKey = 'device-maintanence'
  if (row.dictValue === '设备点检' || row.dictType === 'process_check_type')
    processTypeKey = 'device-check'
  if (row.dictValue === '设备维修' || row.dictType === 'process_repair_type')
    processTypeKey = 'device-repair'
  if (row.dictValue === '其他流程' || row.dictType === 'other_process')
    processTypeKey = 'other-process'
  if (row.dictType === 'maintenance_plan_delay') processTypeKey = 'maintanence-plan-delay'

  queryParams.processTreeId = row.id
  selectTreeNode.value = { ...row, processTypeKey }
  await getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  getList()
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    list.value = await ModelApi.getModelList(queryParams)
  } finally {
    loading.value = false
  }
}

// ========== 表单相关 ==========
const bpmnXML = ref(null) // BPMN 数据
const detailForm = ref({
  // 流程表单详情
  rule: [],
  option: {}
})
const selectProcessInstance = ref() // 选择的流程实例
const bpmModelId = ref('')

/** 处理选择流程的按钮操作 **/
const handleSelect = async (row) => {
  console.log(row, 'row')
  // 设置选择的流程
  selectProcessInstance.value = row

  // 情况一：流程表单
  if (row.formType == 10) {
    setLoading(true, '表单数据正在请求...')
    // 加载流程图
    bpmnXML.value = await DefinitionApi.getProcessDefinitionBpmnXML(row.processDefinition.id)
    bpmModelId.value = row.id
    // 设置表单
    const res = await DefinitionApi.getProcessDefinition({
      process_definition_id: row.processDefinition.id
    })
    const formPermissionJson = JSON.parse(res.formPermission)
    let formConf
    Object.keys(formPermissionJson).forEach((key) => {
      if (formPermissionJson[key].start) formConf = formPermissionJson[key]
    })
    if (!formConf) formConf = JSON.parse(res.formConf)
    setLoading(false)
    nextTick(() => {
      proxy.$refs.render.setFormJson(formConf)
      if (query.dictType == 'maintenance_plan_delay')
        nextTick(() => {
          proxy.$refs.render?.setFormData({ planOrderId: query.processInstanceId })
        })
    })

    // 情况二：业务表单
  } else if (row.formCustomCreatePath) {
    await router.push({
      path: row.formCustomCreatePath
    })
    // 这里暂时无需加载流程图，因为跳出到另外个 Tab；
  }
}

/** 提交按钮 */
const submitForm = async () => {
  console.log(proxy.$refs.render, 'render')
  proxy.$refs.render.getFormData().then(async (formData) => {
    await ProcessInstanceApi.createProcessInstanceByType({
      flowKey: selectProcessInstance.value.key,
      formData: JSON.stringify(formData || {}),
      processTreeId: selectTreeNode.value.id,
      treeNodeBindId: selectProcessInstance.value.treeNodeBindId,
      type: selectTreeNode.value.name,
      processTypeKey: selectTreeNode.value.processTypeKey
    })
    // 提示
    message.success('发起流程成功')
    router.go(-1)
  })
}

const processTypeMap = ref({})

const getProcessTypeMap = async () => {
  const data = await ProcessApi.getProcessTree()
  data.forEach((item) => {
    processTypeMap.value[item.id] = item
  })
}

const goBack = () => {
  router.push({ path: returnPath })
}

/** 初始化 */
onMounted(async () => {
  await getProcessTypeMap()
  if (query.dictType) {
    const processTypeList = await processTreeRef.value.getProcessList()
    const processType = processTypeList.find((item) => item.dictType == query.dictType)
    processType && handleSelected(processType)
    const modelList = await ModelApi.getModelList({})
    const model = modelList.find((item) => item.processTreeId == processType.id)
    model && handleSelect(model)
  }
})
</script>
<style lang="scss" scoped>
.submit {
  margin-top: 20px;
  width: 100%;
  text-align: center;
  .btn {
    width: 100px;
  }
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
