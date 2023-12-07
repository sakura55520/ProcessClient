<template>
  <el-tabs v-model="activeName">
    <el-tab-pane label="所有任务" name="all">
      <BpmProcessInstance />
    </el-tab-pane>
    <el-tab-pane label="处理中" name="todo">
      <BpmDoneTask />
    </el-tab-pane>
    <el-tab-pane label="已完成" name="done">
      <BpmTodoTask />
    </el-tab-pane>
  </el-tabs>
</template>
<script lang="ts" setup>
import BpmProcessInstance from '@/views/bpm/processInstance/index.vue'
import BpmDoneTask from '@/views/bpm/task/done/index.vue'
import BpmTodoTask from '@/views/bpm/task/todo/index.vue'

defineOptions({ name: 'DeviceProcess' })
const activeName = ref('all')
</script>
