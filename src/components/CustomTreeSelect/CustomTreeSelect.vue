<template>
  <el-tree-select
    :model-value="modelValue"
    @change="$emit('update:modelValue', $event)"
    :data="data"
    :render-after-expand="false"
    filterable
  />
</template>

<script lang="ts" setup>
import * as DeptApi from '@/api/system/dept'

defineProps({
  modelValue: Object
})

const data = ref([
  {
    value: '1',
    label: '碳化硅',
    children: [
      {
        value: '1-1',
        label: 'A区',
        children: [
          {
            value: '1-1-1',
            label: 'A01'
          }
        ]
      }
    ]
  }
])

const getTree = async () => {
  // const res = await DeptApi.getSimpleDeptList()
  // data.value = []
}

/** 初始化 */
onMounted(async () => {
  await getTree()
})
</script>
<style lang="scss" scoped></style>
