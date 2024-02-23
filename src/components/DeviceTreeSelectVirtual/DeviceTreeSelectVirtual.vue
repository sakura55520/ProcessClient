<template>
  <el-select
    class="tree-select"
    v-model="treeValue"
    placeholder="请选择设备"
    :multiple="multiple"
    :disabled="disabled"
    clearable
    filterable
    :filter-method="filterMethod"
    @clear="handleClear"
  >
    <el-option v-if="treeData.length !== 0" class="placeholder-option" />
    <el-tree-v2
      ref="tree"
      node-key="uuid"
      :data="treeData"
      :props="deviceProps"
      :show-checkbox="checkable"
      :filter-method="filterNode"
      @check-change="handleCheckChange"
      @current-change="handleCurrentChange"
    />
    <template #tag>
      <div class="tag-list">
        <el-tag v-for="item in treeValue.slice(0, 3)" :key="item" type="info">
          <div class="tag">
            <div>{{ eqpMap[item] }}</div>
            <el-icon class="close" @click="handleDelete(item)"><Close /></el-icon>
          </div>
        </el-tag>
        <el-tag v-if="treeValue?.length > 3" type="info">+{{ treeValue?.length - 3 }}</el-tag>
      </div>
    </template>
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

const tree = ref()
const treeValue = ref()
const treeData = ref<Tree[]>([])
const eqpMap = ref({})

const getNodes = (treeData, uuids, checkedList) => {
  treeData.forEach((item) => {
    if (uuids.includes(item.uuid)) checkedList.push(item)
    if (!isEmpty(item.children)) {
      getNodes(item.children, uuids, checkedList)
    }
  })
}

const handleClear = () => {
  emits('update:modelValue', props.multiple ? [] : null)
}

const handleDelete = (uuid) => {
  if (!props.multiple) return
  const checkedList = tree.value
    .getCheckedNodes()
    .filter((item) => item.eqpId && !item.hide && item.uuid !== uuid)
  const value = checkedList.map((item) => {
    delete item.id
    return props.selectKey ? item.eqpId : item
  })
  emits('update:modelValue', value)
}

const handleCheckChange = () => {
  if (!props.multiple) return
  const checkedList = tree.value.getCheckedNodes().filter((item) => item.eqpId && !item.hide)
  const value = checkedList.map((item) => {
    delete item.id
    return props.selectKey ? item.eqpId : item
  })
  emits('update:modelValue', value)
}

const handleCurrentChange = (node) => {
  if (props.multiple) return
  emits('update:modelValue', node?.eqpId)
  emits('handleChange', node?.eqpId)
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

    let uuid = item.levelName + '_' + item.id
    if (item.levelName === 'eqp') eqpMap.value[uuid] = item.name

    let node = {
      ...item,
      uuid,
      disabled: !props.multiple && !item.eqpId,
      moduleId: item.eqpId ? item.childrenTrees?.[0]?.moduleId : undefined,
      children: []
    }

    if (!isEmpty(item.childrenTrees)) handleTree(item.childrenTrees, node.children)

    newTree.push(node)
  })
}

const filterMethod = (value) => {
  tree.value.filter(value)
}

const filterNode = (value: string, node) => {
  if (!value) return true
  return node.name.indexOf(value) !== -1
}

const getTree = async () => {
  const data = await FactoryApi.getEqpTree(1)
  const newTree = []
  handleTree(data, newTree)
  treeData.value = newTree
}

const initTreeValue = () => {
  if (props.multiple) {
    treeValue.value =
      props.modelValue?.map((item) => 'eqp_' + (props.selectKey ? item : item.eqpId)) || []
    tree.value.setCheckedKeys(treeValue.value)
  } else {
    treeValue.value = props.modelValue ? 'eqp_' + props.modelValue : undefined
    tree.value.setCurrentKey(treeValue.value)
  }
}

/** 初始化 */
onMounted(() => {
  getTree()
  initTreeValue()
})
watch(
  () => props.modelValue,
  (val) => {
    if (props.multiple) {
      treeValue.value = val?.map((item) => 'eqp_' + (props.selectKey ? item : item.eqpId)) || []
      setTimeout(() => {
        tree.value.setCheckedKeys(treeValue.value)
      }, 200)
    } else {
      treeValue.value = val ? 'eqp_' + val : undefined
      setTimeout(() => {
        tree.value.setCurrentKey(treeValue.value)
      }, 200)
    }
  }
)
</script>
<style lang="scss" scoped>
.tree-select {
  width: 100%;
}

.placeholder-option {
  display: none;
}

.tag-list {
  display: flex;
  gap: 5px;
  align-items: center;
  justify-content: center;
}

.tag {
  display: flex;
  align-items: center;
  gap: 4px;
}

.close:hover {
  background-color: #909399;
  color: white;
}
</style>
