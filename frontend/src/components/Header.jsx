import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/authContext';
import { useNavigate } from 'react-router-dom';
import sriLankaLogo from '../assets/logo.png';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        })
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col">
      {/* Marquee Banner */}
      <div className="bg-blue-900 text-white py-1 px-4 overflow-hidden">
        <marquee behavior="scroll" direction="left" scrollamount="5">
          SRI LANKA TELECOM - WELCOME TO SLT
        </marquee>
      </div>

      {/* Main Navbar */}
      <div className="flex items-center justify-between h-24 bg-white-800 px-6 shadow-md">
        {/* Left-side */}
    <div className="flex items-center space-x-2">
  <img
    src={sriLankaLogo}
    alt="Sri Lanka Telecom Logo"
    className="h-[200px] w-auto" // bigger size
  />
</div>



        {/* Right-side */}
        <div className="flex items-center space-x-6">
          <div className="text-black text-sm hidden md:block text-right">
            <div>
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
            <div className="text-xs mt-1">{currentTime}</div>
          </div>

          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-900 text-white rounded-md transition-colors duration-200"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;
