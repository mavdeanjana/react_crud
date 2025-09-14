import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Attendance from './pages/Attendance';
import DepartmentList from './components/Departments/DepartmentList';
import EmployeeDashboard from './pages/EmployeeDashboard';
import Dashboard from './components/dashboard/Dashboard';
import Signup from './pages/Signup';



function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Navigate to="/admin/dashboard" />}></Route>
        <Route path="/login" element={<Login/>}></Route>
        <Route path="/Signup" element={<Signup/>}></Route>
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/employee" element={<EmployeeDashboard />}></Route>
        <Route path="/admin/department" element={<DepartmentList />}></Route>
        <Route path="/admin/attendance" element={<Attendance />} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;
