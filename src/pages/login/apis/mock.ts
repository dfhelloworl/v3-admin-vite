const MOCK_CAPTCHA = "mock"

export interface MockUser {
  username: string
  password: string
  token: string
  roles: string[]
}

const mockUsers: MockUser[] = [
  {
    username: "admin",
    password: "12345678",
    token: "mock-admin-token-123456",
    roles: ["admin"]
  },
  {
    username: "editor",
    password: "12345678",
    token: "mock-editor-token-123456",
    roles: ["editor"]
  }
]

export function generateCaptchaSvg(): string {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="100" height="40" viewBox="0 0 100 40">
      <rect width="100" height="40" fill="#f0f0f0"/>
      <text x="50" y="28" font-family="Arial" font-size="20" font-weight="bold" fill="#333" text-anchor="middle">
        ${MOCK_CAPTCHA}
      </text>
      <line x1="10" y1="10" x2="90" y2="30" stroke="#ccc" stroke-width="1"/>
      <line x1="10" y1="30" x2="90" y2="10" stroke="#ccc" stroke-width="1"/>
    </svg>
  `
  return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`
}

export function validateCaptcha(code: string): boolean {
  return code.toLowerCase() === MOCK_CAPTCHA.toLowerCase()
}

export function findUser(username: string, password: string): MockUser | null {
  const user = mockUsers.find(u => u.username === username && u.password === password)
  return user || null
}

export function getMockUserInfo(username: string) {
  return {
    username,
    roles: username === "admin" ? ["admin"] : ["editor"],
    avatar: ""
  }
}
