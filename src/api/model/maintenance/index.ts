import request from '@/config/axios'

// 获取保养计划
export const getMaintenancePlan = (params) => {
  return request.get({ url: '/bpm/maintanence-plan/get', params })
}

// 保养计划分页
export const getMaintenancePlanPage = (params) => {
  return request.get({ url: '/bpm/maintanence-plan/page', params })
}

// 创建保养计划
export const createMaintenancePlan = (data) => {
  return request.post({ url: '/bpm/maintanence-plan/create', data })
}

// 更新保养计划
export const updateMaintenancePlan = (data) => {
  return request.put({ url: '/bpm/maintanence-plan/update', data })
}

// 批量创建保养计划
export const batchCreateMaintenancePlan = (data) => {
  return request.post({ url: '/bpm/maintanence-plan/batch-create', data })
}

// 批量更新保养计划
export const batchUpdateMaintenancePlan = (data) => {
  return request.post({ url: '/bpm/maintanence-plan/batch-update', data })
}

// 删除保养计划
export const deleteMaintenancePlan = (params) => {
  return request.delete({ url: '/bpm/maintanence-plan/delete', params })
}

// 导出保养计划 Excel
export const exportMaintenancePlan = (params) => {
  return request.download({ url: '/bpm/maintanence-plan/export-excel', params })
}

// 导出保养计划模版 Excel
export const exportMaintenancePlanTemplate = (params) => {
  return request.download({ url: '/bpm/maintanence-plan/export-template-excel', params })
}

// 获取保养类型
export const gettMaintenanceType = (params) => {
  return request.get({ url: '/bpm/maintanence-plan/types', params })
}

// 获取保养归属
export const getMaintenanceBelong = (params) => {
  return request.get({ url: '/bpm/maintanence-plan/belongs', params })
}

// 获取保养计划导入模版
export const getMaintenanceExportTemplate = () => {
  return request.download({ url: '/bpm/maintanence-plan/export-template-excel' })
}

// 开始保养
export const startMaintenance = (data) => {
  return request.post({ url: '/bpm/maintanence-plan/start', data })
}

// 开始保养
export const getMaintenancePlanList = (params) => {
  return request.get({ url: '/bpm/maintanence-plan/total-list', params })
}

// 获取需审批的保养计划
export const getApprovalList = () => {
  return request.get({ url: '/bpm/maintanence-plan/approval-list' })
}

// 保养计划审批
export const startApproval = (data) => {
  return request.post({ url: '/bpm/maintanence-plan/approval', data })
}

// 保养计划审批记录
export const getApprovalRecordList = (params) => {
  return request.get({ url: '/bpm/approval/web-my-page', params })
}

// 保养延期记录
export const getDelayRecordList = (params) => {
  return request.get({ url: '/bpm/maintanence-plan-delay/web-my-page', params })
}

// 保养审批取消
export const cancelMaintanencePlan = (data) => {
  return request.delete({ url: '/bpm/process-instance/cancel', data })
}
