import request from '@/config/axios'

export function listByPage(params) {
  return request({
    url: '/equipmentAccessory/listByPage',
    method: 'get',
    params
  })
}

export function create(data) {
  return request({
    url: '/equipmentAccessory/applyAccessory',
    method: 'post',
    data
  })
}

// 导入url
export const importUrl = import.meta.env.VITE_BASE_API + '/接口url'
//导出url
export const urlExport = import.meta.env.VITE_BASE_API + '/接口url'
// 模板下载
export const urlDownload = import.meta.env.VITE_BASE_API + '/接口url'
