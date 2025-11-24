<!-- 流程详情 -->
<template>
  <ContentWrap>
    <div v-if="returnPath" style="text-align: right">
      <el-button @click="goBack">返回</el-button>
    </div>
    <!-- 审批信息 -->
    <el-card
      v-for="(item, index) in runningTasks"
      :key="index"
      v-loading="processInstanceLoading"
      class="box-card"
    >
      <template #header>
        <span class="el-icon-picture-outline">审批任务【{{ item.name }}】</span>
      </template>
      <el-col :offset="6" :span="16">
        <el-form
          :ref="'form' + index"
          :model="auditForms[index]"
          :rules="auditRule"
          label-width="100px"
        >
          <el-form-item v-if="processInstance && processInstance.name" label="流程名">
            {{ processInstance.name }}
          </el-form-item>
          <el-form-item v-if="processInstance && processInstance.startUser" label="流程发起人">
            {{ processInstance.startUser.nickname }}
            <el-tag size="small" type="info">{{ processInstance.startUser.deptName }}</el-tag>
          </el-form-item>
          <el-form-item label="审批建议">
            <el-input
              v-model="auditForms[index].reason"
              placeholder="请输入审批建议"
              type="textarea"
            />
          </el-form-item>
        </el-form>
        <div style="margin-bottom: 20px; margin-left: 10%; font-size: 14px">
          <el-button
            v-if="item.name == '接单'"
            type="success"
            @click="handleAudit(item, true, true)"
          >
            <Icon icon="ep:select" />
            接单
          </el-button>
          <el-button v-else type="success" @click="handleAudit(item, true)">
            <Icon icon="ep:select" />
            通过
          </el-button>
          <el-button type="danger" @click="handleAudit(item, false)">
            <Icon icon="ep:close" />
            不通过
          </el-button>
          <el-button type="primary" @click="openTaskUpdateAssigneeForm(item.id)">
            <Icon icon="ep:edit" />
            转办
          </el-button>
          <el-button type="primary" @click="handleDelegate(item)">
            <Icon icon="ep:position" />
            委派
          </el-button>
          <el-button type="primary" @click="handleSign(item)">
            <Icon icon="ep:plus" />
            加签
          </el-button>
          <el-button type="warning" @click="handleBack(item)">
            <Icon icon="ep:back" />
            回退
          </el-button>
        </div>
      </el-col>
    </el-card>

    <!-- 申请信息 -->
    <el-card v-loading="processInstanceLoading" class="box-card">
      <template #header>
        <div class="box-header">
          <span class="el-icon-document">申请信息【{{ processInstance.name }}】</span>
          <el-button type="primary" @click="handleScreenShot">
            <el-icon><Crop /></el-icon><span class="screen-shot-text">截屏</span></el-button
          >
        </div>
      </template>
      <!-- 情况一：流程表单 -->
      <el-col v-if="processInstance?.processDefinition?.formType === 10" :offset="0" :span="24">
        <!-- style="pointer-events:none;" -->
        <div ref="formRender" v-loading="isLoading">
          <m-form-render
            :element-loading-text="loadingText"
            ref="render"
            style=""
            :form-json="formJson"
            :form-data="formData"
            :option-data="{}"
            :global-dsv="{ orderId: processInstance.id, bpmModelId }"
          />
        </div>
      </el-col>
      <!-- 情况二：业务表单 -->
      <div v-if="processInstance?.processDefinition?.formType === 20">
        <BusinessFormComponent :id="processInstance.businessKey" />
      </div>
    </el-card>

    <!-- 审批记录 -->
    <ProcessInstanceTaskList :loading="tasksLoad" :tasks="currentTasks" />

    <!-- 高亮流程图 -->
    <ProcessInstanceBpmnViewer
      :id="`${id}`"
      :bpmn-xml="bpmnXML"
      :loading="processInstanceLoading"
      :process-instance="processInstance"
      :tasks="tasks"
    />

    <!-- 弹窗：转派审批人 -->
    <TaskUpdateAssigneeForm ref="taskUpdateAssigneeFormRef" @success="getDetail" />
    <!-- 弹窗，回退节点 -->
    <TaskReturnDialog ref="taskReturnDialogRef" @success="getDetail" />
    <!-- 委派，将任务委派给别人处理，处理完成后，会重新回到原审批人手中-->
    <TaskDelegateForm ref="taskDelegateForm" @success="getDetail" />
    <!-- 加签，当前任务审批人为A，向前加签选了一个C，则需要C先审批，然后再是A审批，向后加签B，A审批完，需要B再审批完，才算完成这个任务节点 -->
    <TaskAddSignDialogForm ref="taskAddSignDialogForm" @success="getDetail" />
  </ContentWrap>
