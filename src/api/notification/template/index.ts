import request from '@/config/axios'

// 消息通知模版分页
export const getNotificationTemplatePage = (params) => {
  return request.get({ url: `/notification/template/page`, params })
}

// 消息通知模版详情
export const getNotificationTemplateDetail = (params) => {
  return request.get({ url: `/notification/template/get`, params })
}

// 创建消息通知模版
export const createNotificationTemplate = (data) => {
  return request.post({ url: `/notification/template/create`, data })
}

// 修改消息通知模版
export const updateNotificationTemplate = (data) => {
  return request.put({ url: `/notification/template/update`, data })
}

// 删除消息通知模版
export const deleteNotificationTemplate = (params) => {
  return request.delete({ url: `/notification/template/delete`, params })
}

// 获取通知事件渠道列表
export const getNotificationKeys = () => {
  return request.get({ url: `/notification/template/notificationKeys` })
}