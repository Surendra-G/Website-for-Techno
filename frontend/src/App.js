import React from "react";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes";
import "./App.css";
import Navbar from "./components/navbar/navbar";
import Footer from "./components/footer/footer";

function App() {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('user_role');

  return (
    <BrowserRouter>
      <Navbar />
      <AppRoutes />
      {(userRole === 'customer' || !token) && <Footer />}
    </BrowserRouter>
  );
}

export default App;