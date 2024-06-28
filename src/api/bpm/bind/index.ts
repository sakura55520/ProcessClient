import request from '@/config/axios'
import {ProcessDefinitionVO, ProcessTypeVO} from '@/api/bpm/model'

export type BindVO = {
  id: number
  formName: string
  key: string
  name: string
  description: string
  category: string
  processTreeId: number
  eqps: any[]
  formType: number
  formId: number
  formCustomCreatePath: string
  formCustomViewPath: string
  processDefinition: ProcessDefinitionVO
  status: number
  remark: string
  createTime: string
  bpmnXml: string
}

export const getBindPage = async (params) => {
  return await request.get({ url: '/bpm/tree-node-bind/page', params })
}

export const getBind = async (id: number) => {
  return await request.get({ url: '/bpm/tree-node-bind/get?id=' + id })
}

export const updateBind = async (data: BindVO) => {
  return await request.put({ url: '/bpm/tree-node-bind/update', data: data })
}

// 任务状态修改
export const updateBindState = async (id: number, state: number) => {
  const data = {
    id: id,
    state: state
  }
  return await request.put({ url: '/bpm/tree-node-bind/update-state', data: data })
}

export const createBind = async (data: BindVO) => {
  return await request.post({ url: '/bpm/tree-node-bind/create', data: data })
}

export const deleteBind = async (id: number) => {
  return await request.delete({ url: '/bpm/tree-node-bind/delete?id=' + id })
}

export const deployBind = async (id: number) => {
  return await request.post({ url: '/bpm/tree-node-bind/deploy?id=' + id })
}

export const getProcessTypeTree = async () => {
  return await request.get({ url: '/bpm/tree-node-bind/processType' })
}

export const createProcessType = async (data: ProcessTypeVO) => {
  return await request.post({ url: '/bpm/tree-node-bind/processType', data })
}

export const updateProcessType = async (data: ProcessTypeVO) => {
  return await request.put({ url: '/bpm/tree-node-bind/processType', data })
}

export const getBindModuleRelationList = async (params) => {
  return await request.get({ url: '/bpm/tree-node-bind-module-relation/list', params })
}

export const createBindModuleRelation = async (data) => {
  return await request.post({ url: '/bpm/tree-node-bind-module-relation/create', data })
}

export const batchUpdateBind = async (data) => {
  return await request.post({ url: '/bpm/tree-node-bind/batch-update', data })
}

export const batchDeployBind = async (data) => {
  return await request.post({ url: '/bpm/tree-node-bind/batch-deploy', data })
}
