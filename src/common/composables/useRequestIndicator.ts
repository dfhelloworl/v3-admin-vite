import NProgress from "nprogress"

interface RequestIndicator {
  start: () => void
  stop: () => void
}

/** 全局请求计数，用于并发请求时只显示一个进度条 */
let requestCount = 0

/** 慢请求提示定时器 */
let slowRequestTimer: number | null = null

/** 慢请求提示实例 */
let slowRequestMessage: ReturnType<typeof ElMessage> | null = null

/** 慢请求超时时间（毫秒） */
const SLOW_REQUEST_TIMEOUT = 3000

/**
 * @name 请求指示器 Composable
 * @description 用于控制请求时的进度条和慢请求提示
 * @returns 返回 start 和 stop 方法，在请求拦截器和响应拦截器中调用
 */
export function useRequestIndicator(): RequestIndicator {
  /** 启动进度条和慢请求定时器 */
  function start() {
    if (requestCount === 0) {
      NProgress.start()
      // 只有第一个请求时才启动慢请求定时器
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

  /** 停止进度条和慢请求提示 */
  function stop() {
    requestCount--
    if (requestCount === 0) {
      NProgress.done()
      // 只有最后一个请求结束时才清理定时器和关闭提示
      if (slowRequestTimer) {
        clearTimeout(slowRequestTimer)
        slowRequestTimer = null
      }
      if (slowRequestMessage) {
        slowRequestMessage.close()
        slowRequestMessage = null
      }
    }
  }

  return {
    start,
    stop
  }
}
