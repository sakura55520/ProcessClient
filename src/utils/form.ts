import { isEmpty } from 'lodash-es'

// 根据表单权限list更新表单配置
export const updateOptionsAuthority = (widgetList, permissionList) => {
  widgetList?.forEach((item) => {
    // 目标层
    permissionList.forEach((ele) => {
      if (ele.id === item.id && item.options) {
        item.options.hidden = ele.hidden;
        item.options.disabled = ele.disabled;
        item.options.required = ele.required;
      }
    })
    // tabs容器层
    if (!isEmpty(item.tabs)) {
      updateOptionsAuthority(item.tabs, permissionList)
    }
    // 表格容器层
    if (!isEmpty(item.rows)) {
      item.rows.forEach((v) => {
        updateOptionsAuthority(v.cols, permissionList)
      })
    }
    // 栅格容器层
    if (!isEmpty(item.cols)) {
      updateOptionsAuthority(item.cols, permissionList)
    }
    // 容器子组件层
    if (!isEmpty(item.widgetList)) {
      updateOptionsAuthority(item.widgetList, permissionList)
    }
  })
}

// 获取表单权限list
export const getFormPermissionList = (list, result) => {
  list?.forEach((item) => {
    if (item.category !== 'container' && item.options) {
      const label = item.options.label
      const name = item.options.name
      result.push({
        id: item.id,
        name: label && label !== 'static-text' ? label : name,
        hidden: item.options.hidden,
        disabled: item.options.disabled,
        required: item.options.required
      })
    }
    // tabs容器层
    if (!isEmpty(item.tabs)) {
      getFormPermissionList(item.tabs, result)
    }
    // 表格容器层
    if (!isEmpty(item.rows)) {
      item.rows.forEach((v) => {
        getFormPermissionList(v.cols, result)
      })
    }
    // 栅格容器层
    if (!isEmpty(item.cols)) {
      getFormPermissionList(item.cols, result)
    }
    // 容器子组件层
    if (!isEmpty(item.widgetList)) {
      getFormPermissionList(item.widgetList, result)
    }
  })
}
