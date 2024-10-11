<template>
  <div class="tree-container">
    <el-input v-model="searchText" placeholder="请输入关键词">
      <template #prefix>
        <img :src="tree_icon" />
      </template>
    </el-input>
    <div class="info">
      <div>
        <img class="grow" :src="grow_icon" @click="expandLevels(levels.length - 1)" />
        <img :src="shrink_icon" @click="expandLevels(0)" />
      </div>
      <div v-if="checkable">
        <div>共计:</div><el-tag class="tag" color="#81cd5c">{{ leafs.length }}</el-tag></div
      >
      <div v-if="checkable">
        <div>已选:</div><el-tag class="tag" color="#81cd5c">{{ checkedList.length }}</el-tag></div
      >
    </div>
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
        <el-anchor>
          <el-tree
            ref="tree"
            :props="defaultProps"
            :data="treeData"
            :show-checkbox="checkable"
            :render-after-expand="false"
            :expand-on-click-node="false"
            :filter-node-method="filterNode"
            :default-expanded-keys="[0]"
            :default-expand-all="defaultExpandAll"
            @check-change="handleCheckChange"
            @current-change="handleCurrentChange"
            node-key="id"
            highlight-current
          >
            <template #default="{ node, data }">
              <el-anchor-link :href="`#${data.paths.replace(' > ', ',')}`">
                <span>{{ node.label }}</span>
              </el-anchor-link>
            </template>
          </el-tree>
        </el-anchor>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { defaultProps } from '@/utils/tree'
import tree_icon from '@/assets/svgs/tree.svg'
import grow_icon from '@/assets/svgs/grow.svg'
import shrink_icon from '@/assets/svgs/shrink.svg'
import * as FactoryApi from '@/api/model/factory'
import { isEmpty, throttle, cloneDeep } from 'lodash-es'

defineProps({
  checkable: Boolean,
  editable: Boolean,
  defaultExpandAll: Boolean
})

const emits = defineEmits(['handleSelected', 'handleChecked'])

const tree = ref()
const leafs = ref([])
const selectLevel = ref(0)
const levels = ref([])
const searchText = ref()
const checkedList = ref([])
const treeData = ref<Tree[]>([])
const treeDataExist = ref(false)

const handleCheckChange = () => {
  checkChange()
}

const checkChange = throttle(
  () => {
    checkedList.value = tree.value.getCheckedNodes().filter((item) => item.eqpId && !item.hide)
    emits('handleChecked', checkedList.value)
  },
  100,
  { trailing: false }
)

const handleCurrentChange = (node) => {
  emits('handleSelected', node)
}

const filterNode = (value: string, data: Tree) => {
  if (!value) return true
  return data.name.includes(value)
}

const getCheckedList = () => {
  return checkedList.value
}

const setCheckedList = (ids: number[]) => {
  tree.value.setCheckedKeys(ids)
}

const getIds = (treeData, ids) => {
  treeData.forEach((item) => {
    if (item.id) ids.push(item.id)
    if (!isEmpty(item.children)) {
      getIds(item.children, ids)
    }
  })
}

const getIdsById = async (id?: number) => {
  if (!treeDataExist.value) await getTree()
  const currentTreeData = id ? [tree.value.getNode(id).data] : treeData.value

  const ids = []
  getIds(currentTreeData, ids)
  return ids
}

defineExpose({
  getCheckedList,
  setCheckedList,
  getIdsById
})

const handleTree = (treeData, newTree, levels, leafs, paths) => {
  treeData.forEach((item) => {
    if (item.hide) return

    if (item.levelName && !levels.includes(item.levelName)) levels.push(item.levelName)
    if (item.eqpId) leafs.push(item)

    const currentPaths = paths + (paths ? ' > ' : '') + item.name
    item.paths = currentPaths

    let node = { ...item, children: [] }
    if (!isEmpty(item.childrenTrees))
      handleTree(item.childrenTrees, node.children, levels, leafs, currentPaths)

    newTree.push(node)
  })
}

const getTree = async () => {
  const data = await FactoryApi.getFactory()
  const newTree = []
  const levelList = []
  const leafList = []
  handleTree(data, newTree, levelList, leafList, '')
  treeData.value = newTree
  levels.value = levelList
  leafs.value = leafList
  treeDataExist.value = true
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

/** 初始化 */
onMounted(() => {
  getTree()
})

watch(searchText, (val) => {
  tree.value.filter(val)
})
</script>
<style lang="scss" scoped>
.tree-container {
  height: 100%;
  width: 100%;
  .info {
    display: flex;
    flex-direction: row-reverse;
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
.tag {
  color: white;
}
</style>
