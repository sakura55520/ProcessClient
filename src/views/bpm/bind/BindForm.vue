<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="800">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="110px"
    >
      <el-form-item label="工单规则标识" prop="key">
        <el-input
          v-model="formData.key"
          :disabled="!!formData.id"
          placeholder="请输入工单规则标识"
          style="width: 330px"
        />
        <el-tooltip
          v-if="!formData.id"
          class="item"
          content="新建后，流程标识不可修改！"
          effect="light"
          placement="top"
        >
          <i class="el-icon-question" style="padding-left: 5px"></i>
        </el-tooltip>
        <el-tooltip v-else class="item" content="流程标识不可修改！" effect="light" placement="top">
          <i class="el-icon-question" style="padding-left: 5px"></i>
        </el-tooltip>
      </el-form-item>
      <el-form-item label="规则名称" prop="name">
        <el-input v-model="formData.name" clearable placeholder="请输入流程名称" />
      </el-form-item>
      <el-form-item label="规则分类" prop="processTreeId">
        <process-tree-select v-model:modelValue="formData.processTreeId" />
      </el-form-item>
      <el-form-item label="流程绑定" prop="processTreeId">
        <el-select v-model="formData.modelId" clearable placeholder="请选择">
          <el-option v-for="item in modelList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="设备" prop="eqpIds">
        <device-tree-select-virtual
          v-model:modelValue="formData.eqpIds"
          :selectKey="true"
          :multiple="true"
          :checkable="true"
        />
      </el-form-item>
      <el-form-item v-if="showJob" label="定时任务" prop="quartzId">
        <el-select v-model="formData.quartzId" clearable style="width: 100%">
          <el-option v-for="job in jobList" :key="job.id" :label="job.name" :value="job.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="流程描述" prop="description">
        <el-input v-model="formData.description" clearable type="textarea" />
      </el-form-item>
      <el-form-item label="分配规则" prop="description">
        <el-table v-loading="loading" :data="list">
          <el-table-column label="任务名" align="center" prop="taskDefinitionName" />
          <el-table-column label="任务标识" align="center" prop="taskDefinitionKey" />
          <el-table-column label="规则类型" align="center" prop="type" min-width="100">
            <template #default="scope">
              <dict-tag :type="DICT_TYPE.BPM_TASK_ASSIGN_RULE_TYPE" :value="scope.row.type" />
            </template>
          </el-table-column>
          <el-table-column label="规则范围" align="center" prop="options" min-width="100">
            <template #default="scope">
              <el-tag class="mr-5px" :key="option" v-for="option in scope.row.options">
                {{ getAssignRuleOptionName(scope.row.type, option) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="通知方式" align="center" prop="notificationKey">
            <template #default="scope">
              <dict-tag
                v-if="scope.row.notificationKey"
                :type="DICT_TYPE.NOTIFICATION_KEYS"
                :value="scope.row.notificationKey"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" fixed="right">
            <template #default="scope">
              <el-button
                link
                type="primary"
                @click="openForm(scope.row)"
                v-hasPermi="['bpm:task-assign-rule:update']"
              >
                修改
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
  <TaskAssignRuleForm ref="taskAssignRuleFormRef" @success="getTaskAssignRuleList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { ElMessageBox } from 'element-plus'
import * as BindApi from '@/api/bpm/bind'
import * as FormApi from '@/api/bpm/form'
import * as JobApi from '@/api/infra/job'
import { getModelPage, getModelSimplePage } from '@/api/bpm/model'
import * as ModelApi from '@/api/bpm/model'
import * as TaskAssignRuleApi from '@/api/bpm/taskAssignRule'
import * as RoleApi from '@/api/system/role'
import * as DeptApi from '@/api/system/dept'
import * as PostApi from '@/api/system/post'
import * as UserApi from '@/api/system/user'
import * as UserGroupApi from '@/api/bpm/userGroup'
import TaskAssignRuleForm from '../taskAssignRule/TaskAssignRuleForm.vue'

defineOptions({ name: 'BindForm' })

const props = defineProps({
  processTypeMap: Object
})
const showJob = ref(false)

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  key: '',
  formType: 10,
  name: '',
  modelId: undefined,
  category: undefined,
  description: '',
  formId: '',
  formCustomCreatePath: '',
  formCustomViewPath: '',
  processTreeId: undefined,
  eqpIds: [],
  quartzId: undefined
})
const formRules = reactive({
  category: [{ required: true, message: '参数分类不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '参数名称不能为空', trigger: 'blur' }],
  key: [{ required: true, message: '参数键名不能为空', trigger: 'blur' }],
  value: [{ required: true, message: '参数键值不能为空', trigger: 'blur' }],
  visible: [{ required: true, message: '是否可见不能为空', trigger: 'blur' }],
  processTreeId: [{ required: true, message: '流程分类不能为空', trigger: 'blur' }],
  eqpIds: [{ required: true, message: '设备不能为空', trigger: 'blur' }],
  formId: [{ required: true, message: '流程表单不能为空', trigger: 'blur' }],
  modelId: [{ required: true, message: '流程绑定不能为空', trigger: 'blur' }],
  formCustomCreatePath: [{ required: true, message: '表单提交路由不能为空', trigger: 'blur' }],
  formCustomViewPath: [{ required: true, message: '表单查看路由不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
const formList = ref([]) // 流程表单的下拉框的数据
const jobList = ref([]) // 定时任务的下拉框的数据
const modelList = ref([])

const getList = async (processTreeId) => {
  try {
    const data = await ModelApi.getModelSimplePage({
      processTreeId: processTreeId,
      pageSize: 10000
    })
    return data.list
  } catch (e) {
    return []
  }
}

const roleOptions = ref<RoleApi.RoleVO[]>([]) // 角色列表
const deptOptions = ref<DeptApi.DeptVO[]>([]) // 部门列表
const postOptions = ref<PostApi.PostVO[]>([]) // 岗位列表
const userOptions = ref<UserApi.UserVO[]>([]) // 用户列表
const userGroupOptions = ref<UserGroupApi.UserGroupVO[]>([]) // 用户组列表
const taskAssignScriptDictDatas = getIntDictOptions(DICT_TYPE.BPM_TASK_ASSIGN_SCRIPT)

const getAssignRuleOptionName = (type, option) => {
  if (type === 10) {
    for (const roleOption of roleOptions.value) {
      if (roleOption.id === option) {
        return roleOption.name
      }
    }
  } else if (type === 20 || type === 21) {
    for (const deptOption of deptOptions.value) {
      if (deptOption.id === option) {
        return deptOption.name
      }
    }
  } else if (type === 22) {
    for (const postOption of postOptions.value) {
      if (postOption.id === option) {
        return postOption.name
      }
    }
  } else if (type === 30 || type === 31 || type === 32) {
    for (const userOption of userOptions.value) {
      if (userOption.id === option) {
        return userOption.nickname
      }
    }
  } else if (type === 40) {
    for (const userGroupOption of userGroupOptions.value) {
      if (userGroupOption.id === option) {
        return userGroupOption.name
      }
    }
  } else if (type === 50) {
    option = option + '' // 转换成 string
    for (const dictData of taskAssignScriptDictDatas) {
      if (dictData.value === option) {
        return dictData.label
      }
    }
  }
  return '未知(' + option + ')'
}

/** 添加/修改操作 */
const taskAssignRuleFormRef = ref()
const openForm = (row: TaskAssignRuleApi.TaskAssignVO) => {
  taskAssignRuleFormRef.value.open(formData.value.modelId, row)
}

/** 打开弹窗 */
const open = async (type: string, row?) => {
  modelList.value = []
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (row) {
    formLoading.value = true
    try {
      const data = await BindApi.getBind(row.id)
      formData.value = {
        ...data,
        processTreeId: Number(data.model.category)
      }
    } finally {
      formLoading.value = false
    }
  }
  // 获取定时任务的下拉框的数据
  JobApi.getJobList().then((res) => {
    jobList.value = res
  })

  getList(row.processTreeId).then((res) => {
    modelList.value = res
  })

  // 获得角色列表
  RoleApi.getSimpleRoleList().then((res) => {
    roleOptions.value = res
  })
  // 获得部门列表
  DeptApi.getSimpleDeptList().then((res) => {
    deptOptions.value = res
  })
  // 获得岗位列表
  PostApi.getSimplePostList().then((res) => {
    postOptions.value = res
  })
  // 获得用户列表
  UserApi.getSimpleUserList().then((res) => {
    userOptions.value = res
  })
  // 获得用户组列表
  UserGroupApi.getSimpleUserGroupList().then((res) => {
    userGroupOptions.value = res
  })
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const category = formData.value.processTreeId + ''
    const data: any = { ...formData.value, category }
    if (formType.value === 'create') {
      await BindApi.createBind(data)
      // 提示，引导用户做后续的操作
      await ElMessageBox.alert(
        '<strong>新建模型成功！</strong>后续需要执行如下 4 个步骤：' +
          '<div>1. 点击【修改流程】按钮，配置流程的分类、表单信息</div>' +
          '<div>2. 点击【设计流程】按钮，绘制流程图</div>' +
          '<div>3. 点击【分配规则】按钮，设置每个用户任务的审批人</div>' +
          '<div>4. 点击【发布流程】按钮，完成流程的最终发布</div>' +
          '另外，每次流程修改后，都需要点击【发布流程】按钮，才能正式生效！！！',
        '重要提示',
        {
          dangerouslyUseHTMLString: true,
          type: 'success'
        }
      )
    } else {
      await BindApi.updateBind(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    key: '',
    formType: 10,
    name: '',
    category: undefined,
    description: '',
    formId: '',
    modelId: undefined,
    formCustomCreatePath: '',
    formCustomViewPath: '',
    processTreeId: undefined,
    eqpIds: [],
    quartzId: undefined
  }
  formRef.value?.resetFields()
}

watch(
  () => formData.value.processTreeId,
  (val) => {
    if (props.processTypeMap?.[val]?.dictType === 'process_check_type') {
      showJob.value = true
    } else {
      showJob.value = false
      formData.value.quartzId = undefined
    }
  },
  {
    immediate: true
  }
)

const list = ref([])
const loading = ref(false)

const getTaskAssignRuleList = async () => {
  list.value = await TaskAssignRuleApi.getTaskAssignRuleList({ modelId: formData.value.modelId })
}

watch(
  () => formData.value.modelId,
  () => {
    getTaskAssignRuleList()
  },
  {
    immediate: true
  }
)
</script>
