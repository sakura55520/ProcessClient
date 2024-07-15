<template>
  <div class="tree-container">
    <div class="info">
      <div class="title">知识库分类</div>
      <div>
        <img class="grow" :src="grow_icon" @click="expandLevels(levels.length - 1)" />
        <img :src="shrink_icon" @click="expandLevels(0)" />
        <img :src="add_icon" @click="openForm('create')" />
      </div>
    </div>
    <el-divider class="divider" />
    <div class="levels-tree">
      <div class="levels">
        <div v-for="(level, index) in levels" :key="level">
          <el-button
            class="btn"
            :type="index <= selectLevel ? 'primary' : 'default'"
            @click="expandLevels(index)"
            >{{ level }}</el-button
          >
        </div>
      </div>
      <div class="tree">
        <el-tree
          ref="tree"
          class="tree-select"
          :data="treeData"
          :expand-on-click-node="false"
          :props="knowledgeTreeProps"
          :default-expanded-keys="[0]"
          :render-after-expand="false"
          highlight-current
          node-key="id"
          @current-change="handleNodeClick"
        >
          <template #default="{ node, data }">
            <span class="custom-tree-node">
              <span>{{ node.label }}</span>
              <span class="node-btn">
                <el-button type="primary" link @click="openForm('create', data)">
                  <Icon icon="ep:plus" />
                </el-button>
                <el-button
                  type="primary"
                  link
                  style="margin-left: 8px"
                  @click="openForm('update', data)"
                >
                  <Icon icon="ep:edit" />
                </el-button>
                <el-button type="danger" link style="margin-left: 8px" @click="handleDelete(data)">
                  <Icon icon="ep:delete" />
                </el-button>
              </span>
            </span>
          </template>
        </el-tree>
      </div>
    </div>
  </div>
  <!-- 表单弹窗：添加/修改流程 -->
  <KnowledgeForm ref="formRef" @success="getTree" :treeData="treeData" />
</template>

<script lang="ts" setup>
import * as RepositoryApi from '@/api/system/repository'
import { knowledgeTreeProps } from '@/utils/tree'
import { isEmpty } from 'lodash-es'
import KnowledgeForm from './KnowledgeForm.vue'
import grow_icon from '@/assets/svgs/grow.svg'
import shrink_icon from '@/assets/svgs/shrink.svg'
import add_icon from '@/assets/svgs/add.svg'

defineOptions({ name: 'KnowledgeTree' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const tree = ref()
const treeData = ref<Tree[]>([]) // 树形结构
const levels = ref([])
const selectLevel = ref(0)

const handleTree = (treeData, levels) => {
  treeData.forEach((item) => {
    if (item.levelName && !levels.includes(item.levelName)) levels.push(item.levelName)
    if (!isEmpty(item.childrenTrees)) handleTree(item.childrenTrees, levels)
  })
}

/** 获得部门树 */
const getTree = async () => {
  treeData.value = await RepositoryApi.getKnowledgeTree()
  const levelList = []
  handleTree(treeData.value, levelList)
  levels.value = levelList
  expandTree(treeData.value, selectLevel.value)
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, info?) => {
  let nodeInfo
  if (type === 'create') {
    if (info) {
      const levelIndex = levels.value.findIndex((item) => item === info.levelName)
      nodeInfo = {
        levelName: levels.value[levelIndex + 1],
        parentId: info.id
      }
    } else {
      nodeInfo = {
        levelName: '总级',
        parentId: 0
      }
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
    await RepositoryApi.deleteKnowledgeTree(row)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getTree()
  } catch {}
}

const expandTree = (treeData, expandIndex) => {
  treeData.forEach((item) => {
    const index = levels.value.indexOf(item.levelName as never)
    if (index > -1) {
      const node = tree.value.getNode(item.id)
      if (index < expandIndex) node.expanded = true
      else node.expanded = false
    }
    if (!isEmpty(item.childrenTrees)) expandTree(item.childrenTrees, expandIndex)
  })
}

const expandLevels = (expandIndex) => {
  if (levels.value.length - 1 < expandIndex) return
  selectLevel.value = expandIndex

  expandTree(treeData.value, expandIndex)
}

/** 处理部门被点击 */
const handleNodeClick = async (row: { [key: string]: any }) => {
  emits('node-click', row)
}
const emits = defineEmits(['node-click'])

const getIds = (treeData, ids) => {
  treeData.forEach((item) => {
    if (item.id) ids.push(item.id)
    if (!isEmpty(item.childrenTrees)) {
      getIds(item.childrenTrees, ids)
    }
  })
}

const getIdsById = () => {
  const currentTreeData = [tree.value.getCurrentNode()]

  const ids = []
  getIds(currentTreeData, ids)
  return ids
}

defineExpose({
  getIdsById
})

/** 初始化 */
onMounted(async () => {
  await getTree()
})
</script>
<style lang="scss" scoped>
.tree-container {
  width: 100%;
  .info {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 10px 0px;
    > div {
      display: flex;
      align-items: center;
      gap: 5px;
      > img {
        cursor: pointer;
      }
      .grow {
        transform: rotate(90deg);
      }
    }
  }
  .levels-tree {
    display: flex;
    gap: 10px;
    height: calc(100% - 76px);
    .levels {
      display: flex;
      flex-direction: column;
      gap: 10px;
      .btn {
        width: 65px;
      }
    }
    .tree {
      width: 100%;
      overflow: auto;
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
    }
  }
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
  .node-btn {
    display: none;
  }
}
.custom-tree-node:hover {
  .node-btn {
    display: block;
  }
}
.title {
  font-size: 16px;
}
.divider {
  margin: 8px 0px;
}
</style>
