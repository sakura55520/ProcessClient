<template>
  <el-tooltip>
    <template #content>
      <div v-for="(value, index) in values" :key="index">{{ value }}</div>
    </template>
    <div class="tag-list" :style="{ justifyContent: align || 'center' }">
      <div v-for="(item, index) in list" :key="index">
        <el-tag v-if="item" @click="handleClick(item)" class="tag">{{ item }}</el-tag></div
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
  },
  align: String
})

const emit = defineEmits(['handleClick'])

const list = computed(() => {
  return props.values?.filter((item, index) => index < props.maxCount)
})

const handleClick = (val) => {
  emit('handleClick', val)
}
</script>
<style lang="scss" scoped>
.tag-list {
  display: flex;
  gap: 5px;
  align-items: center;
}
.tag {
  cursor: pointer;
}
</style>