</template>
<script lang="ts" setup>
import { useUserStore } from '@/store/modules/user'
import * as DefinitionApi from '@/api/bpm/definition'
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import * as TaskApi from '@/api/bpm/task'
import TaskUpdateAssigneeForm from './TaskUpdateAssigneeForm.vue'
import ProcessInstanceBpmnViewer from './ProcessInstanceBpmnViewer.vue'
import ProcessInstanceTaskList from './ProcessInstanceTaskList.vue'
import TaskReturnDialog from './TaskReturnDialogForm.vue'
import TaskDelegateForm from './TaskDelegateForm.vue'
import TaskAddSignDialogForm from './TaskAddSignDialogForm.vue'
import { registerComponent } from '@/utils/routerHelper'
import { isEmpty } from '@/utils/is'
import { downloadByUrl } from '@/utils/filt'
import domtoimage from 'dom-to-image'
import { ElMessageBox } from 'element-plus'

defineOptions({ name: 'BpmProcessInstanceDetail' })

const formRender = ref()
const { query } = useRoute() // 查询参数
const message = useMessage() // 消息弹窗
const { proxy } = getCurrentInstance() as any

const userId = useUserStore().getUser.id // 当前登录的编号
const id = query.id as unknown as number // 流程实例的编号
const returnPath = query.returnPath as unknown as string
const processInstanceLoading = ref(false) // 流程实例的加载中
const processInstance = ref<any>({}) // 流程实例
const bpmnXML = ref('') // BPMN XML
const tasksLoad = ref(true) // 任务的加载中
const tasks = ref<any[]>([]) // 任务列表
const currentTasks = ref([])
// ========== 审批信息 ==========
const runningTasks = ref<any[]>([]) // 运行中的任务
const auditForms = ref<any[]>([]) // 审批任务的表单
const auditRule = reactive({
  reason: [{ required: true, message: '审批建议不能为空', trigger: 'blur' }]
})

const isLoading = ref(false)
const loadingText = ref('')
const setLoading = (state, text) => {
  //设置加载动画
  isLoading.value = state
  loadingText.value = text || 'Loading...'
}

// ========== 申请信息 ==========
const detailForm = ref({
  // 流程表单详情
  rule: [],
  option: {},
  value: {}
})

const render = ref()

