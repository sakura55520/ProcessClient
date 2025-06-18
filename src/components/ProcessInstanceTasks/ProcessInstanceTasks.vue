<template>
  <el-card v-loading="loading" class="box-card process-container">
    <el-timeline v-if="tasks?.length !== 0" class="timeline">
      <el-timeline-item
        class="lineitem"
        v-for="(item, index) in tasks"
        :key="index"
        :icon="getTimelineItemIcon(item)"
        :type="getTimelineItemType(item)"
      >
        <div class="time">
          <div v-if="item.endTime"> {{ formatDate(item?.endTime) }}</div>
          <div v-else-if="item.createTime">
            {{ formatDate(item?.createTime) }}
          </div>
        </div>
        <div class="taskInfo">
          <div style="font-weight: 700">
            {{ item.name }}
            <dict-tag :type="DICT_TYPE.BPM_PROCESS_INSTANCE_RESULT" :value="item.result" />
            <el-button
              style="margin-left: 5px"
              v-if="!isEmpty(item.children)"
              @click="openChildrenTask(item)"
            >
              <Icon icon="ep:memo" />
              子任务
            </el-button>
          </div>
          <div v-if="item.users">
            <span class="value" style="color: #303133">
              {{ (item.users || []).join(',') }}
              <el-tag v-if="item.assigneeUser?.deptName" size="small" type="info">{{
                item.assigneeUser.deptName
              }}</el-tag>
            </span>
          </div>
        </div>
      </el-timeline-item>
    </el-timeline>
    <div v-else class="noTasks">暂无流转数据</div>
    <!-- 子任务  -->
    <ProcessInstanceChildrenTaskList ref="processInstanceChildrenTaskList" />
  </el-card>
</template>
<script lang="ts" setup>
import { formatDate, formatPast2 } from '@/utils/formatTime'
import { propTypes } from '@/utils/propTypes'
import { DICT_TYPE } from '@/utils/dict'
import { isEmpty } from '@/utils/is'
import ProcessInstanceChildrenTaskList from './ProcessInstanceChildrenTaskList.vue'

defineOptions({ name: 'BpmProcessInstanceTaskList' })

const props = defineProps({
  loading: propTypes.bool, // 是否加载中
  tasks: propTypes.arrayOf(propTypes.object) // 流程任务的数组
})

const processWidth = props.tasks.length * 300 + 'px'

/** 获得任务对应的 icon */
const getTimelineItemIcon = (item) => {
  if (item.result === 1) {
    return 'el-icon-time'
  }
  if (item.result === 2) {
    return 'el-icon-check'
  }
  if (item.result === 3) {
    return 'el-icon-close'
  }
  if (item.result === 4) {
    return 'el-icon-remove-outline'
  }
  if (item.result === 5) {
    return 'el-icon-back'
  }
  return ''
}

/** 获得任务对应的颜色 */
const getTimelineItemType = (item) => {
  if (item.result === 1) {
    return 'primary'
  }
  if (item.result === 2) {
    return 'success'
  }
  if (item.result === 3) {
    return 'danger'
  }
  if (item.result === 4) {
    return 'info'
  }
  if (item.result === 5) {
    return 'warning'
  }
  if (item.result === 6) {
    return 'default'
  }
  if (item.result === 7 || item.result === 8) {
    return 'warning'
  }
  return ''
}

/**
 * 子任务
 */
const processInstanceChildrenTaskList = ref()

const openChildrenTask = (item) => {
  processInstanceChildrenTaskList.value.open(item)
}
</script>

<style lang="scss" scoped>
.process-container {
  overflow: auto;
  height: 195px;
}
.timeline {
  display: flex;
  margin-left: 100px;
  padding-top: 40px;
  width: v-bind(processWidth);
  .lineitem {
    min-width: 300px;
    .time {
      position: absolute;
      top: -40px;
      color: #8a909c;
      width: 150px;
      text-align: center;
    }
    .taskInfo {
      margin-top: 10px;
      width: 150px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 10px;
    }
  }
}

.noTasks {
  color: #8f8f8f;
  text-align: center;
  margin-top: 50px;
}

:deep(.el-timeline-item__tail) {
  border-left: none;
  border-top: 2px solid #e4e7ed;
  width: 100%;
  position: absolute;
  top: 5px;
}
:deep(.el-timeline-item__wrapper) {
  padding-left: 0;
  position: absolute;
  top: 10px;
  transform: translateX(-50%);
  text-align: center;
}
:deep(.el-timeline-item__timestamp) {
  font-size: 14px;
}
</style>
