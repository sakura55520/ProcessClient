<template>
  <el-tabs v-model="activeName">
    <el-tab-pane label="设备信息" name="info">
      <DeviceInfo />
    </el-tab-pane>
    <el-tab-pane label="设备状态" name="status">
      <DeviceStatus />
    </el-tab-pane>
  </el-tabs>
</template>
<script lang="ts" setup>
import DeviceInfo from './DeviceInfo.vue'
import DeviceStatus from './DeviceStatus.vue'

defineOptions({ name: 'ModelDevice' })

const activeName = ref('info')
</script>