<template>
  <div class="editor-container">
    <div class="left">
      <ContentWrap>
        <!-- 流程设计器，负责绘制流程等 -->
        <MyProcessDesigner
          key="designer"
          v-if="xmlString !== undefined"
          v-model="xmlString"
          :value="xmlString"
          :processId="processId"
          :processName="processName"
          v-bind="controlForm"
          keyboard
          ref="processDesigner"
          @init-finished="initModeler"
          :additionalModel="controlForm.additionalModel"
          @save="save"
          @updatePermission="updatePermission"
        />
      </ContentWrap>
      <div class="mask" v-if="maskVisible"></div>
    </div>
    <div class="right">
      <ContentWrap class="h-1/1">
        <!-- 流程属性器，负责编辑每个流程节点的属性 -->
        <MyProcessPenal
          key="penal"
          :bpmnModeler="modeler"
          :prefix="controlForm.prefix"
          class="process-panel"
          :model="model"
        />
      </ContentWrap>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { MyProcessDesigner, MyProcessPenal } from '@/components/bpmnProcessDesigner/package'
// 自定义元素选中时的弹出菜单（修改 默认任务 为 用户任务）
import CustomContentPadProvider from '@/components/bpmnProcessDesigner/package/designer/plugins/content-pad'
// 自定义左侧菜单（修改 默认任务 为 用户任务）
import CustomPaletteProvider from '@/components/bpmnProcessDesigner/package/designer/plugins/palette'
// 自定义画布
import CustomRendererProvider from '@/components/bpmnProcessDesigner/package/designer/plugins/renderer'
import * as ModelApi from '@/api/bpm/model'
import * as FormApi from '@/api/bpm/form'
import { getFormPermissionList, updateOptionsAuthority } from '@/utils/form'
import { cloneDeep } from 'lodash-es'

defineOptions({ name: 'BpmModelEditor' })

const router = useRouter() // 路由
const { query } = useRoute() // 路由的查询
const message = useMessage() // 国际化

const xmlString = ref(undefined) // BPMN XML
const modeler = ref<any>(null) // BPMN Modeler
const controlForm = ref({
  simulation: true,
  labelEditing: false,
  labelVisible: false,
  prefix: 'flowable',
  headerButtonSize: 'mini',
  additionalModel: [CustomContentPadProvider, CustomPaletteProvider, CustomRendererProvider]
})
const model = ref<ModelApi.ModelVO>() // 流程模型的信息

const formPermissionJsonStr = ref<any>('{}')
const formConf = ref<any>({})
const formWidgetList = ref<any>([])
const formPermissionMap = ref<any>({})

provide('formConf', formConf)
provide('formWidgetList', formWidgetList)
provide('formPermissionMap', formPermissionMap)

const maskVisible = ref(false)
const processId = ref()
const processName = ref()

/** 初始化 modeler */
const initModeler = (item) => {
  setTimeout(() => {
    modeler.value = item
  }, 10)
}

/** 添加/修改模型 */
const save = async (params) => {
  const processTreeId = Number(model.value?.category)
  const data = {
    ...model.value,
    ...params,
    processTreeId
  } as unknown as ModelApi.ModelVO
  // 提交
  if (data.id) {
    await ModelApi.updateModel(data)
    message.success('修改成功')
  } else {
    await ModelApi.createModel(data)
    message.success('新增成功')
  }
  // 跳转回去
  close()
}

/** 关闭按钮 */
const close = () => {
  router.push({ path: '/model/process' })
}

/** 初始化 */
onMounted(async () => {
  const modelId = query.modelId as unknown as number
  if (!modelId) {
    message.error('缺少模型 modelId 编号')
    return
  }
  // 查询模型
  maskVisible.value = true
  let data: any = {}
  try {
    data = await ModelApi.getModel(modelId)
    processId.value = data.key
    processName.value = data.name
    xmlString.value = data.bpmnXml
    model.value = {
      ...data,
      bpmnXml: undefined // 清空 bpmnXml 属性
    }
    formPermissionJsonStr.value = data.formPermission
  } finally {
    setTimeout(() => {
      maskVisible.value = false
    }, 1000)
  }

  const formId = query.formId as unknown as number
  if (!formId) {
    message.error('缺少表单')
    return
  }
  const resForm = await FormApi.getForm(formId)
  const formConfJSON = JSON.parse(resForm.conf)
  formConf.value = formConfJSON
  formWidgetList.value = formConfJSON.widgetList

  updatePermission()
})

const updatePermission = () => {
  const elementKeys: string[] = []
  const allElements = modeler.value?.get('elementRegistry')?._elements || {}
  Object.keys(allElements).forEach((key) => {
    const type = allElements[key].element.type
    if (type === 'bpmn:UserTask' || type === 'bpmn:StartEvent' || type === 'bpmn:EndEvent')
      elementKeys.push(key)
  })

  const newFormPermissionMap = {}
  const permissionMap = JSON.parse(formPermissionJsonStr.value || '{}')
  elementKeys.forEach((key) => {
    let widgetList
    if (permissionMap[key]) {
      const formPermissionList = []
      getFormPermissionList(permissionMap[key]?.widgetList, formPermissionList)
      widgetList = cloneDeep(formWidgetList.value)
      updateOptionsAuthority(widgetList, formPermissionList)
    } else widgetList = formWidgetList.value
    newFormPermissionMap[key] = {
      ...formConf.value,
      widgetList,
      start: allElements[key]?.element?.type === 'bpmn:StartEvent'
    }
  })
  formPermissionMap.value = { ...newFormPermissionMap }
}
</script>
<style lang="scss">
.editor-container {
  width: 100%;
  display: flex;
  gap: 20px;
  .left {
    width: calc(100% - 420px);
    position: relative;
    .mask {
      position: absolute;
      width: 100%;
      height: 100%;
      top: 0px;
      left: 0px;
      z-index: 999;
    }
  }
  .right {
    width: 400px;
  }
}
</style>