/** 处理审批通过和不通过的操作 */
const handleAudit = async (task, pass, orderReceive) => {
  console.log(runningTasks.value, task)
  // 1.1 获得对应表单
  const index = runningTasks.value.indexOf(task)
  const auditFormRef = proxy.$refs['form' + index][0]
  // 1.2 校验表单
  const elForm = unref(auditFormRef)
  if (!elForm) return
  const valid = await elForm.validate()
  if (!valid) return

  let formData = {}
  try {
    formData = await render.value.getFormData(pass && !orderReceive)
  } catch (err: any) {
    return message.warning('表单数据存在未填项')
  }

  await ElMessageBox.confirm(
    `请确认是否${orderReceive ? '接单' : pass ? '审批通过' : '审批不通过'}？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )

  // 2.1 提交审批
  const data = {
    id: task.id,
    reason: auditForms.value[index].reason,
    formData: JSON.stringify(formData)
  }
  if (pass) {
    await TaskApi.approveTask(data)
    message.success(`${orderReceive ? '接单' : '审批通过'}成功`)
  } else {
    await TaskApi.rejectTask(data)
    message.success('审批不通过成功')
  }
  // 2.2 加载最新数据
  getDetail()
}

/** 转派审批人 */
const taskUpdateAssigneeFormRef = ref()
const openTaskUpdateAssigneeForm = (id: string) => {
  taskUpdateAssigneeFormRef.value.open(id)
}

const taskDelegateForm = ref()
/** 处理审批退回的操作 */
const handleDelegate = async (task) => {
  taskDelegateForm.value.open(task.id)
}

//回退弹框组件
const taskReturnDialogRef = ref()
/** 处理审批退回的操作 */
const handleBack = async (task) => {
  taskReturnDialogRef.value.open(task.id)
}

const taskAddSignDialogForm = ref()
/** 处理审批加签的操作 */
const handleSign = async (task) => {
  taskAddSignDialogForm.value.open(task.id)
}

/** 获得详情 */
const getDetail = () => {
  proxy.$refs.render?.setFormJson({ widgetList: [], formConfig: { jsonVersion: 3 } })
  // 1. 获得流程实例相关
  getProcessInstance()
  // 2. 获得流程任务列表（审批记录）
  getTaskList()
}

/** 加载流程实例 */
const BusinessFormComponent = ref(null) // 异步组件
const formJson = ref({ widgetList: [], formConfig: { jsonVersion: 3 } })
const formData = ref({})
const bpmModelId = ref('')
const getProcessInstance = async () => {
  try {
    processInstanceLoading.value = true
    const data = await ProcessInstanceApi.getProcessInstance(id)
    if (!data) {
      message.error('查询不到流程信息！')
      return
    }

    processInstance.value = data
    setLoading(true, '表单数据正在请求...')
    $req
      .get({
        url: '/bpm/process-instance/get',
        params: {
          id: processInstance.value.id
        }
      })
      .then(async (res: any) => {
        bpmModelId.value = res?.processDefinitionModelId
        proxy.$refs.render?.setFormJson(
          res.formConf ||
            res.processDefinition?.formConf || { widgetList: [], formConfig: { jsonVersion: 3 } }
        )
        await nextTick()
        proxy.$refs.render?.setFormData(res.formVariables)
        setLoading(false, '')
      })

    // 设置表单信息
    const processDefinition = data.processDefinition
    bpmnXML.value = await DefinitionApi.getProcessDefinitionBpmnXML(processDefinition.id as number)

    if (processDefinition.formType !== 10) {
      BusinessFormComponent.value = registerComponent(data.processDefinition.formCustomViewPath)
    }
    // 加载流程图
  } finally {
    processInstanceLoading.value = false
  }
}

/** 加载任务列表 */
const getTaskList = async () => {
  try {
    // 获得未取消的任务
    tasksLoad.value = true
    const data = await TaskApi.getTaskListByProcessInstanceId(id)
    tasks.value = []
    // 1.1 移除已取消的审批
    data.forEach((task) => {
      if (task.result !== 4) {
        tasks.value.push(task)
      }
    })
    // 1.2 排序，将未完成的排在前面，已完成的排在后面；
    tasks.value.sort((a, b) => {
      // 有已完成的情况，按照完成时间倒序
      if (a.endTime && b.endTime) {
        return b.endTime - a.endTime
      } else if (a.endTime) {
        return 1
      } else if (b.endTime) {
        return -1
        // 都是未完成，按照创建时间倒序
      } else {
        return b.createTime - a.createTime
      }
    })

    let tasksMap = {}
    tasks.value.forEach((item) => {
      if (!tasksMap[item.definitionKey]) tasksMap[item.definitionKey] = { ...item, users: [] }
      tasksMap[item.definitionKey]?.users.push(item.assigneeUser?.nickname)
    })
    currentTasks.value = Object.values(tasksMap)

    // 获得需要自己审批的任务
    runningTasks.value = []
    auditForms.value = []
    loadRunningTask(tasks.value)
  } finally {
    tasksLoad.value = false
  }
}

/**
 * 设置 runningTasks 中的任务
 */
const loadRunningTask = (tasks) => {
  tasks.forEach((task) => {
    if (!isEmpty(task.children)) {
      loadRunningTask(task.children)
    }
    // 2.1 只有待处理才需要
    if (task.result !== 1 && task.result !== 6) {
      return
    }
    // 2.2 自己不是处理人
    if (!task.assigneeUser || task.assigneeUser.id !== userId) {
      return
    }
    // 2.3 添加到处理任务
    runningTasks.value.push({ ...task })
    auditForms.value.push({
      reason: ''
    })
  })
}

const handleScreenShot = () => {
  domtoimage.toPng(formRender.value).then((dataUrl) => {
    downloadByUrl({ fileName: processInstance.value.name, url: dataUrl })
  })
}

const router = useRouter() // 路由
const goBack = () => {
  router.push({ path: returnPath })
}

/** 初始化 */
onMounted(() => {
  getDetail()
})
</script>
<style lang="scss" scoped>
.box-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  .screen-shot-text {
    margin-left: 5px;
  }
}
</style>
