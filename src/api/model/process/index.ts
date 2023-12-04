import request from '@/config/axios'

// 查询过程分类树
export const getProcessTree = () => {
  return request.get({ url: '/bpm/process-tree/all' })
}

// 修改过程分类树
export const updateProcessTree = (data) => {
  return request.put({ url: '/bpm/process-tree/update', data })
}

// 创建过程分类树
export const createProcessTree = (data) => {
  return request.post({ url: '/bpm/process-tree/create', data })
}

// 删除过程分类树
export const deleteProcessTree = (params) => {
  return request.delete({ url: '/bpm/process-tree/delete', params })
}
