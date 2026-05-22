import API from "../_api"

// Mengambil semua transaksi untuk admin.
export const getTransactions = async () => {
  const { data } = await API.get("/transactions")
  const transactions = data.data?.data ?? data.data ?? data
  return Array.isArray(transactions) ? transactions : []
}

// Mengambil detail satu transaksi.
export const getTransaction = async (id) => {
  const { data } = await API.get(`/transactions/${id}`)
  return data.data ?? data
}

// Alias untuk kebutuhan penamaan show.
export const showTransaction = getTransaction
export const showTransactions = getTransaction

// Customer membuat transaksi saat checkout.
// Backend akan membuat order, mengurangi stok, lalu meminta redirect URL Midtrans.
export const createTransaction = async (payload) => {
  const { data } = await API.post("/transactions", payload)
  return data
}
