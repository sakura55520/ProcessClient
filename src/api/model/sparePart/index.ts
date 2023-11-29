import request from '@/config/axios'

// 查询备件列表
export const getSparePartPage = (params) => {
  return request.get({ url: '/system/repair', params })
}

// 查询备件详情
export const getSparePart = (id: number) => {
  return request.get({ url: '/system/repair/' + id })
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
