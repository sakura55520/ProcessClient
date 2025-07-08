<template>
  <Dialog v-model="dialogVisible" title="设备文档批量导入" width="1000">
    <div class="sop-container">
      <div class="sop-left">
        <div class="sopType">
          <div class="label">
            <div> 文档类型 </div>
            <el-tooltip>
              <template #content>
                <div>请在以下字典中配置选项:</div>
                <div>
                  <span>字典名称: </span
                  ><span class="dict-value">系统配置_设备建模_文档类型</span></div
                >
                <div>
                  <span>字典类型: </span><span class="dict-value">system_device_sopType</span></div
                >
              </template>
              <el-button type="primary" link>?</el-button>
            </el-tooltip>
          </div>
          <el-select class="value" v-model="sopType" placeholder="请选择文档类型">
            <el-option
              v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_DEVICE_SOPTYPE)"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </div>
        <el-upload
          ref="uploadRef"
          v-model:file-list="fileList"
          :action="importUrl + '?sopType=' + sopType"
          :auto-upload="true"
          :headers="uploadHeaders"
          :limit="1"
          :on-error="submitFormError"
          :on-exceed="handleExceed"
          :on-success="submitFormSuccess"
          accept=".xlsx, .xls, .doc, .docx, .pdf"
          drag
        >
          <Icon icon="ep:upload" />
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        </el-upload>
      </div>
      <div class="sop-right">
        <device-tree :checkable="true" @handleChecked="handleChecked" />
      </div>
    </div>
    <template #footer>
      <el-button type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { getAccessToken, getTenantId } from '@/utils/auth'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as DeviceApi from '@/api/model/device'

defineOptions({ name: 'SopImportForm' })

defineProps({
  treeId: String
})

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const uploadRef = ref()
const importUrl = import.meta.env.VITE_UPLOAD_FILE_URL
const uploadHeaders = {
  Authorization: getAccessToken() ? 'Bearer ' + getAccessToken() : null,
  Token: sessionStorage.getItem('Admin-Token'),
  'tenant-id': getTenantId()
} // 上传 Header 头
const fileList = ref([]) // 文件列表
const sopType = ref('维修') // 是否更新已经存在的设备数据
const eqpIds = ref([])

/** 打开弹窗 */
const open = () => {
  dialogVisible.value = true
  resetForm()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const submitForm = async () => {
  if (fileList.value.length == 0) {
    message.error('请上传文件')
    return
  }
  if (eqpIds.value.length == 0) {
    message.error('请选择设备')
    return
  }
  DeviceApi.batchSaveSop({
    eqpIds: eqpIds.value,
    documentDatas: fileList.value
  }).then((res) => {
    if (res) {
      message.success('上传成功')
      dialogVisible.value = false
      emits('success')
    }
  })
}

/** 文件上传成功 */
const emits = defineEmits(['success'])
const submitFormSuccess = (response: any, uploadFile) => {
  if (response.code !== 200) {
    message.error(response.msg)
    resetForm()
  }
  const data = response.data
  uploadFile.id = data.id
  uploadFile.url = data.url
  uploadFile.name = sopType.value + '-' + uploadFile.name
}

/** 上传错误提示 */
const submitFormError = (): void => {
  message.error('上传失败，请您重新上传！')
  resetForm()
}

/** 重置表单 */
const resetForm = () => {
  nextTick(() => {
    uploadRef.value?.clearFiles()
  })
}

/** 文件数超出提示 */
const handleExceed = (): void => {
  message.error('最多只能上传一个文件！')
}

const handleChecked = (checkedList) => {
  eqpIds.value = checkedList?.map((item) => item.eqpId) || []
}
</script>
<style lang="scss" scoped>
.sopType {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  .label {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .value {
    flex: 1;
  }
}

.sop-container {
  width: 100%;
  height: 500px;
  display: flex;
  gap: 50px;

  .sop-left {
    flex: 3;
  }

  .sop-right {
    flex: 2;
  }
}
</style>
