import request from '@/config/axios'

// 创建知识库所属树节点
export const createKnowledgeTree = (data) => {
  return request.post({ url: '/system/knowledge-tree/create', data })
}

// 更新知识库所属树节点
export const updateKnowledgeTree = (data) => {
  return request.put({ url: '/system/knowledge-tree/update', data })
}

// 删除知识库所属树节点
export const deleteKnowledgeTree = (params) => {
  return request.delete({ url: '/system/knowledge-tree/delete', params })
}

// 获取知识库所属树节点
export const getKnowledgeTree = () => {
  return request.get({ url: '/system/knowledge-tree' })
}

// 创建知识库
export const createKnowledgeWarehouse = (data) => {
  return request.post({ url: '/system/knowledge-warehouse/create', data })
}

// 更新知识库
export const updateKnowledgeWarehouse = (data) => {
  return request.put({ url: '/system/knowledge-warehouse/update', data })
}

// 删除知识库
export const deleteKnowledgeWarehouse = (params) => {
  return request.delete({ url: '/system/knowledge-warehouse/delete', params })
}

// 获得指定树节点下知识库分页
export const getKnowledgeWarehousePage = (params) => {
  return request.get({ url: '/system/knowledge-warehouse/page', params })
}

// 更新知识库状态 下线、发布
export const changeKnowledgeWarehouseStatus = (params) => {
  return request.get({ url: '/system/knowledge-warehouse/changeStatus', params })
}

// 创建知识
export const createKnowledge = (data) => {
  return request.post({ url: '/system/knowledge/create', data })
}

// 更新知识
export const updateKnowledge = (data) => {
  return request.put({ url: '/system/knowledge/update', data })
}

// 删除知识
export const deleteKnowledge = (params) => {
  return request.delete({ url: '/system/knowledge/delete', params })
}

// 知识分页
export const getKnowledgePage = (params) => {
  return request.get({ url: '/system/knowledge/page', params })
}

// 知识详情
export const getKnowledgeById = (params) => {
  return request.get({ url: '/system/knowledge/get', params })
}