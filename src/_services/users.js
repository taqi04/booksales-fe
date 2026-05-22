import API from "../_api"

// Mengambil daftar users untuk halaman admin/users.
// Data ini dipakai admin untuk melihat customer/admin dan aktivitas terakhir.
export const getUsers = async () => {
  const { data } = await API.get("/users")
  const users = data.data?.data ?? data.data ?? data
  return Array.isArray(users) ? users : []
}
