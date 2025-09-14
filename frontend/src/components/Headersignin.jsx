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
    // Update time every second
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }));
    };

    // Initial call
    updateTime();
    
    // Set interval for updates
    const timer = setInterval(updateTime, 1000);

    // Cleanup interval on component unmount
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

      {/* Main Navbar - Increased height */}
      <div className="flex items-center justify-between h-24 bg-white-800 px-6 shadow-md">
        {/* Tightly grouped left-side elements */}
        <div className="flex items-center space-x-2">
          {/* Sri Lanka Logo - Increased size */}
          <img
              src={sriLankaLogo}
              alt="Sri Lanka Telecom Logo"
              className="h-[200px] w-auto" // bigger size
            />
          
          
         </div>

        {/* Right-aligned elements */}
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
            <div className="text-xs">
              {currentTime}
            </div>
          </div>
        
        </div>
      </div>
    </div>
  );
};

export default Header;