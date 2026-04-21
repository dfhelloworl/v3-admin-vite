import type * as Auth from "./type"
import { request } from "@/http/axios"
import { findUser, generateCaptchaSvg, validateCaptcha } from "./mock"

const USE_MOCK = true

export function getCaptchaApi(): Promise<Auth.CaptchaResponseData> {
  if (USE_MOCK) {
    return Promise.resolve({
      code: 0,
      message: "success",
      data: generateCaptchaSvg()
    })
  }

  return request<Auth.CaptchaResponseData>({
    url: "auth/captcha",
    method: "get"
  })
}

export function loginApi(data: Auth.LoginRequestData): Promise<Auth.LoginResponseData> {
  if (USE_MOCK) {
    if (!validateCaptcha(data.code)) {
      return Promise.reject(new Error("验证码错误"))
    }

    const user = findUser(data.username, data.password)
    if (!user) {
      return Promise.reject(new Error("用户名或密码错误"))
    }

    return Promise.resolve({
      code: 0,
      message: "success",
      data: {
        token: user.token
      }
    })
  }

  return request<Auth.LoginResponseData>({
    url: "auth/login",
    method: "post",
    data
  })
}
