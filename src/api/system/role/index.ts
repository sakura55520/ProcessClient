import request from '@/config/axios'

export interface RoleVO {
  id: number
  name: string
  code: string
  sort: number
  status: number
  type: number
  dataScope: number
  dataScopeDeptIds: number[]
  createTime: Date
}

export interface UpdateStatusReqVO {
  id: number
  status: number
}

// 查询角色列表
export const getRolePage = async (params: PageParam) => {
  return await request.get({ url: '/system/role/page', params })
}

// 查询角色（精简)列表
export const getSimpleRoleList = async (): Promise<RoleVO[]> => {
  return await request.get({ url: '/system/role/list-all-simple' })
}

// 查询角色详情
export const getRole = async (id: number) => {
  return await request.get({ url: '/system/role/get?id=' + id })
}

// 新增角色
export const createRole = async (data: RoleVO) => {
  return await request.post({ url: '/system/role/create', data })
}

// 修改角色
export const updateRole = async (data: RoleVO) => {
  return await request.put({ url: '/system/role/update', data })
}

// 修改角色状态
export const updateRoleStatus = async (data: UpdateStatusReqVO) => {
  return await request.put({ url: '/system/role/update-status', data })
}

// 删除角色
export const deleteRole = async (id: number) => {
  return await request.delete({ url: '/system/role/delete?id=' + id })
}

// 导出角色
export const exportRole = (params) => {
  return request.download({
    url: '/system/role/export-excel',
    params
  })
}

export const getPermissionByRoleId = async (params) => {
  return await request.get({ url: '/system/role-eqp-status/getPermissionByRoleId', params })
}

export const createRoleEqpStatus = async (data) => {
  return await request.post({ url: '/system/role-eqp-status/create', data })
}

export const updateRoleEqpStatus = async (data) => {
  return await request.put({ url: '/system/role-eqp-status/update', data })
}

export const getPermissionByUserId = async (params) => {
  return await request.get({ url: '/system/role-eqp-status/getPermissionByUserId', params })
}

export const getPermissionModel = async () => {
  return await request.get({ url: '/system/permissionModel/listAll' })
}

export const batchGrantEqpPermission = async (data) => {
  return await request.post({ url: '/system/roleEqpPermission/batchGrantEqpPermission', data })
}

export const getRoleEqpPermission = async (params) => {
  return await request.get({ url: `/system/roleEqpPermission/eqp/${params.id}`, params })
}