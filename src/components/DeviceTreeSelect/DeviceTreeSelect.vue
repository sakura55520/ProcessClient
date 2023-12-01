<template>
  <el-tree-select
    ref="treeSelect"
    class="tree-select"
    node-key="uuid"
    v-model="treeValue"
    :data="treeData"
    :render-after-expand="false"
    :props="deviceProps"
    :show-checkbox="checkable"
    :multiple="multiple"
    @change="handleChange"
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

const treeValue = ref()
const treeSelect = ref()
const treeData = ref<Tree[]>([])

const getNode = (treeData, uuid) => {
  treeData.forEach((item) => {
    if (item.uuid === uuid) return item
    if (!isEmpty(item.children)) {
      getNode(item.children, uuid)
    }
  })
}

const getNodes = (treeData, uuids, checkedList) => {
  treeData.forEach((item) => {
    if (uuids.includes(item.uuid)) checkedList.push(item)
    if (!isEmpty(item.children)) {
      getNodes(item.children, uuids, checkedList)
    }
  })
}

const handleChange = () => {
  if (props.multiple) {
    const list: any[] = []
    getNodes(treeData.value, treeValue.value, list)
    const checkedList = list.filter((item) => item.eqpId && !item.hide)
    treeValue.value = checkedList.map((item) => item.uuid)
    emits('update:modelValue', checkedList)
  } else {
    const currentNode: any = getNode(treeData.value, treeValue.value)
    treeValue.value = currentNode?.uuid
    emits('update:modelValue', currentNode)
  }
}

const handleTree = (treeData, newTree) => {
  treeData.forEach((item) => {
    if (item.hide) return

    let node = {
      ...item,
      uuid: item.levelName + '_' + item.id,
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
  if (props.multiple) treeValue.value = props.modelValue?.map((item) => 'eqp_' + item.eqpId) || []
  else treeValue.value = 'eqp_' + props.modelValue?.eqpId || ''
  getTree()
})
</script>
<style lang="scss" scoped>
.tree-select {
  width: 100%;
}
</style>
