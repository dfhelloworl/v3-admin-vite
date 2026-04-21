import type * as Tables from "./type"
import { request } from "@/http/axios"
import {
  createMockTableData,
  deleteMockTableData,
  getMockTableData,
  updateMockTableData
} from "./mock"

const USE_MOCK = true

export function createTableDataApi(data: Tables.CreateOrUpdateTableRequestData) {
  if (USE_MOCK) {
    createMockTableData(data)
    return Promise.resolve({
      code: 0,
      message: "success",
      data: null
    })
  }

  return request({
    url: "tables",
    method: "post",
    data
  })
}

export function deleteTableDataApi(id: number) {
  if (USE_MOCK) {
    deleteMockTableData(id)
    return Promise.resolve({
      code: 0,
      message: "success",
      data: null
    })
  }

  return request({
    url: `tables/${id}`,
    method: "delete"
  })
}

export function updateTableDataApi(data: Tables.CreateOrUpdateTableRequestData) {
  if (USE_MOCK) {
    updateMockTableData(data)
    return Promise.resolve({
      code: 0,
      message: "success",
      data: null
    })
  }

  return request({
    url: "tables",
    method: "put",
    data
  })
}

export function getTableDataApi(params: Tables.TableRequestData): Promise<Tables.TableResponseData> {
  if (USE_MOCK) {
    const { list, total } = getMockTableData(params)
    return Promise.resolve({
      code: 0,
      message: "success",
      data: {
        list,
        total
      }
    })
  }

  return request<Tables.TableResponseData>({
    url: "tables",
    method: "get",
    params
  })
}
