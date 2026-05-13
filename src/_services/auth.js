import API from "../_api"

export const login = async (payload) => {
  const { data } = await API.post("/login", payload)
  return data
}

export const register = async (payload) => {
  const { data } = await API.post("/register", payload)
  return data
}

export const logout = async () => {
  const { data } = await API.post("/logout")
  return data
}

