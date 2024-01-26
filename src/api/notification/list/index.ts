import request from '@/config/axios'

// 消息通知列表分页
export const getNotificationPage = (params) => {
  return request.get({ url: `/bpm/eqp-life/page/eqp`, params })
}

// 消息通知列表详情
export const getNotificationDetail = (params) => {
  return request.get({ url: `/bpm/eqp-life/get`, params })
}
