import API from "../_api"

// Mengirim email/password ke backend untuk mendapatkan token dan data user.
export const login = async (payload) => {
  const { data } = await API.post("/login", payload)
  return data
}

// Mendaftarkan customer baru lewat endpoint register backend.
export const register = async (payload) => {
  const { data } = await API.post("/register", payload)
  return data
}

// Logout di backend agar token yang sedang aktif ikut dibatalkan.
export const logout = async () => {
  const { data } = await API.post("/logout")
  return data
}
