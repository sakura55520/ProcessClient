<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1000" :scroll="true" :maxHeight="600">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      label-position="left"
    >
      <h3>设备基本信息</h3>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="设备编号" prop="eqpNumber">
            <el-input v-model="formData.eqpNumber" placeholder="请输入设备编号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备名称" prop="eqpName">
            <el-input v-model="formData.eqpName" placeholder="请输入设备名称" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="出厂编号" prop="factoryNumber">
            <el-input v-model="formData.factoryNumber" placeholder="请输入出厂编号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item prop="process">
            <template #label>
              <div class="label">
                <div> 工序 </div>
                <el-tooltip>
                  <template #content>
                    <div>请在以下字典中配置选项:</div>
                    <div>
                      <span>字典名称: </span
                      ><span class="dict-value">系统配置_设备建模_工序</span></div
                    >
                    <div>
                      <span>字典类型: </span><span class="dict-value">system_eqp_process</span></div
                    >
                  </template>
                  <el-button type="primary" link>?</el-button>
                </el-tooltip>
              </div>
            </template>
            <el-select
              class="select"
              v-model="formData.process"
              placeholder="请选择工序"
              filterable
            >
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_EQP_PROCESS)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item prop="category">
            <template #label>
              <div class="label">
                <div> 类别 </div>
                <el-tooltip>
                  <template #content>
                    <div>请在以下字典中配置选项:</div>
                    <div>
                      <span>字典名称: </span
                      ><span class="dict-value">系统配置_设备管理_设备类别</span></div
                    >
                    <div>
                      <span>字典类型: </span
                      ><span class="dict-value">system_eqp_category</span></div
                    >
                  </template>
                  <el-button type="primary" link>?</el-button>
                </el-tooltip>
              </div>
            </template>
            <el-select
              class="select"
              v-model="formData.category"
              placeholder="请选择类别"
              filterable
            >
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_EQP_CATEGORY)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="层级" prop="treeId">
            <factory-tree-select v-model:modelValue="formData.treeId" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item prop="eqpModel">
            <template #label>
              <div class="label">
                <div> 规格型号 </div>
                <el-tooltip>
                  <template #content>
                    <div>请在以下字典中配置选项:</div>
                    <div>
                      <span>字典名称: </span
                      ><span class="dict-value">系统配置_设备管理_规格型号</span></div
                    >
                    <div>
                      <span>字典类型: </span><span class="dict-value">system_eqp_model</span></div
                    >
                  </template>
                  <el-button type="primary" link>?</el-button>
                </el-tooltip>
              </div>
            </template>
            <el-select
              class="select"
              v-model="formData.eqpModel"
              placeholder="请选择规格型号"
              filterable
            >
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_EQP_MODEL)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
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
          <el-form-item prop="eqpType">
            <template #label>
              <div class="label">
                <div> 设备类型 </div>
                <el-tooltip>
                  <template #content>
                    <div>请在以下字典中配置选项:</div>
                    <div>
                      <span>字典名称: </span
                      ><span class="dict-value">系统配置_设备建模_设备类型</span></div
                    >
                    <div>
                      <span>字典类型: </span><span class="dict-value">system_eqp_type</span></div
                    >
                  </template>
                  <el-button type="primary" link>?</el-button>
                </el-tooltip>
              </div>
            </template>
            <el-select
              class="select"
              v-model="formData.eqpType"
              placeholder="请选择设备类型"
              filterable
            >
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_EQP_TYPE)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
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
          <el-form-item prop="inspectionStatus">
            <template #label>
              <div class="label">
                <div> 验收状态 </div>
                <el-tooltip>
                  <template #content>
                    <div>请在以下字典中配置选项:</div>
                    <div>
                      <span>字典名称: </span
                      ><span class="dict-value">系统配置_设备建模_验收状态</span></div
                    >
                    <div>
                      <span>字典类型: </span
                      ><span class="dict-value">system_eqp_inspectionStatus</span></div
                    >
                  </template>
                  <el-button type="primary" link>?</el-button>
                </el-tooltip>
              </div>
            </template>
            <el-select
              class="select"
              v-model="formData.inspectionStatus"
              placeholder="请选择验收状态"
              filterable
            >
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_EQP_INSPECTIONSTATUS)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item prop="eqpStatus">
            <template #label>
              <div class="label">
                <div> 设备状态 </div>
                <el-tooltip>
                  <template #content>
                    <div>请在以下字典中配置选项:</div>
                    <div>
                      <span>字典名称: </span
                      ><span class="dict-value">系统配置_设备建模_设备状态</span></div
                    >
                    <div>
                      <span>字典类型: </span
                      ><span class="dict-value">system_eqp_eqpStatus</span></div
                    >
                  </template>
                  <el-button type="primary" link>?</el-button>
                </el-tooltip>
              </div>
            </template>
            <el-select
              class="select"
              v-model="formData.eqpStatus"
              placeholder="请选择设备状态"
              filterable
            >
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_EQP_EQPSTATUS)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="计划验收时间" prop="planInspectionTime">
            <el-date-picker
              style="width: 100%"
              v-model="formData.planInspectionTime"
              type="datetime"
              placeholder="请输入计划验收时间"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="实际验收时间" prop="actualInspectionTime">
            <el-date-picker
              style="width: 100%"
              v-model="formData.actualInspectionTime"
              type="datetime"
              placeholder="请输入实际验收时间"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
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
          <el-form-item label="入厂时间" prop="manufactureDate">
            <el-date-picker
              style="width: 100%"
              v-model="formData.manufactureDate"
              type="datetime"
              placeholder="请输入入厂时间"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="使用期限" prop="expiryPeriod">
            <div class="expiry-period">
              <el-form-item prop="expiryPeriod" class="number-box">
                <el-input-number
                  v-model="formData.expiryPeriod"
                  placeholder="请输入使用期限"
                  :min="0"
                  class="number"
                />
              </el-form-item>
              <el-form-item class="unit">
                <el-select v-model="formData.expiryPeriodUnit">
                  <el-option
                    v-for="dict in ['天', '月', '年']"
                    :key="dict"
                    :label="dict"
                    :value="dict"
                  />
                </el-select>
              </el-form-item>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item prop="department">
            <template #label>
              <div class="label">
                <div> 使用部门 </div>
                <el-tooltip>
                  <template #content>
                    <div>请在以下字典中配置选项:</div>
                    <div>
                      <span>字典名称: </span
                      ><span class="dict-value">系统配置_设备建模_使用部门</span></div
                    >
                    <div>
                      <span>字典类型: </span
                      ><span class="dict-value">system_eqp_department</span></div
                    >
                  </template>
                  <el-button type="primary" link>?</el-button>
                </el-tooltip>
              </div>
            </template>
            <el-select
              class="select"
              v-model="formData.department"
              placeholder="请选择部门"
              filterable
            >
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_EQP_DEPARTMENT)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value + ''"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="组件">
        <div class="eqp-module">
          <div class="module-header"
            ><div class="module-type"
              ><div>组件类型</div>
              <el-tooltip>
                <template #content>
                  <div>请在以下字典中配置选项:</div>
                  <div>
                    <span>字典名称: </span
                    ><span class="dict-value">系统配置_设备管理_组件类型</span></div
                  >
                  <div>
                    <span>字典类型: </span><span class="dict-value">module_type_name</span></div
                  >
                </template>
                <el-button type="primary" link>?</el-button>
              </el-tooltip></div
            ><div>组件名称</div>
            <div>备件</div>
          </div>
          <div v-for="(eqpModuleVo, index) in formData.eqpModuleVos" :key="index">
            <div class="module-container">
              <el-form-item
                :prop="'eqpModuleVos.' + index + '.moduleTypeName'"
                :rules="{
                  required: true,
                  message: '组件类型不能为空',
                  trigger: 'blur'
                }"
              >
                <el-select
                  class="module-input"
                  v-model="eqpModuleVo.moduleTypeName"
                  placeholder="请选择组件类型"
                >
                  <el-option
                    v-for="dict in getIntDictOptions(DICT_TYPE.MODULE_TYPE_NAME)"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item
                :prop="'eqpModuleVos.' + index + '.moduleName'"
                :rules="{
                  required: true,
                  message: '组件名称不能为空',
                  trigger: 'blur'
                }"
              >
                <el-input
                  class="module-input"
                  v-model="eqpModuleVo.moduleName"
                  placeholder="请输入组件名称"
                />
              </el-form-item>

              <el-form-item :prop="'eqpModuleVos.' + index + '.repairVos'">
                <div class="repairs">
                  <Tags
                    :values="eqpModuleVo.repairVos?.map((item) => item.displayName)"
                    :maxCount="2"
                    align="start"
                  />
                  <el-button
                    type="primary"
                    text
                    @click="handleEditRepair(eqpModuleVo.repairVos || [], index)"
                    >+ 备件</el-button
                  >
                </div>
              </el-form-item>

              <el-button type="danger" link @click="deleteModule(index)">
                <Icon icon="ep:delete" />
              </el-button>
            </div>
          </div>
          <el-button type="primary" link @click="addModule">+ 组件</el-button>
        </div>
      </el-form-item>
      <el-form-item label="负责人" prop="persons">
        <div class="eqp-module">
          <div class="module-header"><div>名称</div><div>联系方式</div><div>备注</div></div>
          <div v-for="(person, index) in formData.persons" :key="index">
            <div class="module-container">
              <el-form-item :prop="'persons.' + index + '.name'">
                <el-input class="module-input" v-model="person.name" placeholder="请输入名称" />
              </el-form-item>
              <el-form-item :prop="'persons.' + index + '.tel'">
                <el-input class="module-input" v-model="person.tel" placeholder="请输入联系方式" />
              </el-form-item>
              <el-form-item :prop="'persons.' + index + '.remark'">
                <el-input class="module-input" v-model="person.remark" placeholder="请输入备注" />
              </el-form-item>
              <el-button type="danger" link @click="deletePerson(index)">
                <Icon icon="ep:delete" />
              </el-button>
            </div>
          </div>
          <el-button type="primary" link @click="addPerson">+ 负责人</el-button>
        </div>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入备注" />
      </el-form-item>
      <h3
        >设备照片
        <el-tooltip placement="right">
          <template #content>
            <div>1.上传设备照片或视频</div>
            <div>2.视频小于20M</div>
          </template>
          <el-button type="primary" link>?</el-button></el-tooltip
        ></h3
      >
      <el-form-item>
        <CustomUploadFile
          v-model:modelValue="formData.equipmentPhotos"
          :file-type="['jpeg', 'png', 'mp4']"
          :limit="10"
          :file-size="20"
        />
      </el-form-item>
      <h3>文档资料</h3>
      <el-form-item>
        <el-upload
          v-model:file-list="formData.documentDatas"
          action="#"
          :show-file-list="true"
          :auto-upload="false"
          :on-preview="handlePreview"
          :disabled="disabled"
        >
          <div class="doc">
            <el-button type="primary" class="upload" @click="handleSopImport"
              ><Icon icon="ep:upload-filled" />选取文件</el-button
            >
            <div style="font-size: 12px"> 大小不超过 <b style="color: #f56c6c">30MB</b> </div>
            <div style="font-size: 12px">
              格式为 <b style="color: #f56c6c">xlsx,xls,doc,docx,pdf</b> 的文件
            </div>
          </div>
        </el-upload>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
    <!-- 设备文档批量导入对话框 -->
    <SopImportForm ref="SopImportFormRef" @success="handleSopChange" />
  </Dialog>
  <RepairForm ref="repairFormRef" @success="handleRepairChange" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as DeviceApi from '@/api/model/device'
