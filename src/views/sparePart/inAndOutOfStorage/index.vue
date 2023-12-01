<template>
  <el-tabs v-model="activeName">
    <el-tab-pane label="出库申请" name="outbound">
      <Outbound />
    </el-tab-pane>
    <el-tab-pane label="入库申请" name="inbound">
      <Inbound />
    </el-tab-pane>
  </el-tabs>
</template>
<script lang="ts" setup>
import Outbound from './Outbound.vue'
import Inbound from './Inbound.vue'

defineOptions({ name: 'InAndOutStorage' })
const activeName = ref('outbound')
</script>
