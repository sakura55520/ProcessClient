import request from '@/config/axios'

// 消息通知列表分页
export const getNotificationListPage = (params) => {
  return request.get({ url: `/notification/instance/page`, params })
}

// 消息通知列表详情
export const getNotificationListDetail = (params) => {
  return request.get({ url: `/notification/instance/get`, params })
}

// 修改消息通知列表
export const updateNotificationList = (data) => {
  return request.put({ url: `/notification/instance/update`, data })
}

// 删除消息通知列表
export const deleteNotificationList = (params) => {
  return request.delete({ url: `/notification/instance/delete`, params })
}

// 确认消息
export const ackNotification = (data) => {
  return request.put({ url: `/notification/instance/ack`, data })
}