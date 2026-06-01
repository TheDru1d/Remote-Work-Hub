import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiLogOut, FiUser, FiMenu } from 'react-icons/fi';
import { useAuthStore, useUiStore } from '../context/store';

function Navbar({ user }) {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <button
        onClick={toggleSidebar}
        className="text-gray-600 hover:text-gray-900"
      >
        <FiMenu size={24} />
      </button>

      <div className="flex items-center space-x-6">
        {user && (
          <>
            <div className="text-right">
              <p className="font-semibold text-gray-900">{user.name}</p>
              <p className="text-sm text-gray-500">{user.email}</p>
            </div>
            <img
              src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}`}
              alt={user.name}
              className="w-10 h-10 rounded-full"
            />
          </>
        )}
        <button
          onClick={handleLogout}
          className="text-gray-600 hover:text-red-600 transition"
          title="Logout"
        >
          <FiLogOut size={20} />
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
