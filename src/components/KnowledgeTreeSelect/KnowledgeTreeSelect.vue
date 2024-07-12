<template>
  <el-tree-select
    ref="treeSelect"
    class="tree-select"
    :model-value="modelValue"
    :data="treeData"
    :render-after-expand="false"
    :props="knowledgeTreeProps"
    :disabled="disabled"
    :check-strictly="true"
    @change="$emit('update:modelValue', $event)"
    filterable
  />
</template>

<script lang="ts" setup>
import { knowledgeTreeProps } from '@/utils/tree'
import * as RepositoryApi from '@/api/system/repository'
import { isEmpty } from 'lodash-es'

defineProps({
  modelValue: Object,
  disabled: Boolean
})

const treeData = ref<Tree[]>([])

const getTree = async () => {
  const res = await RepositoryApi.getKnowledgeTree()
  treeData.value = res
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
