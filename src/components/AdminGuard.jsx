import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';

const AdminGuard = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN;

  useEffect(() => {
    const checkAuth = () => {
      const savedPin = localStorage.getItem('admin_access_token');
      
      if (savedPin === ADMIN_PIN) {
        setIsAuthenticated(true);
      } else {
        const inputPin = prompt("Nhập mã PIN để truy cập hệ thống quản trị:");
        if (inputPin === ADMIN_PIN) {
          localStorage.setItem('admin_access_token', ADMIN_PIN);
          setIsAuthenticated(true);
        } else {
          alert("Mã PIN không đúng!");
          setIsAuthenticated(false);
        }
      }
    };
    checkAuth();
  }, []);

  if (isAuthenticated === null) return null; // Đang check thì không hiện gì
  if (isAuthenticated === false) return <Navigate to="/" />; // Sai thì đuổi về Home

  return children;
};

export default AdminGuard;