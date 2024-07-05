<template>
  <el-tabs v-model="activeName" @tab-change="tabChange">
    <el-tab-pane label="流程建模" name="bpmModel">
      <BpmModel ref="bpmModelRef" />
    </el-tab-pane>
    <el-tab-pane label="表单建模" name="bpmForm">
      <BpmForm />
    </el-tab-pane>
  </el-tabs>
</template>
<script lang="ts" setup>
import BpmModel from '@/views/bpm/model/index.vue'
import BpmForm from '@/views/bpm/form/index.vue'

defineOptions({ name: 'ModelProcess' })
const activeName = ref('bpmModel')
const bpmModelRef = ref()
const tabChange = (val) => {
  if (val === 'bpmModel') bpmModelRef.value.handleQuery()
}
</script>
