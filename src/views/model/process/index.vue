<template>
  <el-tabs v-model="activeName" @tab-change="tabChange">
    <el-tab-pane label="工单规则" name="bpmBind">
      <BpmBind ref="bpmBindRef" />
    </el-tab-pane>
    <el-tab-pane label="流程建模" name="bpmModel">
      <BpmModel ref="bpmModelRef" />
    </el-tab-pane>
    <el-tab-pane label="表单建模" name="bpmForm">
      <BpmForm />
    </el-tab-pane>
  </el-tabs>
</template>
<script lang="ts" setup>
import BpmBind from '@/views/bpm/bind/index.vue'
import BpmModel from '@/views/bpm/model/index.vue'
import BpmForm from '@/views/bpm/form/index.vue'

defineOptions({ name: 'ModelProcess' })
const activeName = ref('bpmBind')
const bpmModelRef = ref()
const bpmBindRef = ref()
const tabChange = (val) => {
  if (val === 'bpmModel') bpmModelRef.value.handleQuery()
  if (val === 'bpmBind') bpmBindRef.value.handleQuery()
}
</script>
