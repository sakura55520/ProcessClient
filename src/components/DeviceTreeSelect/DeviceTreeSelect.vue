<template>
  <el-tree-select
    ref="treeSelect"
    class="tree-select"
    :model-value="modelValue"
    :data="treeData"
    :render-after-expand="false"
    :props="deviceProps"
    :show-checkbox="checkable"
    :multiple="multiple"
    @change="handleChange"
    @check="handleCheck"
    filterable
  />
</template>

<script lang="ts" setup>
import { deviceProps } from '@/utils/tree'
import * as FactoryApi from '@/api/model/factory'
import { isEmpty } from 'lodash-es'

const props = defineProps({
  modelValue: Object,
  checkable: Boolean,
  multiple: Boolean
})

const emits = defineEmits(['update:modelValue'])

const treeSelect = ref()
const treeData = ref<Tree[]>([])

const handleChange = (value) => {
  if (!props.multiple) emits('update:modelValue', value)
}

const handleCheck = () => {
  if (props.multiple) {
    const checkedList = treeSelect.value
      .getCheckedNodes()
      .filter((item) => item.eqpId && !item.hide)
      .map((item) => item.number)
    emits('update:modelValue', checkedList)
  }
}

const handleTree = (treeData, newTree) => {
  treeData.forEach((item) => {
    if (item.hide) return

    let node = {
      ...item,
      disabled: !props.multiple && !item.eqpId,
      children: []
    }
    if (!isEmpty(item.childrenTrees)) handleTree(item.childrenTrees, node.children)

    newTree.push(node)
  })
}

const getTree = async () => {
  const data = await FactoryApi.getEqpTree(0)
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
