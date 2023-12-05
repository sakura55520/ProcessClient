<template>
  <el-card v-loading="loading" class="box-card process-container">
    <el-timeline class="timeline">
      <el-timeline-item
        class="lineitem"
        v-for="(item, index) in tasks"
        :key="index"
        :icon="getTimelineItemIcon(item)"
        :type="getTimelineItemType(item)"
      >
        <p style="font-weight: 700">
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
        </p>
        <el-card :body-style="{ padding: '10px' }">
          <div v-if="item.assigneeUser" class="taskInfo">
            <span class="label"> 审批人： </span>
            <span class="value" style="color: #303133">
              {{ item.assigneeUser.nickname }}
              <el-tag size="small" type="info">{{ item.assigneeUser.deptName }}</el-tag>
            </span>
          </div>
          <div v-if="item.createTime" class="taskInfo">
            <sapn class="label">创建时间：</sapn>
            <sapn class="value">
              {{ formatDate(item?.createTime) }}
            </sapn>
          </div>
          <div v-if="item.endTime" class="taskInfo">
            <sapn class="label"> 审批时间： </sapn>
            <sapn class="value">
              {{ formatDate(item?.endTime) }}
            </sapn>
          </div>
          <div v-if="item.durationInMillis" class="taskInfo">
            <span class="label"> 耗时： </span>
            <span class="value">
              {{ formatPast2(item?.durationInMillis) }}
            </span>
          </div>
          <div v-if="item.reason" class="reason">
            <el-tag :type="getTimelineItemType(item)">{{ item.reason }}</el-tag>
          </div>
        </el-card>
      </el-timeline-item>
    </el-timeline>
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
}
.timeline {
  display: flex;
  height: 250px;
  margin-left: 100px;
  width: v-bind(processWidth);
  .lineitem {
    min-width: 300px;
  }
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

.taskInfo {
  .label {
    display: inline-block;
    width: 80px;
    text-align: right;
  }
  .value {
    color: #8a909c;
    display: inline-block;
    min-width: 150px;
    text-align: left;
  }
}
.reason {
  margin-top: 5px;
}
</style>
