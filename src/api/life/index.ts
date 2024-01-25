import request from '@/config/axios'

// 备件寿命预警分页
export const getSparePartLifePage = (params) => {
  return request.get({ url: `/life/repair/page`, params })
}

// 备件寿命预警详情
export const getSparePartLifeDetail = (params) => {
  return request.get({ url: `/life/repair`, params })
}

// 创建备件寿命预警
export const createSparePartLife = (data) => {
  return request.post({ url: `/life/repair`, data })
}

// 修改备件寿命预警
export const updateSparePartLife = (data) => {
  return request.put({ url: `/life/repair`, data })
}

// 删除备件寿命预警
export const deleteSparePartLife = (data) => {
  return request.delete({ url: `/life/repair`, data })
}

// 设备寿命预警分页
export const getDeviceLifePage = (params) => {
  return request.get({ url: `/life/eqp`, params })
}

// 设备寿命预警详情
export const getDeviceLifeDetail = (params) => {
  return request.get({ url: `/life/eqp`, params })
}

// 创建设备寿命预警
export const createDeviceLife = (data) => {
  return request.post({ url: `/life/eqp`, data })
}

// 修改设备寿命预警
export const updateDeviceLife = (data) => {
  return request.put({ url: `/life/eqp`, data })
}

// 删除设备寿命预警
export const deleteDeviceLife = (data) => {
  return request.delete({ url: `/life/eqp`, data })
}
