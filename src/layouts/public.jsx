import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import FloatingCart from "../components/FloatingCart";

// Layout public membungkus semua halaman customer/guest.
// Isi halaman akan muncul di Outlet, sementara Navbar/Footer/Cart selalu ikut tampil.
export default function PublicLayout() {
    return (
      <>
        <Navbar />
        <Outlet />
        <FloatingCart />
        <Footer />
      </>
    )
}
