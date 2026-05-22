import API from "../_api";

// Mengirim pesan contact dari user/guest ke admin.
export const createContactMessage = async (payload) => {
  const { data } = await API.post("/contact-messages", payload);
  return data;
};

// Admin mengambil semua pesan contact yang masuk.
export const getContactMessages = async () => {
  const { data } = await API.get("/contact-messages");
  const messages = data.data?.data ?? data.data ?? data;
  return Array.isArray(messages) ? messages : [];
};

// Customer mengambil pesan miliknya sendiri beserta balasan admin.
export const getMyContactMessages = async () => {
  const { data } = await API.get("/my/contact-messages");
  const messages = data.data?.data ?? data.data ?? data;
  return Array.isArray(messages) ? messages : [];
};

// Admin mengubah status/isi data pesan contact jika diperlukan.
export const updateContactMessage = async (id, payload) => {
  const { data } = await API.put(`/contact-messages/${id}`, payload);
  return data;
};

// Admin mengirim balasan untuk satu pesan contact.
export const replyContactMessage = async (id, payload) => {
  const { data } = await API.post(`/contact-messages/${id}/replies`, payload);
  return data;
};

// Admin menghapus pesan contact.
export const deleteContactMessage = async (id) => {
  const { data } = await API.delete(`/contact-messages/${id}`);
  return data;
};
