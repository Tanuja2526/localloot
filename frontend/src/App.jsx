// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header/Header.jsx";
import Footer from "./components/Footer/Footer.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { BookmarkProvider } from "./context/BookmarkContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

// Pages
import Home from "./pages/Home/Home.jsx";
import Category from "./pages/Category.jsx";
import AreaOffers from "./pages/AreaOffers.jsx";
import ShopDetails from "./pages/ShopDetails.jsx";
import Contact from "./pages/Contact.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Supplier from "./pages/Supplier.jsx";
import Search from "./pages/Search.jsx";
import AdminDashboard from "./pages/dashboards/AdminDashboard.jsx";
import UserDashboard from "./pages/dashboards/UserDashboard.jsx";
import OwnerDashboard from "./pages/dashboards/OwnerDashboard.jsx";

import "./App.css"; // Global styles

function App() {
  return (
    <AuthProvider>
      <BookmarkProvider>
        <Router>
          <div className="app-container">
          {/* Header always visible */}
          <Header />

          {/* Route switch */}
          <div className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/categories" element={<Category />} />
              <Route path="/offers/:areaId?" element={<AreaOffers />} />
              <Route path="/shop/:shopId" element={<ShopDetails />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/supplier" element={<Supplier />} />
              <Route path="/search" element={<Search />} />

              {/* Dashboards */}
              <Route path="/admin" element={
                <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
              } />
              <Route path="/user" element={
                <ProtectedRoute role="user"><UserDashboard /></ProtectedRoute>
              } />
              <Route path="/owner" element={
                <ProtectedRoute role="owner"><OwnerDashboard /></ProtectedRoute>
              } />
            </Routes>
          </div>

          {/* Footer always visible */}
          <Footer />
          </div>
        </Router>
      </BookmarkProvider>
    </AuthProvider>
  );
}

export default App;
