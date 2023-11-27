<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1000">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      label-position="left"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="设备名称" prop="eqpName">
            <el-input v-model="formData.eqpName" placeholder="请输入设备名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备编号" prop="eqpNumber">
            <el-input v-model="formData.eqpNumber" placeholder="请输入设备编号" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="类别" prop="category">
            <el-select v-model="formData.category" placeholder="请选择类别">
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_USER_SEX)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="层级" prop="treeId">
            <el-input v-model="formData.treeId" placeholder="请输入设备名称" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="规格型号" prop="eqpModel">
            <el-input v-model="formData.eqpModel" placeholder="请输入设备编号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="固定资产编号" prop="assetNumber">
            <el-input v-model="formData.assetNumber" placeholder="请输入固定资产编号" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="使用部门" prop="departmentId">
            <el-input v-model="formData.departmentId" placeholder="请输入使用部门" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="安装地点" prop="installLocation">
            <el-input v-model="formData.installLocation" placeholder="请输入安装地点" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="生产厂家" prop="manufacturer">
            <el-input v-model="formData.manufacturer" placeholder="请输入生产厂家" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="出厂日期" prop="manufactureDate">
            <el-input v-model="formData.manufactureDate" placeholder="请输入出厂日期" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="使用期限" prop="expiryPeriod">
            <el-input v-model="formData.expiryPeriod" placeholder="请输入使用期限" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="负责人" prop="contactPerson">
            <el-input v-model="formData.contactPerson" placeholder="请输入负责人" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="联系方式" prop="contactInfo">
            <el-input v-model="formData.contactInfo" placeholder="请输入联系方式" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="组件" prop="eqpModuleVos">
            <el-input v-model="formData.eqpModuleVos" placeholder="请输入生产厂家" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { CommonStatusEnum } from '@/utils/constants'
import { defaultProps, handleTree } from '@/utils/tree'
import * as PostApi from '@/api/system/post'
import * as DeptApi from '@/api/system/dept'
import * as UserApi from '@/api/system/user'

defineOptions({ name: 'SystemUserForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  eqpName: '',
  eqpNumber: '',
  category: '',
  treeId: undefined,
  eqpModel: '',
  assetNumber: '',
  departmentId: undefined,
  installLocation: '',
  manufacturer: '',
  manufactureDate: '',
  expiryPeriod: undefined,
  expiryPeriodUnit: '天',
  contactPerson: '',
  contactInfo: '',
  eqpModuleVos: [],
  equipmentPhoto: [],
  documentData: []
})
const formRules = reactive({
  eqpName: [{ required: true, message: '设备名称不能为空', trigger: 'blur' }],
  eqpNumber: [{ required: true, message: '设备编号不能为空', trigger: 'blur' }],
  category: [{ required: true, message: '类别不能为空', trigger: 'blur' }],
  treeId: [{ required: true, message: '层级不能为空', trigger: 'blur' }],
  eqpModel: [{ required: true, message: '规格型号不能为空', trigger: 'blur' }],
  manufacturer: [{ required: true, message: '生产厂家不能为空', trigger: 'blur' }],
  manufactureDate: [{ required: true, message: '出厂日期不能为空', trigger: 'blur' }],
  expiryPeriod: [{ required: true, message: '使用期限不能为空', trigger: 'blur' }],
  eqpModuleVos: [{ required: true, message: '组件不能为空', trigger: 'blur' }]
  // mobile: [
  //   {
  //     pattern: /^(?:(?:\+|00)86)?1(?:3[\d]|4[5-79]|5[0-35-9]|6[5-7]|7[0-8]|8[\d]|9[189])\d{8}$/,
  //     message: '请输入正确的手机号码',
  //     trigger: 'blur'
  //   }
  // ]
})
const formRef = ref() // 表单 Ref
const deptList = ref<Tree[]>([]) // 树形结构
const postList = ref([]) // 岗位列表

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await UserApi.getUser(id)
    } finally {
      formLoading.value = false
    }
  }
  // 加载部门树
  deptList.value = handleTree(await DeptApi.getSimpleDeptList())
  // 加载岗位列表
  postList.value = await PostApi.getSimplePostList()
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
    const data = formData.value as unknown as UserApi.UserVO
    if (formType.value === 'create') {
      await UserApi.createUser(data)
      message.success(t('common.createSuccess'))
    } else {
      await UserApi.updateUser(data)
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
    eqpName: '',
    eqpNumber: '',
    category: '',
    treeId: undefined,
    eqpModel: '',
    assetNumber: '',
    departmentId: undefined,
    installLocation: '',
    manufacturer: '',
    manufactureDate: '',
    expiryPeriod: undefined,
    expiryPeriodUnit: '天',
    contactPerson: '',
    contactInfo: '',
    eqpModuleVos: [],
    equipmentPhoto: [],
    documentData: []
  }
  formRef.value?.resetFields()
}
</script>
