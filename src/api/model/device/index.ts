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
