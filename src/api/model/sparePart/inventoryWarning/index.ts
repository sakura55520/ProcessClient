import request from '@/config/axios'

// 备件库存预警分页
export const getSparePartInventoryWarningPage = (params) => {
  return request.get({ url: `/repair/inventory-alrt/page`, params })
}

// 备件库存预警详情
export const getSparePartInventoryWarningDetail = (params) => {
  return request.get({ url: `/repair/inventory-alrt/get`, params })
}

// 创建备件库存预警
export const createSparePartInventoryWarning = (data) => {
  return request.post({ url: `/repair/inventory-alrt/create`, data })
}

// 修改备件库存预警
export const updateSparePartInventoryWarning = (data) => {
  return request.put({ url: `/repair/inventory-alrt/update`, data })
}

// 删除备件库存预警
export const deleteSparePartInventoryWarning = (params) => {
  return request.delete({ url: `/repair/inventory-alrt/delete`, params })
}
