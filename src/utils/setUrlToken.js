import { useCache } from '@/hooks/web/useCache'
import { removeToken } from '@/utils/auth'

const { wsCache } = useCache()

export function getUrlParam(key) {
  const urlParams = new URLSearchParams(window.location.search)
  return urlParams.get(key)
}

export function getUrlToken() {
  const urlParams = new URLSearchParams(window.location.search)
  const param1 = urlParams.get('loginInfo') // 获取名为param1的参数值
  if (!param1) return null
  const sourceData = JSON.parse(param1)
  return sourceData['Admin-Token']
}

export function setUrlToken() {
  removeToken()
  wsCache.clear()
  const urlParams = new URLSearchParams(window.location.search)
  const param1 = urlParams.get('loginInfo') // 获取名为param1的参数值
  if (param1) {
    const sourceData = JSON.parse(param1)
    console.log('sourceData', sourceData)
    const keys = Object.keys(sourceData)
    keys.forEach((el) => {
      sessionStorage.setItem(el, sourceData[el])
    })
    wsCache.set('TENANT_ID', 1)
    wsCache.set('TENANT_NAME', sourceData.realName)
    // wsCache.set('REFRESH_TOKEN', sourceData['Admin-Token'])
    // wsCache.set('ACCESS_TOKEN', sourceData['Admin-Token'])
    // sessionStorage.setItem('Admin-Token', sourceData.token)
    // sessionStorage.setItem('className', sourceData.className)
    // sessionStorage.setItem('classNo', sourceData.classNo)
    // sessionStorage.setItem('realName', sourceData.realName)
    // sessionStorage.setItem('userId', sourceData.userId)
    // sessionStorage.setItem('userName', sourceData.userName)
    // sessionStorage.setItem('userWorkNo', sourceData.userWorkNo)

    // const newUrl = window.location.origin + window.location.pathname
    // window.history.replaceState({}, document.title, newUrl)
  }
}
// 设置localstorage的过期时间
export function setLocalStorageWithExpiration(key, value, expirationMinutes = 1) {
  const expirationMS = expirationMinutes * 60 * 1000
  const record = {
    value: value,
    expiration: new Date().getTime() + expirationMS
  }
  localStorage.setItem(key, JSON.stringify(record))
}

// 获取localstorage的值（同时判断是否过期）
export function getLocalStorageWithExpiration(key) {
  const record = JSON.parse(localStorage.getItem(key))
  if (!record) {
    return {
      status: 400,
      msg: 'cache message is null'
    }
  }
  if (new Date().getTime() > record.expiration) {
    localStorage.removeItem(key)
    return {
      status: 400,
      msg: 'cache message expire'
    }
  }
  return {
    status: 200,
    value: record.value
  }
}
export function resetUrlCache() {
  sessionStorage.removeItem('Admin-Token')
  sessionStorage.removeItem('password')
  const newUrl = window.location.origin + window.location.pathname
  window.history.replaceState({}, document.title, newUrl)
}
