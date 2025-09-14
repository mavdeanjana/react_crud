import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-blue-900 text-white py-4 mt-auto">
      <div className="container mx-auto px-4 text-center"> {/* text-center here */}
        <div>
          <p className="text-sm">© {new Date().getFullYear()} SLT of Sri Lanka</p>
          <p className="text-xs opacity-80">All Rights Reserved</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;