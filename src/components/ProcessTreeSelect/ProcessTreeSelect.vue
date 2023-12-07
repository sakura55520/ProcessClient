<template>
  <el-tree-select
    class="tree-select"
    :model-value="modelValue"
    :data="treeData"
    :render-after-expand="false"
    :props="defaultProps"
    :disabled="disabled"
    @change="$emit('update:modelValue', $event)"
    filterable
  />
</template>

<script lang="ts" setup>
import { defaultProps, handleTree } from '@/utils/tree'
import * as ProcessApi from '@/api/model/process'
import { isEmpty } from 'lodash-es'

defineProps({
  modelValue: Object,
  disabled: Boolean
})

const treeData = ref<Tree[]>([])

const getTree = async () => {
  const res = await ProcessApi.getProcessTree()
  const data =
    res?.map((item) => ({
      ...item,
      disabled: item.parentId === 0
    })) || []
  treeData.value = []
  treeData.value.push(...handleTree(data))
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
