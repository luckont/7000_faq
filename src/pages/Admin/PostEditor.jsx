import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Loader2, Info, AlertCircle } from 'lucide-react';
import { createPost, updatePost } from '../../services/adminService'; // Sử dụng chung file service tổng
import { getPostDetail, getCategories } from '../../services/adminService';

const PostEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    code: '',
    content: '',
    categoryId: '',
    severity: 'Low'
  });

  // 1. Tải dữ liệu ban đầu
  useEffect(() => {
    const initData = async () => {
      try {
        setLoading(true);
        const cats = await getCategories();
        setCategories(cats);

        if (id) {
          const data = await getPostDetail(id);
          setFormData({
            title: data.Title || '',
            code: data.Code || '',
            content: data.Content || '',
            categoryId: data.Category?.[0] || '', // Airtable link field trả về array
            severity: data.Severity || 'Low'
          });
        }
      } catch (err) {
        setError("Không thể tải dữ liệu. Vui lòng kiểm tra kết nối.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, [id]);

  // 2. Xử lý Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.categoryId) return alert("Vui lòng chọn danh mục!");

    setSaving(true);
    try {
      if (id) {
        await updatePost(id, formData);
      } else {
        await createPost(formData);
      }
      navigate(-1); 
    } catch (err) {
      alert("Lỗi khi lưu dữ liệu vào Airtable!");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
      <Loader2 className="w-10 h-10 animate-spin text-brand-primary mb-4" />
      <p className="text-slate-500 font-medium">Đang chuẩn bị nội dung...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 font-sans">
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        
        {/* Header Navigation */}
        <div className="flex items-center justify-between mb-8">
          <button 
            onClick={() => navigate(-1)} 
            className="group flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium"
          >
            <div className="p-2 bg-white rounded-lg border border-slate-200 group-hover:border-slate-300 shadow-sm">
              <ArrowLeft size={18} />
            </div>
            Quay lại Dashboard
          </button>
          
          <div className="text-right hidden sm:block">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Trạng thái</span>
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <div className={`w-2 h-2 rounded-full ${id ? 'bg-blue-500' : 'bg-green-500'}`}></div>
              {id ? "Đang chỉnh sửa bài viết" : "Tạo bài viết mới"}
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600">
            <AlertCircle size={20} />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
          {/* Form Banner */}
          <div className="p-8 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">
              {id ? "Cập nhật tài liệu" : "Soạn thảo hướng dẫn mới"}
            </h1>
            <p className="text-slate-500 text-sm mt-1">Điền đầy đủ thông tin để cập nhật kho dữ liệu nghiệp vụ.</p>
          </div>

          <div className="p-8 space-y-8">
            {/* Row 1: Code & Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wide">
                  <Info size={14} className="text-brand-primary" /> Mã nghiệp vụ
                </label>
                <input 
                  required
                  placeholder="VD: HD-7000-01"
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all font-mono text-sm"
                  value={formData.code}
                  onChange={e => setFormData({...formData, code: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-700 uppercase tracking-wide">Thuộc danh mục</label>
                <select 
                  required
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all text-sm appearance-none cursor-pointer"
                  value={formData.categoryId}
                  onChange={e => setFormData({...formData, categoryId: e.target.value})}
                >
                  <option value="">-- Chọn một danh mục --</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.Name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: Title */}
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-700 uppercase tracking-wide">Tiêu đề bài hướng dẫn</label>
              <input 
                required
                placeholder="Nhập tiêu đề ngắn gọn, súc tích..."
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all font-bold text-slate-800"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
              />
            </div>

            {/* Row 3: Severity */}
            <div className="space-y-3">
              <label className="text-sm font-black text-slate-700 uppercase tracking-wide">Mức độ ưu tiên bài viết</label>
              <div className="flex flex-wrap gap-3">
                {['Low', 'Medium', 'High'].map(level => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setFormData({...formData, severity: level})}
                    className={`px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all border-2 ${
                      formData.severity === level 
                      ? level === 'High' ? 'bg-red-500 border-red-500 text-white shadow-lg shadow-red-200' :
                        level === 'Medium' ? 'bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-200' :
                        'bg-brand-primary border-brand-primary text-white shadow-lg shadow-green-200'
                      : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Row 4: Content */}
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-700 uppercase tracking-wide">Nội dung chi tiết (Markdown support)</label>
              <textarea 
                required
                rows="10"
                className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-[2rem] focus:bg-white focus:ring-4 focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all leading-relaxed text-slate-700"
                placeholder="Nhập hướng dẫn chi tiết các bước thực hiện..."
                value={formData.content}
                onChange={e => setFormData({...formData, content: e.target.value})}
              />
              <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-2 px-2">
                <Info size={12} /> Bạn có thể sử dụng các ký tự xuống dòng để phân tách các bước.
              </p>
            </div>
          </div>

          {/* Action Footer */}
          <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-400 italic">Lưu ý: Nội dung sẽ hiển thị ngay lập tức sau khi lưu.</p>
            <button 
              disabled={saving}
              type="submit"
              className="w-full sm:w-auto flex items-center justify-center gap-3 bg-slate-900 text-white px-10 py-4 rounded-2xl font-black hover:bg-slate-800 shadow-xl shadow-slate-200 disabled:opacity-50 transition-all active:scale-95"
            >
              {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
              {id ? "LƯU THAY ĐỔI" : "XUẤT BẢN BÀI VIẾT"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostEditor;