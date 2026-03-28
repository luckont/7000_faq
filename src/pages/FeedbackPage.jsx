import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Send, CheckCircle2, Loader2, MessageSquare } from 'lucide-react';
import { feedbacks } from '../services/api';

const FeedbackPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // 1. Lấy context bài viết từ PostDetail
  const { postId, postTitle } = location.state || {};

  const [formData, setFormData] = useState({
    subject: '',
    email: '',
    message: ''
  });
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error

  // 2. Xử lý quay về tự động
  useEffect(() => {
    let timer;
    if (status === 'success') {
      timer = setTimeout(() => navigate(-1), 3000);
    }
    return () => clearTimeout(timer); // Cleanup tránh memory leak
  }, [status, navigate]);

  // 3. Logic Gửi Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'submitting') return;

    setStatus('submitting');
    try {
      // Gửi kèm thông tin bài viết nếu có
      await feedbacks.create({ 
        ...formData, 
        postId: postId || null, 
        postTitle: postTitle || "N/A" 
      });
      setStatus('success');
    } catch (err) {
      console.error("Feedback Error:", err);
      setStatus('error');
      alert("Lỗi gửi góp ý. Vui lòng kiểm tra kết nối mạng và thử lại!");
    }
  };

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  // Giao diện Thành công
  if (status === 'success') {
    return (
      <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-300">
        <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-6 shadow-sm">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        <h2 className="text-3xl font-black text-text-main mb-3">Gửi thành công!</h2>
        <p className="text-text-sub max-w-xs leading-relaxed">
          Cảm ơn góp ý quý báu của bạn. Chúng tôi sẽ sớm cập nhật nội dung này.
        </p>
        <button 
          onClick={() => navigate(-1)}
          className="mt-8 text-brand-primary font-bold hover:underline"
        >
          Quay lại ngay
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-surface pb-10">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-brand-border px-4 py-4 flex items-center">
        <button 
          onClick={() => navigate(-1)} 
          className="p-1 -ml-1 hover:bg-brand-surface rounded-full transition-all active:scale-90"
        >
          <ChevronLeft className="w-7 h-7 text-text-main" />
        </button>
        <h1 className="ml-3 font-bold text-lg text-text-main uppercase tracking-tight">Góp ý nội dung</h1>
      </header>

      <div className="max-w-xl mx-auto px-6 py-10">
        <header className="mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-brand-primary/10 text-brand-primary rounded-2xl mb-4">
            <MessageSquare size={24} />
          </div>
          <h2 className="text-3xl font-black text-text-main mb-3">Chúng tôi lắng nghe bạn</h2>
          <div className="p-4 bg-white border border-brand-border rounded-2xl shadow-sm">
            <p className="text-text-sub text-sm leading-relaxed">
              {postTitle 
                ? <span className="text-text-main font-medium italic underline decoration-brand-primary/30">Đang góp ý cho: {postTitle}</span>
                : "Mọi ý kiến của bạn đều giúp hệ thống tra cứu hoàn thiện hơn mỗi ngày."}
            </p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Subject */}
          <div className="space-y-2">
            <label className="text-[11px] font-black text-text-sub uppercase tracking-wider ml-1">Chủ đề</label>
            <input 
              required
              name="subject"
              type="text"
              placeholder="Ví dụ: Sai quy trình, Lỗi chính tả..."
              className="w-full p-4 bg-white border border-brand-border focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 rounded-2xl outline-none transition-all"
              onChange={handleChange}
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label className="text-[11px] font-black text-text-sub uppercase tracking-wider ml-1">Email liên hệ (không bắt buộc)</label>
            <input 
              name="email"
              type="email"
              placeholder="your.name@agribank.com.vn (không bắt buộc)"
              className="w-full p-4 bg-white border border-brand-border focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 rounded-2xl outline-none transition-all"
              onChange={handleChange}
            />
          </div>

          {/* Message */}
          <div className="space-y-2">
            <label className="text-[11px] font-black text-text-sub uppercase tracking-wider ml-1">Nội dung góp ý</label>
            <textarea 
              required
              name="message"
              rows="5"
              placeholder="Mô tả chi tiết vấn đề bạn gặp phải..."
              className="w-full p-4 bg-white border border-brand-border focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 rounded-2xl outline-none transition-all resize-none"
              onChange={handleChange}
            />
          </div>

          <button 
            type="submit"
            disabled={status === 'submitting'}
            className="w-full bg-brand-primary text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            {status === 'submitting' ? (
              <><Loader2 className="animate-spin" size={20} /> Đang gửi dữ liệu...</>
            ) : (
              <><Send size={18} /> Gửi góp ý ngay</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default FeedbackPage;