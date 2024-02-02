import request from '@/config/axios'

// 设备寿命预警分页
export const getDeviceLifePage = (params) => {
  return request.get({ url: `/bpm/eqp-life/page/eqp`, params })
}

// 设备寿命预警详情
export const getDeviceLifeDetail = (params) => {
  return request.get({ url: `/bpm/eqp-life/get/eqp`, params })
}

// 创建设备寿命预警
export const createDeviceLife = (data) => {
  return request.post({ url: `/bpm/eqp-life/create/eqp`, data })
}

// 修改设备寿命预警
export const updateDeviceLife = (data) => {
  return request.put({ url: `/bpm/eqp-life/update/eqp`, data })
}

// 删除设备寿命预警
export const deleteDeviceLife = (params) => {
  return request.delete({ url: `/bpm/eqp-life/delete/eqp`, params })
}
