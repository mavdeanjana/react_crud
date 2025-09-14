import React from 'react'
import { NavLink } from 'react-router-dom'
import { 
  FaTachometerAlt, 
  FaUsers, 
  FaBuilding, 
} from 'react-icons/fa'

const navItems = [
  { label: 'Visitor Management Dashboard', path: '/admin/dashboard'},
  { label: 'Visitor Check-In Portal', path: '/admin/attendance'},
  { label: 'Visitor Departments', path: '/admin/department'},  
]

const AdminSidebar = () => {
  return (
    <div className="w-64 h-screen bg-[#1a365d] text-white flex flex-col p-4 space-y-4">
      <h3 className="text-2xl font-bold mb-6 border-b pb-2 text-center border-[#d4af37]">Reception System</h3>

      <nav className="flex flex-col space-y-3">
        {navItems.map((item, index) => (
          <NavLink 
            key={index}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-2 rounded hover:bg-[#2c5282] transition ${
                isActive ? 'bg-[#2a4365] font-semibold border-l-4 border-[#d4af37]' : ''
              }`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export default AdminSidebar