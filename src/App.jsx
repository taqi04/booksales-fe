import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/public";
import PublicLayout from "./layouts/public";
import Books from "./pages/public/Books"
import BookDetail from "./pages/public/Books/show";
import Cart from "./pages/public/Cart";
import Genres from "./pages/public/Genres";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";
import MyMessages from "./pages/public/Messages";
import Login from "./pages/auth/login";
import Register from "./pages/auth/register";
import AdminLayout from "./layouts/admin";
import Dashboard from "./pages/admin";
import AdminBooks from "./pages/admin/Books";
import BookCreate from "./pages/admin/Books/create";
import BookEdit from "./pages/admin/Books/edit";
import AdminAuthors from "./pages/admin/Authors";
import AdminGenres from "./pages/admin/Genres";
import AdminTransactions from "./pages/admin/Transactions";
import AdminUsers from "./pages/admin/Users";
import AdminContactMessages from "./pages/admin/ContactMessages";

// App.jsx adalah pusat routing frontend.
// Semua URL halaman public, auth, dan admin didaftarkan di file ini.
function App() {

  return (
    <>
    
    <BrowserRouter>

      <Routes>
        {/* Halaman public: bisa dibuka customer/guest tanpa masuk dashboard admin. */}
        <Route element={<PublicLayout/>}>
          <Route index element = {<Home/>}/>
          <Route path="books" element={<Books />} />
          <Route path="books/:id" element={<BookDetail />} />
          <Route path="cart" element={<Cart />} />
          <Route path="genres" element={<Genres />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="messages" element={<MyMessages />} />
       </Route> 

       {/* Halaman auth: login dan register tidak memakai PublicLayout agar tampil mandiri. */}
       <Route path="login" element ={<Login/>} />
       <Route path="register" element ={<Register/>} />

        {/* Halaman admin: dibungkus AdminLayout supaya token dan role admin dicek dulu. */}
        <Route path="admin" element={<AdminLayout/>} >
         <Route index element={<Dashboard/>}/>

        {/* Nested route khusus fitur books admin: list, create, dan edit. */}
        <Route path="books">
         <Route index element={<AdminBooks/>}/>  
         <Route path="create" element ={<BookCreate/>}/>
         <Route path=":id/edit" element ={<BookEdit/>}/>
         </Route>
         <Route path="authors" element={<AdminAuthors/>}/>
         <Route path="genres" element={<AdminGenres/>}/>
         <Route path="transactions" element={<AdminTransactions/>}/>
         <Route path="users" element={<AdminUsers/>}/>
         <Route path="contact-messages" element={<AdminContactMessages/>}/>


      </Route>

      </Routes>

    </BrowserRouter>

    </>
  )
}


export default App
