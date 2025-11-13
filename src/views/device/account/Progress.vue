<template>
  <Dialog v-if="dialogVisible" v-model="dialogVisible" :title="dialogTitle" width="50%" top="5vh">
    <div class="progress-list" style="height: 60vh; overflow-y: auto">
      <div class="progress-item" v-for="(item, index) in progressList" :key="index">
        <div class="flex-row">
          <div style="font-weight: bold; font-size: 16px; color: #303133">{{ item.batchNo }}</div>
          <div class="flex-row">
            <el-tag :type="statusColorMap[item.batchStatus]">{{
              statusMap[item.batchStatus]
            }}</el-tag>
            <div v-if="item.wait" class="flex-row">
              <el-icon><Lock /></el-icon>
              <div>等待前序批次</div>
            </div>
          </div>
        </div>
        <div style="margin-top: 10px">产品编码：{{ item.productCode }}</div>
        <div style="margin-top: 10px"
          >不良品数/片数：{{ item.defectCount }}/{{ item.totalPieces }}</div
        >
        <el-row style="margin-top: 10px">
          <el-col :span="12">
            <div>当前工步</div>
            <div>{{ item.currentProcessName }}</div>
          </el-col>
          <el-col :span="12">
            <div>开始时间</div>
            <div>{{ item.startTime }}</div>
          </el-col>
        </el-row>
        <el-collapse style="margin-top: 10px">
          <el-collapse-item title="子批次信息">
            <template #title>
              <div style="color: #409eff">子批次信息</div>
            </template>
            <template v-if="item.subBatchList?.length > 0">
              <div class="subProgress-list">
                <div
                  class="subProgress-item"
                  v-for="(ele, subIndex) in item.subBatchList || []"
                  :key="subIndex"
                >
                  <div class="flex-row">
                    <div style="font-weight: bold; font-size: 16px"
                      >子批次编号：{{ ele.batchNo }}</div
                    >
                    <el-tag>{{ ele.batchStatus }}</el-tag>
                  </div>
                  <div>片篮号：{{ ele.pieceNo }}</div>
                  <div>不良品数/片数：{{ ele.defectCount }}/{{ ele.totalPieces }}</div>
                </div>
              </div>
            </template>
            <template v-else>
              <div style="width: 100%; text-align: center">暂无数据</div>
            </template>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>
    <template #footer>
      <el-button @click="handleClose">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { ElMessage } from 'element-plus'
import { defineExpose, watch, getCurrentInstance, nextTick, onBeforeUnmount } from 'vue'
import * as MesApi from '@/api/mes'

defineOptions({ name: 'Progress' })

const statusMap = { 0: '待加工', 50: '待执行', 100: '执行中', 150: '待出站', 200: '已出站' }
const statusColorMap = { 0: 'info', 50: 'warning', 100: 'success', 150: 'sucess', 200: 'primary' }

const dialogVisible = ref(false) // 弹窗的是否展示
const eqpCode = ref()
const dialogTitle = ref() // 弹窗的标题
const progressList = ref<any[]>([])

defineExpose({ dialogVisible, eqpCode })

watch(dialogVisible, async (newVal) => {
  if (!newVal) return
  if (!eqpCode.value) return ElMessage.error('设备号不存在！')
  dialogTitle.value = eqpCode.value + ' - 在制品信息'
  let res = await MesApi.getProgressByEqpCode({ eqpCode: eqpCode.value })
  let waitProcess: any[] = res.waitProcess.map((item) => ({
    ...item,
    wait: true
  }))
  progressList.value = [...res.process, ...waitProcess]
})

const handleClose = () => {
  dialogVisible.value = false
}
</script>
<style lang="scss" scoped>
.flex-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
}

.progress-list {
  display: flex;
  flex-direction: column;
  gap: 10px;

  .progress-item {
    border: 1px solid rgba(0, 0, 0, 0.15);
    padding: 10px;
    border-radius: 10px;

    .subProgress-list {
      display: flex;
      flex-direction: column;
      gap: 5px;

      .subProgress-item {
        border: 1px solid rgba(0, 0, 0, 0.15);
        padding: 10px;
        border-radius: 5px;
      }
    }
  }
}
</style>