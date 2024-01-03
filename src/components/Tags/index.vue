<template>
  <el-tooltip>
    <template #content>
      <div v-for="(value, index) in values" :key="index">{{ value }}</div>
    </template>
    <div class="tag-list">
      <div v-for="(item, index) in list" :key="index">
        <el-tag v-if="item">{{ item }}</el-tag></div
      >
      <el-tag v-if="values?.length > maxCount">+{{ values?.length - maxCount }}</el-tag>
    </div>
  </el-tooltip>
</template>
<script lang="ts" setup>
const props = defineProps({
  values: Array,
  maxCount: {
    required: true,
    type: Number
  }
})

const list = computed(() => {
  return props.values?.filter((item, index) => index < props.maxCount)
})
</script>
<style lang="scss" scoped>
.tag-list {
  display: flex;
  gap: 5px;
  align-items: center;
  justify-content: center;
}
</style>
