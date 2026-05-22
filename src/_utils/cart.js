const CART_KEY = "booksales_cart";

// Menyamakan bentuk data buku sebelum disimpan ke localStorage cart.
// Tujuannya agar item cart punya field yang konsisten walaupun sumber datanya berbeda.
const normalizeCartItem = (book, quantity) => ({
  id: book.id,
  title: book.title,
  description: book.description,
  price: Number(book.price) || 0,
  stock: Number(book.stock) || 0,
  quantity,
  cover_photo: book.cover_photo,
  cover_url: book.cover_url,
  cover: book.cover,
  author: book.author,
  genre: book.genre,
  genre_id: book.genre_id,
});

// Memberi tahu component lain bahwa isi keranjang berubah.
// FloatingCart dan halaman Cart mendengarkan event ini.
const notifyCartChange = () => {
  window.dispatchEvent(new Event("cart-change"));
};

// Membaca isi keranjang dari localStorage.
// Jika datanya rusak atau kosong, kembalikan array kosong.
export const getCartItems = () => {
  try {
    const items = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
};

// Menyimpan isi keranjang terbaru ke localStorage.
export const saveCartItems = (items) => {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  notifyCartChange();
};

// Menambah buku ke keranjang.
// Jika buku sudah ada, quantity ditambah tetapi tetap dibatasi oleh stok.
export const addCartItem = (book, quantity = 1) => {
  const items = getCartItems();
  const requestedQuantity = Math.max(Number(quantity) || 1, 1);
  const stock = Number(book.stock) || requestedQuantity;
  const existingItem = items.find((item) => item.id === book.id);

  if (existingItem) {
    const nextItems = items.map((item) =>
      item.id === book.id
        ? {
            ...item,
            ...normalizeCartItem(book, Math.min(item.quantity + requestedQuantity, stock)),
          }
        : item
    );

    saveCartItems(nextItems);
    return nextItems;
  }

  const nextItems = [
    ...items,
    normalizeCartItem(book, Math.min(requestedQuantity, stock)),
  ];

  saveCartItems(nextItems);
  return nextItems;
};

// Mengubah jumlah buku di keranjang dan memastikan tidak kurang dari 1 atau lebih dari stok.
export const updateCartItemQuantity = (bookId, quantity) => {
  const nextItems = getCartItems().map((item) =>
    item.id === bookId
      ? {
          ...item,
          quantity: Math.min(Math.max(Number(quantity) || 1, 1), Number(item.stock) || 1),
        }
      : item
  );

  saveCartItems(nextItems);
  return nextItems;
};

// Menghapus satu buku dari keranjang.
export const removeCartItem = (bookId) => {
  const nextItems = getCartItems().filter((item) => item.id !== bookId);
  saveCartItems(nextItems);
  return nextItems;
};

// Menghitung total harga semua item dalam keranjang.
export const getCartTotal = (items = getCartItems()) =>
  items.reduce((total, item) => total + Number(item.price) * Number(item.quantity), 0);
