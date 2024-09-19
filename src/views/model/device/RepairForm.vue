<template>
  <Dialog v-model="dialogVisible" title="添加关联组件" width="1000">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
      <el-form-item label="" label-width="0px" prop="list">
        <div>
          <div class="list-container">
            <div v-for="(item, index) in formData.list" :key="index">
              <div class="list-item">
                <el-form-item
                  :prop="'list.' + index + '.displayName'"
                  :rules="{
                    required: true,
                    message: '备件名称不能为空',
                    trigger: 'change'
                  }"
                  label="备件名称"
                >
                  <el-input
                    style="width: 200px"
                    v-model="formData.list[index].displayName"
                    placeholder="请输入备件名称"
                  />
                </el-form-item>
                <el-form-item
                  :prop="'list.' + index + '.repairIds'"
                  :rules="{
                    required: true,
                    message: '关联备件不能为空',
                    trigger: 'change'
                  }"
                  label="关联备件"
                >
                  <el-select-v2
                    style="width: 400px"
                    v-model="formData.list[index].repairIds"
                    filterable
                    placeholder="请选择关联备件"
                    multiple
                    :options="repairList"
                    clearable
                    collapse-tags
                    :max-collapse-tags="2"
                  />
                </el-form-item>

                <el-button type="danger" link @click="deleteRepair(index)">
                  <Icon icon="ep:delete" />
                </el-button>
              </div>
            </div>
          </div>
          <el-button class="add-btn" type="primary" link @click="addRepair">+ 新增</el-button>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as MaintenanceApi from '@/api/model/maintenance'
import dayjs from 'dayjs'
import * as SparePartApi from '@/api/model/sparePart'

defineOptions({ name: 'RepairForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formData = ref<any>({
  list: undefined
})
const formRules = reactive({
  list: [{ required: true, message: '关联备件不能为空', trigger: ['change'] }]
})
const formRef = ref() // 表单 Ref
const repairList = ref()

/** 打开弹窗 */
const open = async (list) => {
  dialogVisible.value = true
  formData.value = {
    list
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  dialogVisible.value = false
  // 发送操作成功的事件
  emit('success', formData.value.list)
}

const getRepairs = async () => {
  const data = await SparePartApi.getSparePartAll()
  repairList.value = data.map((item) => ({
    label: `${item.repairName}(${item.repairNumber})`,
    value: item.id
  }))
}

const addRepair = () => {
  if (!formData.value.list) formData.value.list = []
  formData.value.list.push({
    displayName: [],
    repairIds: []
  })
}

const deleteRepair = (index) => {
  formData.value.list.splice(index, 1)
}

onMounted(() => {
  getRepairs()
})
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}

.list-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  .list-item {
    display: flex;
    align-items: center;
    gap: 10px;
    .list-select {
      width: 350px;
    }
  }
}

.add-btn {
  margin-top: 20px;
  margin-left: 20px;
}
</style>
