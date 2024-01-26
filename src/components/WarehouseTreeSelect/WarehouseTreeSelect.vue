<template>
  <el-tree-select
    class="tree-select"
    :model-value="modelValue"
    :data="treeData"
    :render-after-expand="false"
    :props="defaultProps"
    :check-strictly="true"
    @change="$emit('update:modelValue', $event)"
    filterable
  />
</template>

<script lang="ts" setup>
import { defaultProps } from '@/utils/tree'
import * as WarehouseApi from '@/api/model/warehouse'
import { isEmpty } from 'lodash-es'

defineProps({
  modelValue: Object
})

const treeData = ref<Tree[]>([])

const handleTree = (treeData, newTree) => {
  treeData.forEach((item) => {
    if (item.hide) return
    if (!item.inOutFlittingFlag) item.disabled = true
    let node = {
      ...item,
      children: []
    }
    if (!isEmpty(item.childrenTrees)) handleTree(item.childrenTrees, node.children)

    newTree.push(node)
  })
}

const getTree = async () => {
  const data = await WarehouseApi.getWarehouse()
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
