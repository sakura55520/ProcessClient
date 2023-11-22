<template>
  <div class="head-container">
    <!-- <el-input v-model="deptName" class="mb-20px" clearable placeholder="请输入部门名称">
      <template #prefix>
        <Icon icon="ep:search" />
      </template>
    </el-input> -->
    <el-button type="primary" plain class="add-process" @click="openForm('create')">
      <Icon icon="ep:plus" class="mr-5px" /> 新建分类
    </el-button>
  </div>
  <div class="head-container">
    <el-tree
      ref="treeRef"
      :data="processTree"
      :expand-on-click-node="false"
      :filter-node-method="filterNode"
      :props="defaultProps"
      default-expand-all
      highlight-current
      node-key="id"
      @node-click="handleNodeClick"
    >
      <template #default="{ node, data }">
        <span class="custom-tree-node">
          <span>{{ node.label }}</span>
          <span class="node-btn">
            <el-button type="primary" link @click="openForm('create', null, data.id)">
              <Icon icon="ep:plus" />
            </el-button>
            <el-button
              type="primary"
              link
              style="margin-left: 8px"
              @click="openForm('update', data, data.parentId)"
            >
              <Icon icon="ep:edit" />
            </el-button>
            <el-button type="danger" link style="margin-left: 8px" @click="handleDelete(data.id)">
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
import * as DeptApi from '@/api/system/dept'
import { defaultProps, handleTree } from '@/utils/tree'
import ProcessForm from './ProcessForm.vue'

defineOptions({ name: 'SystemUserDeptTree' })

const deptName = ref('')
const processTree = ref<Tree[]>([]) // 树形结构
const treeRef = ref<InstanceType<typeof ElTree>>()

/** 获得部门树 */
const getTree = async () => {
  const res = await DeptApi.getSimpleDeptList()
  processTree.value = []
  processTree.value.push(...handleTree(res))
}

/** 基于名字过滤 */
const filterNode = (name: string, data: Tree) => {
  if (!name) return true
  return data.name.includes(name)
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, processTypeInfo?, parentId?: number) => {
  formRef.value.open(type, processTypeInfo, parentId)
}

const handleDelete = (id: number) => {
  console.log(id)
}

/** 处理部门被点击 */
const handleNodeClick = async (row: { [key: string]: any }) => {
  emits('node-click', row)
}
const emits = defineEmits(['node-click'])

/** 监听deptName */
watch(deptName, (val) => {
  treeRef.value!.filter(val)
})

/** 初始化 */
onMounted(async () => {
  await getTree()
})
</script>
<style lang="scss" scoped>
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
  .node-btn {
    display: none;
  }
}
.custom-tree-node:hover {
  .node-btn {
    display: block;
  }
}
</style>
