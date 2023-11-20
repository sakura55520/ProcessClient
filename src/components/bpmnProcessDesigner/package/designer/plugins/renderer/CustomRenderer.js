import BaseRenderer from 'diagram-js/lib/draw/BaseRenderer' // 引入默认的renderer

const propertiesConfig = {
  'bpmn:StartEvent': { stroke: '#3b922c' },
  'bpmn:IntermediateThrowEvent': { stroke: '#305bba' },
  'bpmn:EndEvent': { stroke: '#f64f59' },
  'bpmn:ExclusiveGateway': { stroke: '#eba34b' },
  'bpmn:UserTask': { stroke: '#3b922c' },
  'bpmn:DataObjectReference': { stroke: '#eba34b' },
  'bpmn:DataStoreReference': { stroke: '#eba34b' },
  'bpmn-icon-subprocess-expanded': { stroke: '#305bba' },
  'bpmn-icon-subprocess-expanded': { stroke: '#305bba' }
}

function setShapeProperties(shape, element) {
  const type = element.type
  if (propertiesConfig[type]) {
    const properties = propertiesConfig[type]
    Object.keys(properties).forEach((prop) => {
      shape.style.setProperty(prop, properties[prop])
    })
  }
}

const HIGH_PRIORITY = 1500 // 最高优先级
export default class CustomRenderer extends BaseRenderer {
  // 继承BaseRenderer
  constructor(eventBus, bpmnRenderer) {
    super(eventBus, HIGH_PRIORITY)
    this.bpmnRenderer = bpmnRenderer
  }

  canRender(element) {
    // ignore labels
    return !element.labelTarget
  }

  drawShape(parentNode, element) {
    // 核心函数就是绘制shape
    const shape = this.bpmnRenderer.drawShape(parentNode, element)
    setShapeProperties(shape, element)
    return shape
  }

  getShapePath(shape) {
    return this.bpmnRenderer.getShapePath(shape)
  }
}

CustomRenderer.$inject = ['eventBus', 'bpmnRenderer']
