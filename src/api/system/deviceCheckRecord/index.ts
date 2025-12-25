import request from '@/config/axios'

// 查询登录日志列表
export const getDeviceCheckRecord = (params) => {
  return request.get({ url: '/bpm/device-check/getCheckReport', params })
}