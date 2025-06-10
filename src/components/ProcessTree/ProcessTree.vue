<template>
  <div class="head-container">
    <!-- <el-button type="primary" plain class="add-process" @click="openForm('create')">
      <Icon icon="ep:plus" class="mr-5px" /> 新建分类
    </el-button> -->
    <div class="title">过程分类</div>
    <el-divider class="divider" />
  </div>
  <div class="head-container">
    <el-tree
      ref="treeRef"
      class="tree-select"
      :data="processTree"
      :expand-on-click-node="false"
      :props="defaultProps"
      default-expand-all
      highlight-current
      node-key="id"
      @current-change="handleNodeClick"
    >
      <template #default="{ node, data }">
        <span class="custom-tree-node">
          <div v-if="data.disabled" class="disabled" @click.stop></div>
          <span :class="{ 'disabled-text': data.disabled }">{{ node.label }}</span>
          <span class="node-btn">
            <el-button
              v-if="data.parentId === 0"
              type="primary"
              link
              @click="openForm('create', data)"
            >
              <Icon icon="ep:plus" />
            </el-button>
            <el-button
              v-if="data.parentId != 0"
              type="primary"
              link
              style="margin-left: 8px"
              @click="openForm('update', data)"
            >
              <Icon icon="ep:edit" />
            </el-button>
            <el-button
              v-if="data.parentId != 0"
              type="danger"
              link
              style="margin-left: 8px"
              @click="handleDelete(data)"
            >
              <Icon icon="ep:delete" />
            </el-button>
          </span>
        </span>
      </template>
    </el-tree>
  </div>
  <!-- 表单弹窗：添加/修改流程 -->
  <ProcessForm ref="formRef" @success="getTree" :processTree="processTree" />
</template>

<script lang="ts" setup>
import { ElTree } from 'element-plus'
import * as ProcessApi from '@/api/model/process'
import { defaultProps, handleTree } from '@/utils/tree'
import ProcessForm from './ProcessForm.vue'

defineOptions({ name: 'SystemUserDeptTree' })

const props = defineProps({
  filterable: Boolean,
  disabledParent: Boolean
})

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const processTree = ref<Tree[]>([]) // 树形结构
const treeRef = ref<InstanceType<typeof ElTree>>()

const getProcessList = async () => {
  let res = await ProcessApi.getProcessTree()
  return res || []
}

defineExpose({
  getProcessList
})

/** 获得部门树 */
const getTree = async () => {
  let res = await ProcessApi.getProcessTree()
  if (props.filterable) {
    res = res.filter(
      (item) =>
        item.dictValue === '设备保养' ||
        item.dictValue === '设备点检' ||
        item.dictValue === '设备维修' ||
        item.dictValue === '其他流程' ||
        item.dictType === 'process_maintanence_type' ||
        item.dictType === 'process_check_type' ||
        item.dictType === 'process_repair_type' ||
        item.dictType === 'other_process'
    )
  }
  if (props.disabledParent) res = res.map((item) => ({ ...item, disabled: item.parentId === 0 }))
  processTree.value = []
  processTree.value.push(...handleTree(res))
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, info?) => {
  let nodeInfo
  if (type === 'create') {
    let dictType = ''
    if (info.dictValue === '设备保养') dictType = 'process_maintanence_type'
    if (info.dictValue === '设备点检') dictType = 'process_check_type'
    if (info.dictValue === '设备维修') dictType = 'process_repair_type'
    if (info.dictValue === '其他流程') dictType = 'other_process'
    nodeInfo = {
      parentId: info.id,
      dictType
    }
  } else {
    nodeInfo = info
  }
  formRef.value.open(type, nodeInfo)
}

const handleDelete = async (row) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await ProcessApi.deleteProcessTree(row)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getTree()
  } catch {}
}

/** 处理部门被点击 */
const handleNodeClick = async (row: { [key: string]: any }) => {
  emits('node-click', row)
}
const emits = defineEmits(['node-click'])

/** 初始化 */
onMounted(async () => {
  await getTree()
})
</script>
<style lang="scss" scoped>
.head-container {
  width: 100%;
}
.tree-select {
  width: 100%;
}
.add-process {
  width: 100%;
  margin-bottom: 10px;
}
.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
  position: relative;
  .node-btn {
    display: none;
  }
}
.custom-tree-node:hover {
  .node-btn {
    display: block;
    z-index: 999;
  }
}
.title {
  font-size: 16px;
}
.divider {
  margin: 8px 0px;
}
.disabled-text {
  color: rgba(0, 0, 0, 0.3);
}
.disabled {
  cursor: not-allowed;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
}
</style>
