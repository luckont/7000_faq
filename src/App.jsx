import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import Home from './pages/HomePage';
import CategoryDetail from './pages/CategoryDetail';
import PostDetail from './pages/PostDetail';
import SearchPage from './pages/SearchPage';
import FeedbackPage from './pages/FeedbackPage';
import ScrollToTop from './components/ScrollToTop';
import AdminGuard from './components/AdminGuard';
import AdminDashboard from './pages/Admin/AdminDashboard';
import PostEditor from './pages/Admin/PostEditor';
const SECRET_ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH;

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* NHÓM 1: CÁC TRANG DÀNH CHO NGƯỜI DÙNG (Cần MainLayout) */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/category/:slug" element={<CategoryDetail />} />
          <Route path="/detail/:id" element={<PostDetail />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/feedback" element={<FeedbackPage />} />
        </Route>

        {/* NHÓM 2: CÁC TRANG QUẢN TRỊ (Bọc bởi AdminGuard, không dùng MainLayout) */}
        <Route 
          path={`/${SECRET_ADMIN_PATH}`} 
          element={
            <AdminGuard>
              <AdminDashboard />
            </AdminGuard>
          } 
        />
        
        <Route 
          path={`/${SECRET_ADMIN_PATH}/new`} 
          element={
            <AdminGuard>
              <PostEditor />
            </AdminGuard>
          } 
        />
        
        <Route 
          path={`/${SECRET_ADMIN_PATH}/edit/:id`} 
          element={
            <AdminGuard>
              <PostEditor />
            </AdminGuard>
          } 
        />

        {/* Chống lỗi: Nếu gõ sai URL thì về Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;