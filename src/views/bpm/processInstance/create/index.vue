<template>
  <!-- 第一步，通过流程定义的列表，选择对应的流程 -->
  <ContentWrap v-if="!selectProcessInstance">
    <el-table v-loading="loading" :data="list">
      <el-table-column label="流程名称" align="center" prop="name" />
      <el-table-column label="流程分类" align="center" prop="category">
        <template #default="scope">
          <el-tag>{{ processTypeMap[scope.row.category]?.name }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="流程版本" align="center" prop="version">
        <template #default="scope">
          <el-tag>v{{ scope.row.version }}</el-tag>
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
        <m-form-render
          v-loading="isLoading"
          :element-loading-text="loadingText"
          :form-json="formJson"
          :form-data="formData"
          :option-data="optionData"
          ref="render"
          :global-dsv="{ bpmModelId }"
        />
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
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import * as ProcessApi from '@/api/model/process'
import ProcessInstanceBpmnViewer from '../detail/ProcessInstanceBpmnViewer.vue'

const { proxy } = getCurrentInstance()
defineOptions({ name: 'BpmProcessInstanceCreate' })

const router = useRouter() // 路由
const message = useMessage() // 消息

const formJson = ref({ widgetList: [], formConfig: { jsonVersion: 3 } })
const formData = ref({})
const optionData = ref({})
const render = ref(null)

const isLoading = ref(false)
const loadingText = ref('')
const setLoading = (state, text) => {
  //设置加载动画
  isLoading.value = state
  loadingText.value = text || 'Loading...'
}

// ========== 列表相关 ==========
const loading = ref(true) // 列表的加载中
const list = ref([]) // 列表的数据
const queryParams = reactive({
  suspensionState: 1
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    list.value = await DefinitionApi.getProcessDefinitionList(queryParams)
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
    bpmnXML.value = await DefinitionApi.getProcessDefinitionBpmnXML(row.id)
    bpmModelId.value = row.id
    // 设置表单
    nextTick(() => {
      proxy.$refs.render.setFormJson(JSON.parse(row.formConf))
      setLoading(false)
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
  // proxy.$refs.render.getFormData().then(async (formData) => {
  //   await ProcessInstanceApi.createProcessInstance({
  //     processDefinitionId: selectProcessInstance.value.id,
  //     variables: formData || {}
  //   })
    提示
    // message.success('发起流程成功')
    // router.go(-1)
  // })
}

const processTypeMap = ref({})

const getProcessTypeMap = async () => {
  const data = await ProcessApi.getProcessTree()
  data.forEach((item) => {
    processTypeMap.value[item.id] = item
  })
}

/** 初始化 */
onMounted(async () => {
  await getProcessTypeMap()
  await getList()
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
</style>
