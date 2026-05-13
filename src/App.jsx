import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/public";
import PublicLayout from "./layouts/public";
import Books from "./pages/public/Books"
import Genres from "./pages/public/Genres";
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

function App() {

  return (
    <>
    
    <BrowserRouter>

      <Routes>
        {/* public */}
        <Route element={<PublicLayout/>}>
          <Route index element = {<Home/>}/>
          <Route path="books" element={<Books />} />
          <Route path="genres" element={<Genres />} />
       </Route> 

       {/* auth */}
       <Route path="login" element ={<Login/>} />
       <Route path="register" element ={<Register/>} />

        {/* admin */}
        <Route path="admin" element={<AdminLayout/>} >
         <Route index element={<Dashboard/>}/>


        <Route path="books">
         <Route index element={<AdminBooks/>}/>  
         <Route path="create" element ={<BookCreate/>}/>
         <Route path=":id/edit" element ={<BookEdit/>}/>
         </Route>
         <Route path="authors" element={<AdminAuthors/>}/>
         <Route path="genres" element={<AdminGenres/>}/>
         <Route path="transactions" element={<AdminTransactions/>}/>


      </Route>

      </Routes>

    </BrowserRouter>

    </>
  )
}


export default App
