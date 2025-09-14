import React from 'react';
import { useAuth } from '../context/authContext';
import { useNavigate } from 'react-router-dom';
//import exciseLogo from '../../assets/excise-logo.png'; // Add your logo file

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex flex-col">
      {/* Marquee Banner */}
      <div className="bg-blue-800 text-white py-1 px-4 overflow-hidden">
        <marquee behavior="scroll" direction="left" scrollamount="5">
          Excise Department of Sri Lanka 
        </marquee>
      </div>

      {/* Main Navbar */}
      <div className="flex items-center justify-between h-16 bg-blue-900 px-6 shadow-md">
        <div className="flex items-center space-x-4">
          <p className="text-white font-medium">
            Welcome to Excise Department Reception
          </p>
        </div>

        <div className="flex items-center space-x-6">
          <div className="text-white text-sm hidden md:block">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>
          
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-md transition-colors duration-200 flex items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
            </svg>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Navbar;