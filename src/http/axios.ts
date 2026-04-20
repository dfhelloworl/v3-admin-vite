import type { AxiosInstance, AxiosRequestConfig } from "axios"
import { getToken } from "@@/utils/local-storage"
import axios from "axios"
import { get, merge } from "lodash-es"
import { useUserStore } from "@/pinia/stores/user"
import NProgress from "nprogress"

/** 全局请求计数，用于并发请求时只显示一个进度条 */
let requestCount = 0

/** 慢请求提示定时器 */
let slowRequestTimer: number | null = null

/** 慢请求提示实例 */
let slowRequestMessage: ReturnType<typeof ElMessage> | null = null

/** 慢请求超时时间（毫秒） */
const SLOW_REQUEST_TIMEOUT = 3000

/** 启动进度条 */
function startLoading() {
  if (requestCount === 0) {
    NProgress.start()
    // 启动慢请求提示定时器
    slowRequestTimer = window.setTimeout(() => {
      slowRequestMessage = ElMessage({
        message: "接口较慢，请稍候",
        type: "warning",
        duration: 0,
        showClose: false
      })
    }, SLOW_REQUEST_TIMEOUT)
  }
  requestCount++
}

/** 停止进度条 */
function stopLoading() {
  requestCount--
  if (requestCount === 0) {
    NProgress.done()
    // 清理慢请求提示定时器
    if (slowRequestTimer) {
      clearTimeout(slowRequestTimer)
      slowRequestTimer = null
    }
    // 关闭慢请求提示
    if (slowRequestMessage) {
      slowRequestMessage.close()
      slowRequestMessage = null
    }
  }
}

/** 退出登录并强制刷新页面（会重定向到登录页） */
function logout() {
  useUserStore().logout()
  location.reload()
}

/** 创建请求实例 */
function createInstance() {
  // 创建一个 axios 实例命名为 instance
  const instance = axios.create()
  // 请求拦截器
  instance.interceptors.request.use(
    // 发送之前
    (config) => {
      startLoading()
      return config
    },
    // 发送失败
    (error) => {
      stopLoading()
      return Promise.reject(error)
    }
  )
  // 响应拦截器（可根据具体业务作出相应的调整）
  instance.interceptors.response.use(
    (response) => {
      stopLoading()
      // apiData 是 api 返回的数据
      const apiData = response.data
      // 二进制数据则直接返回
      const responseType = response.config.responseType
      if (responseType === "blob" || responseType === "arraybuffer") return apiData
      // 这个 code 是和后端约定的业务 code
      const code = apiData.code
      // 如果没有 code, 代表这不是项目后端开发的 api
      if (code === undefined) {
        ElMessage.error("非本系统的接口")
        return Promise.reject(new Error("非本系统的接口"))
      }
      switch (code) {
        case 0:
          // 本系统采用 code === 0 来表示没有业务错误
          return apiData
        case 401:
          // Token 过期时
          return logout()
        default:
          // 不是正确的 code
          ElMessage.error(apiData.message || "Error")
          return Promise.reject(new Error("Error"))
      }
    },
    (error) => {
      stopLoading()
      // status 是 HTTP 状态码
      const status = get(error, "response.status")
      const message = get(error, "response.data.message")
      switch (status) {
        case 400:
          error.message = "请求错误"
          break
        case 401:
          // Token 过期时
          error.message = message || "未授权"
          logout()
          break
        case 403:
          error.message = message || "拒绝访问"
          break
        case 404:
          error.message = "请求地址出错"
          break
        case 408:
          error.message = "请求超时"
          break
        case 500:
          error.message = "服务器内部错误"
          break
        case 501:
          error.message = "服务未实现"
          break
        case 502:
          error.message = "网关错误"
          break
        case 503:
          error.message = "服务不可用"
          break
        case 504:
          error.message = "网关超时"
          break
        case 505:
          error.message = "HTTP 版本不受支持"
          break
      }
      ElMessage.error(error.message)
      return Promise.reject(error)
    }
  )
  return instance
}

/** 创建请求方法 */
function createRequest(instance: AxiosInstance) {
  return <T>(config: AxiosRequestConfig & { mockDelay?: number; mockData?: unknown; mockError?: boolean }): Promise<T> => {
    const { mockDelay, mockData, mockError, ...axiosConfig } = config
    
    // 如果配置了 mockDelay，使用模拟请求（用于测试进度条）
    if (mockDelay !== undefined) {
      return new Promise((resolve, reject) => {
        startLoading()
        setTimeout(() => {
          stopLoading()
          if (mockError) {
            ElMessage.error("模拟请求失败")
            reject(new Error("模拟请求失败"))
          } else {
            resolve(mockData as T)
          }
        }, mockDelay)
      })
    }
    
    const token = getToken()
    // 默认配置
    const defaultConfig: AxiosRequestConfig = {
      // 接口地址
      baseURL: import.meta.env.VITE_BASE_URL,
      // 请求头
      headers: {
        // 携带 Token
        "Authorization": token ? `Bearer ${token}` : undefined,
        "Content-Type": "application/json"
      },
      // 请求体
      data: {},
      // 请求超时
      timeout: 5000,
      // 跨域请求时是否携带 Cookies
      withCredentials: false
    }
    // 将默认配置 defaultConfig 和传入的自定义配置 config 进行合并成为 mergeConfig
    const mergeConfig = merge(defaultConfig, axiosConfig)
    return instance(mergeConfig)
  }
}

/** 用于请求的实例 */
const instance = createInstance()

/** 用于请求的方法 */
export const request = createRequest(instance)
