import request from '@/config/axios'

// 备件寿命分页
export const getSparePartLifePage = (params) => {
  return request.get({ url: `/life/repair`, params })
}

// 设备寿命分页
export const getDeviceLifePage = (params) => {
  return request.get({ url: `/life/eqp`, params })
}
