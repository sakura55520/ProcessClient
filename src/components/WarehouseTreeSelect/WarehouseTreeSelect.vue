<template>
  <el-tree-select
    ref="treeSelect"
    class="tree-select"
    :model-value="modelValue"
    :data="treeData"
    :render-after-expand="false"
    :props="defaultProps"
    :check-strictly="true"
    :show-checkbox="checkable"
    :multiple="multiple"
    @change="handleChange"
    placeholder="请选择仓库"
    collapse-tags
    :max-collapse-tags="4"
    filterable
  />
</template>

<script lang="ts" setup>
import { defaultProps } from '@/utils/tree'
import * as WarehouseApi from '@/api/model/warehouse'
import { isEmpty } from 'lodash-es'

const props = defineProps({
  modelValue: Object,
  checkable: Boolean,
  multiple: Boolean,
  inOutFlittingDisabled: Boolean
})

const emits = defineEmits(['update:modelValue'])

const handleChange = (value) => {
  let currentValue = value
  if (props.multiple) {
    currentValue = treeSelect.value.getCheckedNodes()?.map((item) => item.id) || []
  }
  emits('update:modelValue', currentValue)
}

const treeSelect = ref()
const treeData = ref<Tree[]>([])

const handleTree = (treeData, newTree) => {
  treeData.forEach((item) => {
    if (item.hide) return
    if (props.inOutFlittingDisabled && !item.inOutFlittingFlag) item.disabled = true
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
