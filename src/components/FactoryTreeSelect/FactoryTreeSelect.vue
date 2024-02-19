<template>
  <el-tree-select
    ref="treeSelect"
    class="tree-select"
    :model-value="modelValue"
    :data="treeData"
    :render-after-expand="false"
    :props="defaultProps"
    :check-strictly="true"
    @change="handleChange"
    filterable
  />
</template>

<script lang="ts" setup>
import { defaultProps } from '@/utils/tree'
import * as FactoryApi from '@/api/model/factory'
import { isEmpty } from 'lodash-es'

defineProps({
  modelValue: Object
})

const emits = defineEmits(['update:modelValue', 'handleSelected'])

const treeSelect = ref()
const treeData = ref<Tree[]>([])

const handleChange = (value) => {
  emits('update:modelValue', value)
  emits('handleSelected')
}

const getIds = (treeData, ids) => {
  treeData.forEach((item) => {
    if (item.id) ids.push(item.id)
    if (!isEmpty(item.children)) {
      getIds(item.children, ids)
    }
  })
}

const getIdsById = () => {
  const currentTreeData = [treeSelect.value.getCurrentNode()]

  const ids = []
  getIds(currentTreeData, ids)
  return ids
}

defineExpose({
  getIdsById
})

const handleTree = (treeData, newTree) => {
  treeData.forEach((item) => {
    if (item.hide) return

    let node = {
      ...item,
      children: []
    }
    if (!isEmpty(item.childrenTrees)) handleTree(item.childrenTrees, node.children)

    newTree.push(node)
  })
}

const getTree = async () => {
  const data = await FactoryApi.getFactory()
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
