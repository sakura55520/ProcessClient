<template>
  <el-tooltip placement="left">
    <template #content>
      <div v-for="(value, index) in values" :key="index">
        <el-divider v-if="index !== 0" border-style="dashed" class="divider" />
        <div>工单名称: {{ value.reason }}</div>
        <div>工单编号: {{ value.processInstanceId }}</div>
        <div>当前寿命: {{ value.life }}天</div>
      </div>
    </template>
    <div class="tag-list">
      <div v-for="(item, index) in list" :key="index">
        <el-tag v-if="item.reason">{{ item.reason }}</el-tag></div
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
.divider {
  margin: 8px 0px;
}
</style>
