import request from '@/config/axios/mesRequest'

// 查询设备列表
export const getProgressByEqpCode = (params) => {
  return request.get({ url: import.meta.env.VITE_MES_URL + '/EquipmentController/getProgressByEqpCode', params })
}

// 查询设备最新批次信息
export const getLastLotInfoByEqp = (params) => {
  return request.get({ url: import.meta.env.VITE_MES_URL + '/BizLotController/getLastLotInfoByEqp', params })
}