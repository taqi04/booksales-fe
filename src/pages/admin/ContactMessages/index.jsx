import { useEffect, useState } from "react";
import {
  deleteContactMessage,
  getContactMessages,
  replyContactMessage,
  updateContactMessage,
} from "../../../_services/contactMessages";

// Warna badge status pesan contact.
const statusClassNames = {
  new: "bg-indigo-100 text-indigo-700",
  read: "bg-amber-100 text-amber-700",
  closed: "bg-green-100 text-green-700",
};

// Format tanggal pesan/balasan.
const formatDate = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
};

// Halaman admin untuk membaca, membalas, mengubah status, dan menghapus pesan contact.
export default function AdminContactMessages() {
  const [messages, setMessages] = useState([]);
  const [replyForms, setReplyForms] = useState({});
  const [replyingId, setReplyingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    // Mengambil semua pesan contact yang masuk dari backend.
    const fetchMessages = async () => {
      try {
        setErrorMessage("");
        const data = await getContactMessages();
        setMessages(data);
      } catch (error) {
        setErrorMessage("Gagal mengambil pesan contact.");
        console.error("Error get contact messages:", error.response?.data ?? error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();
  }, []);

  // Mengubah status pesan, misalnya new -> read atau closed.
  const handleStatusChange = async (message, status) => {
    try {
      const response = await updateContactMessage(message.id, { status });
      setMessages((currentMessages) =>
        currentMessages.map((item) =>
          item.id === message.id ? response.data : item
        )
      );
    } catch (error) {
      setErrorMessage("Gagal mengubah status pesan.");
      console.error("Error update contact message:", error.response?.data ?? error.message);
    }
  };

  // Menyimpan isi textarea balasan per id pesan.
  const handleReplyChange = (messageId, value) => {
    setReplyForms((currentForms) => ({ ...currentForms, [messageId]: value }));
  };

  // Mengirim balasan admin ke backend dan memperbarui list pesan di halaman.
  const handleReply = async (message) => {
    const replyText = String(replyForms[message.id] ?? "").trim();
    if (!replyText) return;

    try {
      setReplyingId(message.id);
      setErrorMessage("");
      const response = await replyContactMessage(message.id, { message: replyText });

      setMessages((currentMessages) =>
        currentMessages.map((item) =>
          item.id === message.id ? response.data : item
        )
      );
      setReplyForms((currentForms) => ({ ...currentForms, [message.id]: "" }));
    } catch (error) {
      setErrorMessage("Gagal mengirim balasan.");
      console.error("Error reply contact message:", error.response?.data ?? error.message);
    } finally {
      setReplyingId(null);
    }
  };

  // Menghapus pesan contact setelah admin konfirmasi.
  const handleDelete = async (message) => {
    const isConfirmed = window.confirm(`Hapus pesan dari ${message.name}?`);
    if (!isConfirmed) return;

    try {
      await deleteContactMessage(message.id);
      setMessages((currentMessages) => currentMessages.filter((item) => item.id !== message.id));
    } catch (error) {
      setErrorMessage("Gagal menghapus pesan.");
      console.error("Error delete contact message:", error.response?.data ?? error.message);
    }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
        <p className="text-sm font-semibold uppercase text-indigo-700">Customer contact</p>
        <h1 className="mt-2 text-2xl font-bold text-gray-950 dark:text-white">
          Pesan untuk Admin
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Pesan dari halaman Contact akan masuk ke sini. Admin bisa tandai pesan sebagai dibaca atau selesai.
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
            <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3">Pengirim</th>
                <th className="px-4 py-3">Pesan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center">Loading messages...</td>
                </tr>
              ) : messages.length > 0 ? (
                messages.map((message) => (
                  <tr key={message.id} className="border-b align-top dark:border-gray-700">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-gray-950 dark:text-white">{message.name}</p>
                      <a href={`mailto:${message.email}`} className="text-xs text-indigo-700 hover:underline">
                        {message.email}
                      </a>
                    </td>
                    <td className="max-w-lg px-4 py-4">
                      <p className="font-semibold text-gray-950 dark:text-white">{message.subject}</p>
                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-600 dark:text-gray-300">
                        {message.message}
                      </p>
                      {(message.replies ?? []).length > 0 && (
                        <div className="mt-4 space-y-2">
                          {message.replies.map((reply) => (
                            <div key={reply.id} className="rounded-lg border border-indigo-100 bg-indigo-50 p-3">
                              <p className="text-xs font-semibold text-indigo-700">
                                Balasan {reply.admin?.name ? `oleh ${reply.admin.name}` : "admin"}
                              </p>
                              <p className="mt-1 whitespace-pre-line text-sm leading-6 text-gray-700">
                                {reply.message}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="mt-4">
                        <textarea
                          rows="3"
                          value={replyForms[message.id] ?? ""}
                          onChange={(event) => handleReplyChange(message.id, event.target.value)}
                          placeholder="Tulis balasan untuk customer..."
                          className="block w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-900 focus:border-indigo-600 focus:ring-indigo-600"
                        />
                        <button
                          type="button"
                          onClick={() => handleReply(message)}
                          disabled={replyingId === message.id || !String(replyForms[message.id] ?? "").trim()}
                          className="mt-2 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {replyingId === message.id ? "Mengirim..." : "Kirim Balasan"}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClassNames[message.status] ?? statusClassNames.new}`}>
                        {message.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs">{formatDate(message.created_at)}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(message, "read")}
                          className="rounded-lg border border-amber-200 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-50"
                        >
                          Read
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(message, "closed")}
                          className="rounded-lg border border-green-200 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50"
                        >
                          Close
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(message)}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center">Belum ada pesan contact.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
