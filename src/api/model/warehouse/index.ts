import request from '@/config/axios'

// 查询仓库模型节点
export const getWarehouse = () => {
  return request.get({ url: '/system/warehouse' })
}

// 修改仓库模型节点
export const updateWarehouse = (data) => {
  return request.put({ url: '/system/warehouse/' + data.id, data })
}

// 创建仓库模型节点
export const createWarehouse = (data) => {
  return request.post({ url: '/system/warehouse', data })
}

// 删除仓库模型节点
export const deleteWarehouse = (id: number) => {
  return request.delete({ url: '/system/warehouse/' + id })
}
