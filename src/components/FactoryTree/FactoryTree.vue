<template>
  <div class="container">
    <el-input v-model="searchText" placeholder="Please enter keyword">
      <template #prefix>
        <img :src="tree_icon" />
      </template>
    </el-input>
    <div class="info">
      <div>
        <img class="grow" :src="grow_icon" @click="expandLevels(levels.length - 1)" />
        <img :src="shrink_icon" @click="expandLevels(0)" />
        <img v-if="editable" :src="add_icon" @click="openForm('create')" />
      </div>
      <div v-if="checkable">
        <div>共计:</div><el-tag class="tag" color="#81cd5c">{{ leafs.length }}</el-tag></div
      >
      <div v-if="checkable">
        <div>已选:</div><el-tag class="tag" color="#81cd5c">{{ checkedList.length }}</el-tag></div
      >
    </div>
    <div class="tree-container">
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
          :props="defaultProps"
          :data="treeData"
          :show-checkbox="checkable"
          :render-after-expand="false"
          :expand-on-click-node="false"
          :filter-node-method="filterNode"
          :default-expanded-keys="[0]"
          @check-change="handleCheckChange"
          @current-change="handleCurrentChange"
          node-key="id"
          highlight-current
        >
          <template #default="{ node, data }">
            <span class="custom-tree-node">
              <span>{{ node.label }}</span>
              <span v-if="editable" class="node-btn">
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
                <el-button
                  type="danger"
                  link
                  style="margin-left: 8px"
                  @click="handleDelete(data.id)"
                >
                  <Icon icon="ep:delete" />
                </el-button>
              </span>
            </span> </template
        ></el-tree>
      </div>
    </div>
  </div>
  <FactoryForm ref="formRef" @success="getTree" />
</template>
<script lang="ts" setup>
import { defaultProps } from '@/utils/tree'
import tree_icon from '@/assets/svgs/tree.svg'
import grow_icon from '@/assets/svgs/grow.svg'
import shrink_icon from '@/assets/svgs/shrink.svg'
import add_icon from '@/assets/svgs/add.svg'
import * as FactoryApi from '@/api/model/factory'
import FactoryForm from './FactoryForm.vue'
import { isEmpty, throttle } from 'lodash-es'

defineProps({
  checkable: Boolean,
  editable: Boolean
})

const emits = defineEmits(['handleSelected', 'handleChecked'])

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const tree = ref()
const leafs = ref([])
const selectLevel = ref(0)
const levels = ref([])
const searchText = ref()
const checkedList = ref([])
const treeData = ref<Tree[]>([])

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

defineExpose({
  getCheckedList,
  setCheckedList
})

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
        levelName: '工厂',
        parentId: 0
      }
    }
  } else {
    nodeInfo = {
      ...info,
      nodeName: info.name
    }
  }
  formRef.value.open(type, nodeInfo)
}

const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await FactoryApi.deleteFactory(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getTree()
  } catch {}
}

const handleTree = (treeData, newTree, levels, leafs) => {
  treeData.forEach((item) => {
    if (item.hide) return

    if (item.levelName && !levels.includes(item.levelName)) levels.push(item.levelName)
    if (item.eqpId) leafs.push(item)

    let node = { ...item, children: [] }
    if (!isEmpty(item.childrenTrees)) handleTree(item.childrenTrees, node.children, levels, leafs)

    newTree.push(node)
  })
}

const getTree = async () => {
  const data = await FactoryApi.getFactory()
  const newTree = []
  const levelList = []
  const leafList = []
  handleTree(data, newTree, levelList, leafList)
  treeData.value = newTree
  levels.value = levelList
  leafs.value = leafList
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
.container {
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
  .tree-container {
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
