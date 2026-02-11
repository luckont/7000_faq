import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Edit3,
  Trash2,
  FileText,
  MessageSquare,
  BarChart3,
  Eye,
  LogOut,
  Search,
  AlertTriangle,
  CheckCircle,
  X,
} from "lucide-react";

import {
  getAllPosts,
  getAllFeedbacks,
  deletePost,
  updateFeedbackStatus,
} from "../../services/adminService";

const ADMIN_ROUTE = import.meta.env.VITE_ADMIN_PATH;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [postsData, feedbackData] = await Promise.all([
          getAllPosts(),
          getAllFeedbacks(),
        ]);
        setPosts(postsData || []);
        setFeedbacks(Array.isArray(feedbackData) ? feedbackData : []);
      } catch (error) {
        console.error("Lỗi tải dashboard:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Cập nhật stats sử dụng trạng thái "Resolved"
  const stats = useMemo(() => {
    const safePosts = Array.isArray(posts) ? posts : [];
    const safeFeedbacks = Array.isArray(feedbacks) ? feedbacks : [];

    const total = safePosts.length;
    const highRisk = safePosts.filter((p) => p.Severity === "High").length;
    
    // Đếm feedback có trạng thái là Resolved
    const resolvedFBCount = safeFeedbacks.filter(
      (f) => f.ProcessStatus === "Resolved"
    ).length;
    
    const totalFB = safeFeedbacks.length;
    const pendingFB = totalFB - resolvedFBCount;

    return {
      total,
      highRisk,
      fbRatio: totalFB > 0 ? `${Math.round((resolvedFBCount / totalFB) * 100)}%` : "0%",
      pendingFeedback: pendingFB,
      totalViews: safePosts.reduce((sum, p) => sum + (Number(p.ViewCount) || 0), 0),
    };
  }, [posts, feedbacks]);

  const filteredPosts = posts.filter(
    (p) =>
      p.Title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.Code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenFeedback = (fb) => {
    setSelectedFeedback(fb);
    setIsModalOpen(true);
  };

  const handleResolveFeedback = async (id) => {
    try {
      // Gửi trạng thái "Resolved" lên server
      await updateFeedbackStatus(id, "Resolved");
      setFeedbacks((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, ProcessStatus: "Resolved" } : f
        )
      );
      setIsModalOpen(false);
      alert("Đã đánh dấu xử lý hoàn thành!");
    } catch (err) {
      alert("Lỗi: Không thể cập nhật trạng thái. Vui lòng kiểm tra lại cấu hình Airtable.");
    }
  };

  const handleDelete = async (id, title) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa bài viết: "${title}"?`)) {
      try {
        await deletePost(id);
        setPosts((prev) => prev.filter((p) => p.id !== id));
        alert("Đã xóa thành công!");
      } catch (err) {
        alert("Không thể xóa bài viết này.");
      }
    }
  };

  const logout = () => {
    localStorage.removeItem("admin_access_token");
    window.location.href = "/";
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Đang khởi tạo hệ thống...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-slate-900">
      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden lg:flex flex-col sticky top-0 h-screen">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-brand-primary/20">A</div>
          <div>
            <h2 className="font-bold text-slate-800 leading-none text-sm">Quản Trị Viên</h2>
            <span className="text-[10px] text-green-500 font-bold uppercase tracking-wider">Online</span>
          </div>
        </div>

        <nav className="p-4 flex-1 space-y-1">
          <NavItem icon={<BarChart3 size={18} />} label="Tổng quan" active={activeTab === "overview"} onClick={() => setActiveTab("overview")} />
          <NavItem icon={<FileText size={18} />} label="Bài hướng dẫn" active={activeTab === "posts"} onClick={() => setActiveTab("posts")} />
          <NavItem 
            icon={<MessageSquare size={18} />} 
            label="Phản hồi" 
            count={stats.pendingFeedback} 
            active={activeTab === "feedbacks"} 
            onClick={() => setActiveTab("feedbacks")} 
          />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-all font-medium">
            <LogOut size={18} /> Đăng xuất
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-4 md:p-8 lg:p-10 overflow-y-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">
              {activeTab === "overview" && "Tổng quan hệ thống"}
              {activeTab === "posts" && "Quản lý bài hướng dẫn"}
              {activeTab === "feedbacks" && "Danh sách phản hồi"}
            </h1>
            <p className="text-slate-500 mt-1">Vận hành dữ liệu thời gian thực</p>
          </div>
          {activeTab === "posts" && (
            <button onClick={() => navigate(`${ADMIN_ROUTE}/new`)} className="flex items-center gap-2 bg-brand-primary text-white px-6 py-3 rounded-xl font-bold shadow-xl shadow-brand-primary/20 hover:-translate-y-0.5 transition-all active:scale-95">
              <Plus size={20} strokeWidth={3} /> Thêm bài mới
            </button>
          )}
        </header>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="animate-in fade-in duration-500">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <StatCard color="blue" icon={<FileText />} label="Tổng bài viết" value={stats.total} />
              <StatCard color="red" icon={<AlertTriangle />} label="Rủi ro cao" value={stats.highRisk} />
              <StatCard color="green" icon={<Eye />} label="Lượt xem tổng" value={stats.totalViews.toLocaleString()} />
              <StatCard color="orange" icon={<MessageSquare />} label="Tỷ lệ xử lý FB" value={stats.fbRatio} subtext={`Còn ${stats.pendingFeedback} tin`} />
            </div>

            <section>
              <h2 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                <MessageSquare size={20} className="text-orange-500" /> Phản hồi mới
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {feedbacks
                  .filter((f) => f.ProcessStatus !== "Resolved")
                  .slice(0, 3)
                  .map((fb) => (
                    <div key={fb.id} onClick={() => handleOpenFeedback(fb)} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:border-orange-200 cursor-pointer transition-all">
                      <p className="text-slate-600 text-sm line-clamp-2 mb-3 italic">"{fb.Message}"</p>
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase">
                        <span>{fb.UserEmail || "Ẩn danh"}</span>
                        <span className="text-orange-500">Chi tiết →</span>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: POSTS */}
        {activeTab === "posts" && (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-100 bg-white">
                <div className="relative w-full max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type="text"
                    placeholder="Tìm mã số hoặc tiêu đề..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-primary/20 outline-none text-sm transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-slate-400 text-[10px] uppercase font-bold tracking-widest border-b border-slate-50">
                      <th className="px-6 py-4">Mã số</th>
                      <th className="px-6 py-4">Tiêu đề hướng dẫn</th>
                      <th className="px-6 py-4 text-center">Mức độ</th>
                      <th className="px-6 py-4 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredPosts.map((post) => (
                      <tr key={post.id} className="group hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-mono text-xs font-bold text-slate-600">{post.Code}</td>
                        <td className="px-6 py-4 font-bold text-slate-700">{post.Title}</td>
                        <td className="px-6 py-4 text-center"><SeverityBadge level={post.Severity} /></td>
                        <td className="px-6 py-4 text-right">
                          <button onClick={() => navigate(`${ADMIN_ROUTE}/edit/${post.id}`)} className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                            <Edit3 size={18} />
                          </button>
                          <button onClick={() => handleDelete(post.id, post.Title)} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: FEEDBACKS */}
        {activeTab === "feedbacks" && (
          <div className="animate-in slide-in-from-bottom-4 duration-500 space-y-4">
            {feedbacks.length > 0 ? (
              feedbacks.map((fb) => {
                const isResolved = fb.ProcessStatus === "Resolved";
                return (
                  <div
                    key={fb.id}
                    onClick={() => handleOpenFeedback(fb)}
                    className={`p-6 rounded-2xl border transition-all cursor-pointer flex justify-between items-center ${
                      isResolved ? "bg-slate-50 border-slate-100 opacity-60" : "bg-white border-orange-100 shadow-sm hover:border-orange-300"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                          isResolved ? "bg-green-100 text-green-600" : "bg-orange-500 text-white"
                        }`}>
                          {isResolved ? "Đã xong" : "Chờ xử lý"}
                        </span>
                        <span className="text-xs font-bold text-slate-800">{fb.UserEmail || "Ẩn danh"}</span>
                      </div>
                      <h4 className="font-bold text-slate-700 text-sm mb-1">{fb.Subject}</h4>
                      <p className="text-slate-600 text-sm italic line-clamp-1">"{fb.Message}"</p>
                    </div>
                    <CheckCircle size={24} className={isResolved ? "text-green-500" : "text-slate-200"} />
                  </div>
                );
              })
            ) : (
              <div className="text-center py-20 text-slate-400 font-medium">Hiện tại chưa có phản hồi nào.</div>
            )}
          </div>
        )}
      </main>

      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        feedback={selectedFeedback}
        onResolve={handleResolveFeedback}
      />
    </div>
  );
};

// MODAL CHI TIẾT
const FeedbackModal = ({ isOpen, onClose, feedback, onResolve }) => {
  if (!isOpen || !feedback) return null;
  const isResolved = feedback.ProcessStatus === "Resolved";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xl font-black text-slate-800">Chi tiết phản hồi</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400"><X size={20} /></button>
        </div>

        <div className="p-8 space-y-6">
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest block mb-1">Chủ đề</label>
            <p className="font-bold text-slate-800 text-lg">{feedback.Subject || "Không có tiêu đề"}</p>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border-l-4 border-orange-400">
            <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest block mb-2">Nội dung góp ý</label>
            <p className="text-slate-700 leading-relaxed italic">"{feedback.Message}"</p>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest block mb-1">Người gửi</label>
              <p className="font-bold text-slate-800 truncate text-sm">{feedback.UserEmail || "Ẩn danh"}</p>
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest block mb-1">Thời gian</label>
              <p className="text-slate-500 text-sm">{feedback.CreatedAt ? new Date(feedback.CreatedAt).toLocaleString("vi-VN") : "N/A"}</p>
            </div>
          </div>
        </div>

        <div className="p-6 flex gap-3">
          {!isResolved && (
            <button
              onClick={() => onResolve(feedback.id)}
              className="flex-1 bg-brand-primary text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all"
            >
              <CheckCircle size={20} /> Đánh dấu hoàn thành
            </button>
          )}
          <button onClick={onClose} className="px-6 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition-all flex-1">
            Đóng cửa sổ
          </button>
        </div>
      </div>
    </div>
  );
};

// COMPONENT PHỤ
const NavItem = ({ icon, label, active = false, count = 0, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all font-medium text-sm ${
      active ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20" : "text-slate-500 hover:bg-slate-50"
    }`}
  >
    <div className="flex items-center gap-3">
      {icon}
      <span>{label}</span>
    </div>
    {count > 0 && (
      <span className={`text-[10px] px-2 py-0.5 rounded-full ${active ? "bg-white/20 text-white" : "bg-red-100 text-red-600 font-bold"}`}>
        {count}
      </span>
    )}
  </button>
);

const StatCard = ({ icon, label, value, color, subtext }) => {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    red: "bg-red-50 text-red-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
  };
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${colors[color]}`}>
        {React.cloneElement(icon, { size: 24 })}
      </div>
      <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">{label}</p>
      <div className="flex items-baseline gap-2">
        <p className="text-2xl font-black text-slate-800 mt-1">{value}</p>
        {subtext && <span className="text-[10px] text-slate-400 font-medium">{subtext}</span>}
      </div>
    </div>
  );
};

const SeverityBadge = ({ level }) => {
  const styles = {
    High: "bg-red-50 text-red-600 border-red-100",
    Medium: "bg-amber-50 text-amber-600 border-amber-100",
    Low: "bg-emerald-50 text-emerald-600 border-emerald-100",
  };
  return (
    <span className={`text-[10px] font-black px-2.5 py-1 rounded-full border ${styles[level] || styles.Low} uppercase`}>
      {level || "Low"}
    </span>
  );
};

export default AdminDashboard;