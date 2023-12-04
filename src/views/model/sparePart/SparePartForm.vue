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
      <h3>备件基本信息</h3>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="备件名称" prop="repairName">
            <el-input v-model="formData.repairName" placeholder="请输入备件名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="物料编码" prop="repairNumber">
            <el-input v-model="formData.repairNumber" placeholder="请输入物料编码" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="备件类型" prop="categoryVos">
            <el-select
              class="select"
              v-model="formData.categoryVos"
              placeholder="请选择备件类型"
              multiple
              value-key="category"
            >
              <el-option
                v-for="dict in repairCategoryList"
                :key="dict.value"
                :label="dict.label"
                :value="dict"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="备件级别" prop="repairLevel">
            <el-select class="select" v-model="formData.repairLevel" placeholder="请选择备件类型">
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_REPAIR_LEVEL)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value + ''"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="规格型号" prop="repairModel">
            <el-select class="select" v-model="formData.repairModel" placeholder="请选择规格型号">
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_REPAIR_MODEL)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="原厂备件" prop="oemPart">
            <el-select class="select" v-model="formData.oemPart" placeholder="请选择是否为原厂备件">
              <el-option label="是" :value="true" />
              <el-option label="否" :value="false" />
            </el-select>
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
          <el-form-item label="代替配件" prop="replacePartInfos">
            <el-select
              class="select"
              v-model="formData.replacePartInfos"
              placeholder="请选择代替配件"
              multiple
              value-key="replaceId"
            >
              <el-option
                v-for="repair in repairList"
                :key="repair.replaceId"
                :label="repair.repairName"
                :value="repair"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="关联设备" prop="eqpModules">
            <device-tree-select
              v-model:modelValue="formData.eqpModules"
              :multiple="true"
              :checkable="true"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="寿命监控" prop="lifeMonitor">
            <div class="expiry-period">
              <el-form-item prop="expiryPeriod" class="number-box">
                <el-input-number
                  v-model="formData.lifeMonitor"
                  placeholder="请输入额定寿命"
                  :min="0"
                  class="number"
                />
              </el-form-item>
              <el-form-item class="unit">
                <el-select v-model="formData.lifeMonitorUnit">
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
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="单位" prop="repairUnit">
            <el-input v-model="formData.repairUnit" placeholder="请输入单位" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="参考单价" prop="repairCost">
            <div class="expiry-period">
              <el-input-number
                v-model="formData.repairCost"
                placeholder="请输入参考单价"
                :min="0"
                class="number-box"
              />
              <span class="unit"> 元 </span>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <h3
        >备件照片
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
          v-model:modelValue="formData.repairPhotos"
          :file-type="['jpeg', 'png', 'mp4']"
          :limit="10"
          :file-size="20"
        />
      </el-form-item>
      <h3>备件文件</h3>
      <el-form-item>
        <CustomUploadFile
          v-model:modelValue="formData.repairDocuments"
          :file-type="['jpeg', 'png', 'mp4']"
          :limit="10"
          :file-size="20"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as SparePartApi from '@/api/model/sparePart'

defineOptions({ name: 'SystemUserForm' })
const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  repairName: '',
  repairNumber: '',
  categoryVos: [],
  repairLevel: '',
  repairModel: '',
  oemPart: undefined,
  manufacturer: '',
  replacePartInfos: [],
  eqpModules: [],
  lifeMonitorUnit: '天',
  lifeMonitor: undefined,
  repairUnit: '',
  repairCost: undefined,
  repairPhotos: [],
  repairDocuments: []
})
const formRules = reactive({
  repairName: [{ required: true, message: '备件名称不能为空', trigger: 'blur' }],
  repairNumber: [{ required: true, message: '物料编码不能为空', trigger: 'blur' }],
  categoryVos: [{ required: true, message: '备件类型不能为空', trigger: 'blur' }],
  repairModel: [{ required: true, message: '规格型号不能为空', trigger: 'blur' }],
  manufacturer: [{ required: true, message: '生产厂家不能为空', trigger: 'blur' }],
  eqpModules: [{ required: true, message: '关联设备不能为空', trigger: 'blur' }],
  lifeMonitor: [{ required: true, message: '额定寿命不能为空', trigger: 'blur' }],
  repairUnit: [{ required: true, message: '单位不能为空', trigger: 'blur' }]
  // mobile: [
  //   {
  //     pattern: /^(?:(?:\+|00)86)?1(?:3[\d]|4[5-79]|5[0-35-9]|6[5-7]|7[0-8]|8[\d]|9[189])\d{8}$/,
  //     message: '请输入正确的手机号码',
  //     trigger: 'blur'
  //   }
  // ]
})
const formRef = ref() // 表单 Ref

const repairList = ref<any>([])

const repairCategoryList = getIntDictOptions(DICT_TYPE.SYSTEM_REPAIR_CATEGORY).map((item) => ({
  ...item,
  category: item.value
}))

/** 打开弹窗 */
const open = async (type: string, row) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (row) {
    formLoading.value = true
    try {
      formData.value = row
    } finally {
      formLoading.value = false
    }
  }

  const data = await SparePartApi.getSparePartPage({ page: 1, pageSize: 10000 })
  repairList.value = data.list.map((item) => ({ replaceId: item.id, repairName: item.repairName }))
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  console.log(formData.value)
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value
    if (formType.value === 'create') {
      await SparePartApi.createSparePart(data)
      message.success(t('common.createSuccess'))
    } else {
      await SparePartApi.updateSparePart(data)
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
    repairName: '',
    repairNumber: '',
    categoryVos: [],
    repairLevel: '',
    repairModel: '',
    oemPart: undefined,
    manufacturer: '',
    replacePartInfos: [],
    eqpModules: [],
    lifeMonitorUnit: '天',
    lifeMonitor: undefined,
    repairUnit: '',
    repairCost: undefined,
    repairPhotos: [],
    repairDocuments: []
  }
  formRef.value?.resetFields()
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
  }
}
.upload {
  width: 500px;
}
.department-id {
  width: 100%;
}
</style>
