import axios from "axios"

// Instance Axios pusat untuk semua request ke backend Laravel API.
// Jadi file service lain tidak perlu menulis baseURL berulang-ulang.
const API = axios.create ({

  baseURL: "http://127.0.0.1:8000/api",

})

// Interceptor request berjalan sebelum request dikirim.
// Jika user sudah login, token otomatis ditambahkan ke header Authorization.
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Interceptor response menangani response global.
// Kalau backend mengembalikan 401, data login dihapus agar user tidak dianggap masih aktif.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      localStorage.removeItem("role")
    }

    return Promise.reject(error)
  }
)

export default API
