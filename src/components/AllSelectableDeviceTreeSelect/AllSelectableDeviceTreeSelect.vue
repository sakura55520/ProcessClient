<template>
  <el-tree-select
    ref="treeSelect"
    class="tree-select"
    node-key="uuid"
    v-model="treeValue"
    :data="treeData"
    :render-after-expand="false"
    :props="deviceProps"
    filterable
    placeholder="请选择设备"
    clearable
    :expand-on-click-node="false"
    highlight-current
    @current-change="handleCurrentChange"
    @clear="handleClear"
  />
</template>

<script lang="ts" setup>
import { deviceProps } from '@/utils/tree'
import * as FactoryApi from '@/api/model/factory'
import { isEmpty } from 'lodash-es'

const emits = defineEmits(['handleChange', 'handleClear'])

const treeValue = ref()
const treeSelect = ref()
const treeData = ref<Tree[]>([])

const getNode = (treeData, uuid, result) => {
  treeData.forEach((item) => {
    if (uuid == item.uuid) result.push(item)
    if (!isEmpty(item.children)) {
      getNode(item.children, uuid, result)
    }
  })
}

const getIds = (treeData, ids) => {
  treeData.forEach((item) => {
    if (item.id && item.levelName !== 'eqp') ids.push(item.id)
    if (!isEmpty(item.children)) {
      getIds(item.children, ids)
    }
  })
}

const getIdsByNode = (node) => {
  const currentTreeData = [node]

  const ids = []
  getIds(currentTreeData, ids)
  return ids
}

const handleCurrentChange = (node) => {
  const { levelName, eqpId, uuid } = node
  treeValue.value = uuid
  if (levelName === 'eqp') {
    emits('handleChange', { levelName, eqpId })
  } else {
    let treeIds = getIdsByNode(node)
    emits('handleChange', { levelName, treeIds })
  }
  treeSelect.value.blur()
}

const handleClear = () => {
  emits('handleClear')
}

const handleTree = (treeData, newTree) => {
  treeData.forEach((item) => {
    if (item.hide || item.levelName === 'chamber') return

    let node = {
      ...item,
      uuid: item.levelName + '_' + item.id,
      moduleId: item.eqpId ? item.childrenTrees?.[0]?.moduleId : undefined,
      children: []
    }

    if (!isEmpty(item.childrenTrees)) handleTree(item.childrenTrees, node.children)

    newTree.push(node)
  })
}

const getTree = async () => {
  const data = await FactoryApi.getEqpTree(1)
  const newTree = []
  handleTree(data, newTree)
  treeData.value = newTree
}

/** 初始化 */
onMounted(() => {
  getTree()
})
</script>
<style lang="scss" scoped>
.tree-select {
  width: 100%;
}
</style>
