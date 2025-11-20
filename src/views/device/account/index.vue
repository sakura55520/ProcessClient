<template>
  <el-collapse v-model="collapseActiveNames" class="work-order">
    <el-collapse-item name="default">
      <template #title>
        <el-tabs class="work-order-tabs" v-model="workOrderActiveName" @click.stop>
          <el-tab-pane label="保养工单" name="maintanence"></el-tab-pane>
          <el-tab-pane label="维修工单" name="repair"></el-tab-pane>
        </el-tabs>
      </template>
      <el-tabs
        v-show="workOrderActiveName === 'maintanence'"
        class="work-order-maintanence-tabs"
        v-model="maintanenceActiveName"
        @click.stop
        @tab-change="handleWorkOrderTabChange"
      >
        <el-tab-pane label="待执行保养计划" name="maintanencePlan">
          <MaintanencePlan />
        </el-tab-pane>
        <el-tab-pane label="执行中保养工单" name="workOrder">
          <WorkOrder ref="maintenanceWorkOrderRef" processTypeKey="maintanence" />
        </el-tab-pane>
      </el-tabs>
      <WorkOrder v-show="workOrderActiveName === 'repair'" processTypeKey="repair" />
    </el-collapse-item>
  </el-collapse>
  <el-button class="switch" type="primary" :icon="isArea ? List : Menu" @click="isArea = !isArea" />
  <AreaAccount v-if="isArea" />
  <TileAccount v-else />
</template>

<script lang="ts" setup>
import AreaAccount from './AreaAccount.vue'
import TileAccount from './TileAccount.vue'
import { Menu, List } from '@element-plus/icons-vue'
import { DICT_TYPE, getDictOptions } from '@/utils/dict'
import WorkOrder from './components/WorkOrder.vue'
import MaintanencePlan from './components/MaintanencePlan.vue'

defineOptions({ name: 'DeviceAccount' })

const collapseActiveNames = ref(['default'])
const workOrderActiveName = ref('maintanence')
const maintanenceActiveName = ref('maintanencePlan')
const isArea = ref(true)

const maintenanceWorkOrderRef = ref()

const handleWorkOrderTabChange = () => {
  if (maintanenceActiveName.value == 'workOrder') maintenanceWorkOrderRef.value.getList()
}

onMounted(() => {
  const options = getDictOptions(DICT_TYPE.DEVICE_ACCOUNT_DEFAULT_LAYOUT)
  const dict = options.find((item) => item.label === '默认值')
  isArea.value = dict?.value === '分区' ? true : false
})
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

.work-order {
  width: calc(100% - 45px);
  border: 1px solid #e4e7ed;
  .work-order-tabs {
    margin-left: 20px;
    margin-right: 20px;
  }
  .work-order-maintanence-tabs {
    margin-left: 40px;
    margin-right: 20px;
  }
}
</style>
