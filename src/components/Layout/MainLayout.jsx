import React from 'react';
import { Outlet } from 'react-router-dom'; // 1. Thêm import Outlet

const MainLayout = () => { // 2. Không cần nhận {children} nữa
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
      
      {/* Navbar */}
      <nav className="sticky top-0 h-16 bg-white/95 backdrop-blur-sm border-b border-brand-border flex-shrink-0 z-50">
        <div className="h-full flex items-center justify-center gap-2">
          <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
            A
          </div>
          <h1 className="text-lg font-bold tracking-tight">
            <span className="text-text-main">7000</span>{" "}
            <span className="text-brand-primary">FAQ</span>
          </h1>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 relative">
        {/* 3. Thay {children} bằng <Outlet /> */}
        <Outlet /> 
      </main>

      {/* Mini Footer */}
      <footer className="bg-white border-t border-brand-border py-2 flex-shrink-0 text-center text-[10px] md:text-xs text-text-sub">
        <p>© 2026 by Lucdinhdai • <span className="hidden md:inline">Hệ thống hỗ trợ nghiệp vụ • </span>V1.0.0</p>
      </footer>
    </div>
  );
};

export default MainLayout;