import * as DeptApi from '@/api/system/dept'
import { defaultProps, handleTree } from '@/utils/tree'
import dayjs from 'dayjs'
import { isEmpty } from 'lodash-es'
import SopImportForm from './SopImportForm.vue'
import RepairForm from './RepairForm.vue'
import { downloadByUrl } from '@/utils/filt'
import { UploadProps } from 'element-plus'

defineOptions({ name: 'SystemUserForm' })
const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref<any>({
  id: undefined,
  eqpName: '',
  eqpNumber: '',
  category: '',
  treeId: undefined,
  eqpModel: '',
  assetNumber: '',
  department: undefined,
  installLocation: '',
  manufacturer: '',
  manufactureDate: '',
  expiryPeriod: undefined,
  expiryPeriodUnit: '天',
  eqpModuleVos: [],
  equipmentPhotos: [],
  documentDatas: [],
  persons: [],
  remark: '',
  factoryNumber: '',
  process: '',
  eqpType: '',
  inspectionStatus: '',
  eqpStatus: '',
  planInspectionTime: '',
  actualInspectionTime: ''
})
const formRules = reactive({
  eqpName: [{ required: true, message: '设备名称不能为空', trigger: 'blur' }],
  eqpNumber: [{ required: true, message: '设备编号不能为空', trigger: 'blur' }],
  category: [{ required: true, message: '类别不能为空', trigger: 'blur' }],
  treeId: [{ required: true, message: '层级不能为空', trigger: 'blur' }],
  eqpModel: [{ required: true, message: '规格型号不能为空', trigger: 'blur' }],
  manufacturer: [{ required: true, message: '生产厂家不能为空', trigger: 'blur' }],
  manufactureDate: [{ required: true, message: '入厂日期不能为空', trigger: 'blur' }],
  expiryPeriod: [{ required: true, message: '使用期限不能为空', trigger: 'blur' }],
  eqpModuleVos: [{ required: true, message: '组件不能为空', trigger: 'blur' }],
  department: [{ required: true, message: '使用部门不能为空', trigger: 'blur' }]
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

const addModule = () => {
  formData.value.eqpModuleVos.push({
    moduleTypeName: '',
    moduleName: ''
  })
}

const deleteModule = (index) => {
  const eqpModuleVos = [...formData.value.eqpModuleVos]
  eqpModuleVos.splice(index, 1)
  formData.value.eqpModuleVos = eqpModuleVos
}

const addPerson = () => {
  formData.value.persons.push({
    name: '',
    tel: '',
    remark: ''
  })
}

const deletePerson = (index) => {
  const persons = [...formData.value.persons]
  persons.splice(index, 1)
  formData.value.persons = persons
}

/** 设备文档导入 */
const SopImportFormRef = ref()
const disabled = ref(false)
const handleSopImport = (e) => {
  disabled.value = true
  setTimeout(() => {
    disabled.value = false
  }, 200)
  SopImportFormRef.value.open()
}

const handleSopChange = (value) => {
  formData.value.documentDatas.push(value)
}

// 预览上传文件
const handlePreview: UploadProps['onPreview'] = (uploadFile) => {
  downloadByUrl({ fileName: uploadFile.name, url: uploadFile.url })
}

/** 打开弹窗 */
const open = async (type: string, row?) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (row) {
    formLoading.value = true
    try {
      formData.value = {
        ...row,
        manufactureDate: dayjs(row.manufactureDate).format('YYYY-MM-DD HH:mm:ss'),
        planInspectionTime: row.planInspectionTime
          ? dayjs(row.planInspectionTime).format('YYYY-MM-DD HH:mm:ss')
          : '',
        actualInspectionTime: row.actualInspectionTime
          ? dayjs(row.actualInspectionTime).format('YYYY-MM-DD HH:mm:ss')
          : '',
        inspectionStatus: row.inspectionStatus + '',
        department: row.dept?.name,
        persons: isEmpty(row.persons) ? [] : row.persons,
        eqpModuleVos: isEmpty(row.eqpModuleVos) ? [] : row.eqpModuleVos
      }
    } finally {
      formLoading.value = false
    }
  }

  // 加载部门树
  deptList.value = handleTree(await DeptApi.getSimpleDeptList())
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
    const data = formData.value
    if (formType.value === 'create') {
      await DeviceApi.createDevice(data)
      message.success(t('common.createSuccess'))
    } else {
      await DeviceApi.updateDevice(data)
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
    department: undefined,
    installLocation: '',
    manufacturer: '',
    manufactureDate: '',
    expiryPeriod: undefined,
    expiryPeriodUnit: '天',
    eqpModuleVos: [],
    equipmentPhotos: [],
    documentDatas: [],
    persons: [],
    remark: '',
    factoryNumber: '',
    process: '',
    eqpType: '',
    inspectionStatus: '',
    eqpStatus: '',
    planInspectionTime: '',
    actualInspectionTime: ''
  }
  formRef.value?.resetFields()
}

const selectedModuleIndex = ref()

const repairFormRef = ref()
const handleEditRepair = (list, index) => {
  selectedModuleIndex.value = index
  repairFormRef.value.open([...list])
}

const handleRepairChange = (data) => {
  formData.value.eqpModuleVos[selectedModuleIndex.value].repairVos = data
}
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}

.expiry-period {
  width: 100%;
  display: flex;
  gap: 20px;
  align-items: center;
  .number-box {
    flex: 1;
    .number {
      width: 100%;
    }
  }

  .unit {
    width: 60px;
  }
}

.eqp-module {
  padding: 14px;
  border: 1px dashed #ccc;
  .module-header {
    display: flex;
    gap: 20px;
    > div {
      width: 200px;
    }
  }
  .module-container {
    display: flex;
    gap: 20px;
    margin-bottom: 20px;
    .module-input {
      width: 200px;
    }
    .repairs {
      width: 250px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  }
}
.upload {
  width: 500px;
}
.department-id {
  width: 100%;
}
.label {
  display: flex;
  align-items: center;
  justify-content: center;
}
.dict-value {
  margin-left: 5px;
}
.module-type {
  display: flex;
  align-items: center;
}

.doc {
  display: flex;
  flex-direction: column;
}

.upload {
  width: 104px;
}
</style>
