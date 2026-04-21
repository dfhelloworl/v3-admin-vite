import type * as Users from "./type"
import { getToken } from "@@/utils/local-storage"
import { request } from "@/http/axios"
import { getMockUserInfo } from "@/pages/login/apis/mock"

const USE_MOCK = true

export function getCurrentUserApi(): Promise<Users.CurrentUserResponseData> {
  if (USE_MOCK) {
    const token = getToken()
    let username = "admin"
    if (token?.includes("editor")) {
      username = "editor"
    }
    return Promise.resolve({
      code: 0,
      message: "success",
      data: getMockUserInfo(username)
    })
  }

  return request<Users.CurrentUserResponseData>({
    url: "users/me",
    method: "get"
  })
}
