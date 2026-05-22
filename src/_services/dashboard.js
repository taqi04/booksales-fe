import API from "../_api"

// Mengambil ringkasan dashboard admin: jumlah data, transaksi terbaru, stok, dan user terbaru.
export const getDashboardOverview = async () => {
  const { data } = await API.get("/admin/dashboard")
  return data.data ?? data
}
