export function mockGetCurrentUser(username: string) {
  const userRoles = {
    admin: ["admin"],
    editor: ["editor"]
  }

  const roles = userRoles[username as keyof typeof userRoles] || ["editor"]

  return {
    code: 0,
    data: {
      username,
      roles
    },
    message: "success"
  }
}
