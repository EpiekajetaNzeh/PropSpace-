import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import RouteGuard from './components/RouteGuard';
import Navbar from './components/Navbar';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import MyListings from './pages/MyListings';
import PropertyForm from './pages/PropertyForm';
import Profile from './pages/Profile';
import PropertyDetails from './pages/PropertyDetails';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app-container">
          <Navbar />
          
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/properties/:id" element={<PropertyDetails />} />

              {/* Protected Routes (Authenticated only) */}
              <Route 
                path="/my-listings" 
                element={
                  <RouteGuard>
                    <MyListings />
                  </RouteGuard>
                } 
              />
              <Route 
                path="/create-listing" 
                element={
                  <RouteGuard>
                    <PropertyForm />
                  </RouteGuard>
                } 
              />
              <Route 
                path="/edit-listing/:id" 
                element={
                  <RouteGuard>
                    <PropertyForm />
                  </RouteGuard>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <RouteGuard>
                    <Profile />
                  </RouteGuard>
                } 
              />

              {/* Fallback redirect */}
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
