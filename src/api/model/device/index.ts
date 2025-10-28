import request from '@/config/axios'

// 查询设备列表
export const getDevicePage = (params) => {
  return request.get({ url: '/system/eqp/devices', params })
}

// 查询设备详情
export const getDevice = (id: number) => {
  return request.get({ url: `/system/eqp/${id}/detail` })
}

// 修改设备
export const updateDevice = (data) => {
  return request.put({ url: '/system/eqp', data })
}

// 创建设备
export const createDevice = (data) => {
  return request.post({ url: '/system/eqp', data })
}

// 删除设备
export const deleteDevice = (id: number) => {
  return request.delete({ url: '/system/eqp/' + id })
}

// 导出设备
export const exportDevice = (params) => {
  return request.download({ url: '/system/eqp/export', params })
}

// 下载设备导入模板
export const importDeviceTemplate = () => {
  return request.download({ url: '/system/eqp/exportTemplate' })
}

// 点检台账分页
export const getCheckPage = (params) => {
  return request.get({ url: '/bpm/device-check/ledger-page-new', params })
}

// 点检维修分页
export const getRepairPage = (params) => {
  return request.get({ url: '/bpm/device-repair/ledger-page-new', params })
}

// 点检保养分页
export const getMaintanencePage = (params) => {
  return request.get({ url: '/bpm/device-maintanence/ledger-page-new', params })
}

// 过程管理分页
export const getProcessPage = (params) => {
  return request.get({ url: params.processTypeKey !== 'other' ? `/bpm/device-${params.processTypeKey}/web-my-page` : `/bpm/other-process/page`, params })
}

// 过程管理分页
export const getProcessCount = (params) => {
  return request.get({ url: params.processTypeKey !== 'other' ? `/bpm/device-${params.processTypeKey}/web-my-list-count` : `/bpm/other-process/count`, params })
}

// 过程管理导出
export const exportProcess = (params) => {
  return request.download({ url: `/bpm/device-${params.processTypeKey}/export-excel`, params })
}

// 删除工单
export const deleteProcess = (data) => {
  return request.delete({ url: data.processTypeKey !== 'other' ? `/bpm/device-${data.processTypeKey}/delete` : `/bpm/other-process/delete`, data })
}

// 批量保存sop文档
export const batchSaveSop = (data) => {
  return request.post({ url: '/system/eqp/batchsavesop', data })
}

// 备件寿命分页
export const getLifePage = (params) => {
  return request.get({ url: '/bpm/device-repair/life', params })
}

// 关键备件分页
export const getRepairLifePage = (params) => {
  return request.get({ url: '/system/repair-life/page', params })
}

// 关键备件新增
export const createRepairLife = (data) => {
  return request.post({ url: '/system/repair-life/create', data })
}

// 关键备件修改
export const updateRepairLife = (data) => {
  return request.put({ url: '/system/repair-life/update', data })
}

// 关键备件删除
export const deleteRepairLife = (params) => {
  return request.delete({ url: '/system/repair-life/delete', params })
}

// 获取关键备件列表
export const getKeySpare = (params) => {
  return request.get({ url: '/system/eqp/getKeySpare', params })
}

// 获取关键备件列表
export const getKeySpareAndRepairId = (params) => {
  return request.get({ url: '/system/eqp/getKeySpareAndRepairId', params })
}

// 计算备件寿命
export const countLife = (params) => {
  return request.get({ url: '/system/repair-life/countLife', params })
}

// 修改工单展示
export const updateTaskDisplay = (data) => {
  return request.post({ url: data.processTypeKey !== 'other' ? `/bpm/device-${data.processTypeKey}/display` : `/bpm/other-process/display`, data })
}

// 获取工单各节点耗时
export const getTaskTime = (params) => {
  return request.get({ url: params.processTypeKey !== 'other' ? `/bpm/device-${params.processTypeKey}/getTaskTime` : `/bpm/other-process/getTaskTime`, params })
}

// 获取工单各节点耗时
export const updateTaskTime = (data) => {
  return request.post({ url: data.processTypeKey !== 'other' ? `/bpm/device-${data.processTypeKey}/updateTime` : `/bpm/other-process/updateTime`, data: data.list })
}

export const getStatusModelPage = (params) => {
  return request.get({ url: `/system/eqp-status-model/page`, params })
}

export const getStatusModel = (params) => {
  return request.get({ url: `/system/eqp-status-model/get`, params })
}

export const createStatusModel = (data) => {
  return request.post({ url: `/system/eqp-status-model/create`, data })
}

export const updateStatusModel = (data) => {
  return request.put({ url: `/system/eqp-status-model/update`, data })
}

export const deleteStatusModel = (params) => {
  return request.delete({ url: `/system/eqp-status-model/delete`, params })
}

export const getDefinition = (params) => {
  return request.get({ url: `/system/eqp-status-model/getDefinition`, params })
}

export const updateStatus = (params) => {
  return request.put({ url: `/system/eqp-status-model/change`, params })
}

export const getStatusList = (params) => {
  return request.get({ url: `/system/eqp/getAllStatus`, params })
}

export const getCardConfig = (params) => {
  return request.get({ url: `/system/eqp/getCardConfig`, params })
}

export const updateCardConfig = (data) => {
  return request.post({ url: `/system/eqp/updateCardConfig`, data })
}

// 修改设备在线状态
export const changeDeviceStatus = (data) => {
  return request.put({ url: '/system/eqp/changeDeviceStatus', data })
}

// 设备下线
export const updateDeviceOfflineStatus = (params) => {
  return request.put({ url: '/system/eqp/updateDeviceOfflineStatus', params })
}