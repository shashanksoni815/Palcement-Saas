import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './Context/AuthContext';
// import ProtectedRoute from './Components/ProtectedRoute';
// import Navbar from './Components/Layout/Navbar';
// import Practice from './Pages/Practice';
// import AptitudePractice from './Components/Practice/AptitudePractice';
// import CodingPractice from './Components/Practice/CodingPractice';
// import BehavioralPractice from './Components/Practice/BehavioralPractice';
// import Interviews from './Pages/Interviews';
// import ResumeAnalyzer from './Pages/ResumeAnalyzer';

// // Auth PagesS
// import Login from './pages/Login';
// import Register from './pages/Register';

// // Main Pages
// import Dashboard from './pages/Dashboard';
// import AdminPanel from './pages/AdminPanel';

import './App.css';
import ProtectedRoute from './Components/ProtectedRoute';
import Navbar from './Components/Layouts/Navbar';
import Practice from './Pages/Practice';
import AptitudePractice from './Components/Practice/ApitudePractice';
import CodingPractice from './Components/Practice/CodingPractice';
import BehavioralPractice from './Components/Practice/BehavioralPractice';
import Interviews from './Pages/Interviews';
import ResumeAnalyzer from './Pages/ResumeAnalyzer';
import Login from './Components/Auth/Login';
import Register from './Components/Auth/Register';
import Dashboard from './Components/Dashboard/Dashboard';
import AdminPanel from './Pages/AdminPanel';


function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected Routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin" element={
              <ProtectedRoute adminOnly={true}>
                <AdminPanel />
              </ProtectedRoute>
            } />
            <Route path="/practice" element={
              <ProtectedRoute>
                <Practice />
              </ProtectedRoute>
            } />
            <Route path="/practice/aptitude" element={
              <ProtectedRoute>
                <AptitudePractice />
              </ProtectedRoute>
            } />
            <Route path="/practice/coding" element={
              <ProtectedRoute>
                <CodingPractice />
              </ProtectedRoute>
            } />
            <Route path="/practice/behavioral" element={
              <ProtectedRoute>
                <BehavioralPractice />
              </ProtectedRoute>
            } />
            // Update your App.js routes section:
            <Route path="/practice/aptitude" element={
              <ProtectedRoute>
                <AptitudePractice />
              </ProtectedRoute>
            } />
            <Route path="/practice/coding" element={
              <ProtectedRoute>
                <CodingPractice />
              </ProtectedRoute>
            } />
            <Route path="/practice/behavioral" element={
              <ProtectedRoute>
                <BehavioralPractice />
              </ProtectedRoute>
            } />
            <Route path="/interviews" element={
              <ProtectedRoute>
                <Interviews />
              </ProtectedRoute>
            } />
            <Route path="/resume" element={
              <ProtectedRoute>
                <ResumeAnalyzer />
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;