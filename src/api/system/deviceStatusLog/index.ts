import request from '@/config/axios'

// 查询登录日志列表
export const getEqpStatusChangeLog = (params) => {
  return request.get({ url: '/eqp/status-change-log/page', params })
}