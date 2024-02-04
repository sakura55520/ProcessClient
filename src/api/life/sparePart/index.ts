import request from '@/config/axios'

// 备件寿命预警分页
export const getSparePartLifePage = (params) => {
  return request.get({ url: `/bpm/eqp-life/page/repair`, params })
}

// 备件寿命预警详情
export const getSparePartLifeDetail = (params) => {
  return request.get({ url: `/bpm/eqp-life/get`, params })
}

// 创建备件寿命预警
export const createSparePartLife = (data) => {
  return request.post({ url: `/bpm/eqp-life/create/repair`, data })
}

// 修改备件寿命预警
export const updateSparePartLife = (data) => {
  return request.put({ url: `/bpm/eqp-life/update`, data })
}

// 删除备件寿命预警
export const deleteSparePartLife = (params) => {
  return request.delete({ url: `/bpm/eqp-life/delete`, params })
}
