// src/components/Navbar.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="bg-blue-600 p-4 shadow-md text-white flex justify-between items-center">
      <h1 className="text-xl font-bold">Invoices</h1>
      <div className="space-x-4">
        <Link to="/" className="hover:text-gray-200">Invoices</Link>
      </div>
    </nav>
  );
};

export default Navbar;
