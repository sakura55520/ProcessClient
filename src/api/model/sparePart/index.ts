import request from '@/config/axios'

// 查询备件列表
export const getSparePartPage = (params) => {
  return request.get({ url: '/system/repair', params })
}

// 查询全部备件
export const getSparePartAll = () => {
  return request.get({ url: '/system/repair/list' })
}

// 查询备件详情
export const getSparePart = (id: number) => {
  return request.get({ url: `/system/repair/${id}/detail` })
}

// 创建备件
export const createSparePart = (data) => {
  return request.post({ url: '/system/repair', data })
}

// 修改备件
export const updateSparePart = (data) => {
  return request.put({ url: '/system/repair/' + data.id, data })
}

// 删除备件
export const deleteSparePart = (id: number) => {
  return request.delete({ url: '/system/repair/' + id })
}

// 导出备件
export const exportSparePart = (params) => {
  return request.download({ url: '/system/repair/export', params })
}

// 下载备件导入模板
export const importSparePartTemplate = () => {
  return request.download({ url: '/system/repair/exportTemplate' })
}

// 查询配件所在仓库的库存量
export const getWarehouseStockPage = (data) => {
  return request.post({ url: '/repair/warehouse-stock/list', data })
}

// 创建备件出库记录
export const createOrderOutbound = (data) => {
  return request.post({ url: '/repair/order-outbound', data })
}

// 创建备件入库记录
export const createOrderInbound = (data) => {
  return request.post({ url: '/repair/order-inbound', data })
}

// 下载备件批量入库模板
export const batchInboundTemplate = () => {
  return request.download({ url: '/repair/order-inbound/exportTemplate' })
}

// 关闭备件出库记录
export const closeOrderOutbound = (id: number) => {
  return request.get({ url: '/repair/order-outbound/close/' + id })
}

// 关闭备件入库记录
export const closeOrderInbound = (id: number) => {
  return request.get({ url: '/repair/order-inbound/close/' + id })
}

// 备件出库明细
export const getOutboundDetails = (params) => {
  return request.get({ url: '/repair/order-outbound-detail/details', params })
}

// 备件入库明细
export const getInboundDetails = (params) => {
  return request.get({ url: '/repair/order-inbound-detail/details', params })
}

// 出入库明细记录
export const getRepairDetails = (params) => {
  return request.get({
    url: `/repair/order-item/warehouse/${params.warehouseId}/repair/${params.repairId}`,
    params
  })
}

// 更换记录
export const getRepairReplace = (params) => {
  return request.get({
    url: `/repair/warehouse-stock/replace`,
    params
  })
}

// 备件调拨记录分页
export const getAllocateDetails = (params) => {
  return request.get({ url: '/repair/order-allocate-detail/details', params })
}

// 创建备件调拨记录
export const createAllocation = (data) => {
  return request.post({ url: '/repair/order-allocate/create', data })
}

// 关闭备件调拨记录
export const closeAllocation = (id: number) => {
  return request.get({ url: '/repair/order-allocate/close/' + id })
}