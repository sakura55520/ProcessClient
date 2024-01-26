import request from '@/config/axios'

// 消息通知模版分页
export const getNotificationTemplatePage = (params) => {
  return request.get({ url: `/bpm/eqp-life/page/eqp`, params })
}

// 消息通知模版详情
export const getNotificationTemplateDetail = (params) => {
  return request.get({ url: `/bpm/eqp-life/get`, params })
}

// 创建消息通知模版
export const createNotificationTemplate = (data) => {
  return request.post({ url: `/bpm/eqp-life/create/eqp`, data })
}

// 修改消息通知模版
export const updateNotificationTemplate = (data) => {
  return request.put({ url: `/bpm/eqp-life/update`, data })
}

// 删除消息通知模版
export const deleteNotificationTemplate = (data) => {
  return request.delete({ url: `/bpm/eqp-life/delete`, data })
}
