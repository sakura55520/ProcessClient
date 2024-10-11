<template>
  <el-button class="switch" type="primary" :icon="isArea ? List : Menu" @click="isArea = !isArea" />
  <AreaAccount v-if="isArea" />
  <TileAccount v-else />
</template>

<script lang="ts" setup>
import AreaAccount from './AreaAccount.vue'
import TileAccount from './TileAccount.vue'
import { Menu, List } from '@element-plus/icons-vue'

const isArea = ref(true)
</script>
<style lang="scss" scoped>
.switch {
  position: absolute;
  top: 50px;
  right: 0px;
  border-radius: 6px 0 0 6px;
  width: 40px;
  height: 40px;
}
</style>
