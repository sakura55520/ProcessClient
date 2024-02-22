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
    placeholder="请选择设备"
    collapse-tags
    :max-collapse-tags="3"
    :disabled="disabled"
    clearable
  />
  <el-select v-model="treeValue" placeholder="请选择设备">
    <el-option v-if="treeData.length !== 0" :style="{ display: 'none' }" />
    123
  </el-select>
</template>

<script lang="ts" setup>
import { deviceProps } from '@/utils/tree'
import * as FactoryApi from '@/api/model/factory'
import { isEmpty } from 'lodash-es'

const props = defineProps({
  modelValue: Number,
  checkable: Boolean,
  multiple: Boolean,
  selectKey: Boolean,
  disabled: Boolean
})

const emits = defineEmits(['update:modelValue', 'handleChange'])

const treeValue = ref()
const treeSelect = ref()
const treeData = ref<Tree[]>([])

const getNodes = (treeData, uuids, checkedList) => {
  treeData.forEach((item) => {
    if (uuids.includes(item.uuid)) checkedList.push(item)
    if (!isEmpty(item.children)) {
      getNodes(item.children, uuids, checkedList)
    }
  })
}

const handleChange = () => {
  const list: any[] = []
  if (props.multiple) {
    getNodes(treeData.value, treeValue.value, list)
    const checkedList = list.filter((item) => item.eqpId && !item.hide)
    treeValue.value = checkedList.map((item) => item.uuid)
    const value = checkedList.map((item) => {
      delete item.id
      return props.selectKey ? item.eqpId : item
    })
    emits('update:modelValue', value)
  } else {
    getNodes(treeData.value, [treeValue.value], list)
    emits('update:modelValue', list[0]?.eqpId)
    emits('handleChange', list[0]?.eqpId)
  }
}

const getSelectNode = () => {
  const list: any[] = []
  getNodes(treeData.value, [treeValue.value], list)
  return list[0]
}

defineExpose({
  getSelectNode
})

const handleTree = (treeData, newTree) => {
  treeData.forEach((item) => {
    if (item.hide || item.levelName === 'chamber') return

    let node = {
      ...item,
      uuid: item.levelName + '_' + item.id,
      disabled: !props.multiple && !item.eqpId,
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
watch(
  () => props.modelValue,
  () => {
    if (props.multiple)
      treeValue.value =
        props.modelValue?.map((item) => 'eqp_' + (props.selectKey ? item : item.eqpId)) || []
    else treeValue.value = props.modelValue ? 'eqp_' + props.modelValue : undefined
  },
  { immediate: true }
)
</script>
<style lang="scss" scoped>
.tree-select {
  width: 100%;
}
</style>
