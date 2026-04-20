import type { LoginRequestData } from "../apis/type"

const MOCK_TOKEN = "mock_token_abc123xyz"

const MOCK_USERS = {
  admin: {
    password: "12345678",
    token: MOCK_TOKEN
  },
  editor: {
    password: "12345678",
    token: MOCK_TOKEN
  }
}

export const MOCK_CAPTCHA = "1234"

export function mockCaptcha() {
  return {
    code: 0,
    data: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iNDAiPgogIDxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iNDAiIGZpbGw9IiNmMGYwZjAiIC8+CiAgPHRleHQgeD0iNTAiIHk9IjI4IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiMwMDY2Y2MiIHRleHQtYW5jaG9yPSJtaWRkbGUiPjEyMzQ8L3RleHQ+Cjwvc3ZnPg==",
    message: "success"
  }
}

export function mockLogin(data: LoginRequestData) {
  const user = MOCK_USERS[data.username]
  
  if (!user) {
    return {
      code: 400,
      data: null,
      message: "用户名不存在"
    }
  }
  
  if (data.password !== user.password) {
    return {
      code: 400,
      data: null,
      message: "密码错误"
    }
  }
  
  if (data.code !== MOCK_CAPTCHA) {
    return {
      code: 400,
      data: null,
      message: "验证码错误"
    }
  }
  
  return {
    code: 0,
    data: {
      token: user.token
    },
    message: "success"
  }
}
