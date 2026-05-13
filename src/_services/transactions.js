import API from "../_api"

export const getTransactions = async () => {
  const { data } = await API.get("/transactions")
  const transactions = data.data?.data ?? data.data ?? data
  return Array.isArray(transactions) ? transactions : []
}

export const getTransaction = async (id) => {
  const { data } = await API.get(`/transactions/${id}`)
  return data.data ?? data
}

export const createTransaction = async (payload) => {
  const { data } = await API.post("/transactions", payload)
  return data
}
