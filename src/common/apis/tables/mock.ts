import type { TableData } from "./type"

const mockTableData: TableData[] = [
  {
    id: 1,
    username: "admin",
    roles: "admin",
    phone: "13800138001",
    email: "admin@example.com",
    status: true,
    createTime: "2024-01-15 10:30:00"
  },
  {
    id: 2,
    username: "editor1",
    roles: "editor",
    phone: "13800138002",
    email: "editor1@example.com",
    status: true,
    createTime: "2024-01-16 09:20:00"
  },
  {
    id: 3,
    username: "editor2",
    roles: "editor",
    phone: "13800138003",
    email: "editor2@example.com",
    status: false,
    createTime: "2024-01-17 14:45:00"
  },
  {
    id: 4,
    username: "user1",
    roles: "admin",
    phone: "13800138004",
    email: "user1@example.com",
    status: true,
    createTime: "2024-01-18 11:15:00"
  },
  {
    id: 5,
    username: "user2",
    roles: "editor",
    phone: "13800138005",
    email: "user2@example.com",
    status: true,
    createTime: "2024-01-19 16:30:00"
  },
  {
    id: 6,
    username: "user3",
    roles: "admin",
    phone: "13800138006",
    email: "user3@example.com",
    status: false,
    createTime: "2024-01-20 08:45:00"
  },
  {
    id: 7,
    username: "user4",
    roles: "editor",
    phone: "13800138007",
    email: "user4@example.com",
    status: true,
    createTime: "2024-01-21 13:20:00"
  },
  {
    id: 8,
    username: "user5",
    roles: "admin",
    phone: "13800138008",
    email: "user5@example.com",
    status: true,
    createTime: "2024-01-22 10:00:00"
  },
  {
    id: 9,
    username: "user6",
    roles: "editor",
    phone: "13800138009",
    email: "user6@example.com",
    status: false,
    createTime: "2024-01-23 15:30:00"
  },
  {
    id: 10,
    username: "user7",
    roles: "admin",
    phone: "13800138010",
    email: "user7@example.com",
    status: true,
    createTime: "2024-01-24 09:15:00"
  },
  {
    id: 11,
    username: "user8",
    roles: "editor",
    phone: "13800138011",
    email: "user8@example.com",
    status: true,
    createTime: "2024-01-25 14:00:00"
  },
  {
    id: 12,
    username: "user9",
    roles: "admin",
    phone: "13800138012",
    email: "user9@example.com",
    status: false,
    createTime: "2024-01-26 11:45:00"
  }
]

export function getMockTableData(params: {
  currentPage: number
  size: number
  username?: string
  phone?: string
}) {
  const { currentPage, size, username, phone } = params

  let filteredData = [...mockTableData]

  if (username) {
    filteredData = filteredData.filter(item =>
      item.username.toLowerCase().includes(username.toLowerCase())
    )
  }

  if (phone) {
    filteredData = filteredData.filter(item => item.phone.includes(phone))
  }

  const total = filteredData.length
  const start = (currentPage - 1) * size
  const end = start + size
  const list = filteredData.slice(start, end)

  return {
    list,
    total
  }
}

export function createMockTableData(data: { username: string, password?: string }) {
  const newId = mockTableData.length + 1
  const newItem: TableData = {
    id: newId,
    username: data.username,
    roles: "editor",
    phone: "",
    email: "",
    status: true,
    createTime: new Date().toISOString().replace("T", " ").substring(0, 19)
  }
  mockTableData.unshift(newItem)
  return newItem
}

export function updateMockTableData(data: { id?: number, username: string, password?: string }) {
  const index = mockTableData.findIndex(item => item.id === data.id)
  if (index !== -1) {
    mockTableData[index].username = data.username
  }
}

export function deleteMockTableData(id: number) {
  const index = mockTableData.findIndex(item => item.id === id)
  if (index !== -1) {
    mockTableData.splice(index, 1)
  }
}
