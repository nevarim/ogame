import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/auth/Login'
import RaceSelection from './components/auth/RaceSelection'
import Dashboard from './components/Dashboard'
import Market from './components/Market/Market'
import Territories from './components/Territories/Territories'
import AdminPanel from './components/admin/AdminPanel'
import ProtectedRoute from './components/auth/ProtectedRoute'
import './styles/App.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/race-selection" element={
          <ProtectedRoute>
            <RaceSelection />
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/market" element={
          <ProtectedRoute>
            <Market />
          </ProtectedRoute>
        } />
        <Route path="/territories" element={
          <ProtectedRoute>
            <Territories />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute>
            <AdminPanel />
          </ProtectedRoute>
        } />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  )
}

export default App