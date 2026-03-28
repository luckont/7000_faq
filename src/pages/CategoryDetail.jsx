import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, AlertCircle, Clock, ChevronRight, HelpCircle, Loader2 } from "lucide-react";
import { useApiData } from "../hooks/useApiData";
import { categories, posts } from "../services/api";

const CategoryDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [categoryInfo, setCategoryInfo] = useState(null);

  // Sử dụng custom hooks
  const { data: postsData, loading: postsLoading } = useApiData(
    () => posts.getByCategory(slug),
    [slug]
  );

  const { data: categoryData, loading: categoryLoading } = useApiData(
    () => categories.getBySlug(slug),
    [slug]
  );

  // Cập nhật categoryInfo khi có dữ liệu
  useEffect(() => {
    if (categoryData) {
      setCategoryInfo(categoryData);
    }
  }, [categoryData]);

  // 2. Xác định Tiêu đề hiển thị (Lấy từ bảng Categories là ưu tiên số 1)
  const displayTitle = useMemo(() => {
    if (categoryInfo?.Name) return categoryInfo.Name;
    
    // Fallback: nếu không tìm thấy trong bảng Categories, mới dùng slug
    return slug?.replace(/-/g, ' ').toUpperCase();
  }, [categoryInfo, slug]);

  // 3. Style Mapping cho Severity
  const getSeverityStyle = (severity) => {
    const styles = {
      High: "bg-red-50 text-red-600 border-red-100",
      Medium: "bg-orange-50 text-orange-600 border-orange-100",
      Low: "bg-green-50 text-green-600 border-green-100"
    };
    return styles[severity] || styles.Low;
  };

  return (
    <div className="min-h-screen bg-brand-surface pb-10">
      {/* Header Sticky */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-brand-border px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => navigate("/")}
          className="p-1 -ml-1 hover:bg-brand-surface rounded-full transition-all active:scale-90"
          aria-label="Back to home"
        >
          <ChevronLeft className="w-7 h-7 text-text-main" />
        </button>
        <h1 className="text-lg font-bold text-text-main uppercase tracking-tight leading-none truncate">
          {displayTitle}
        </h1>
      </header>

      <main className="max-w-3xl mx-auto px-4 mt-6">
        {postsData?.length > 0 ? (
          <div className="space-y-3">
            {postsData.map((post) => (
              <article
                key={post.id}
                onClick={() => navigate(`/detail/${post.id}`)}
                className="bg-white p-5 rounded-2xl border border-brand-border shadow-sm active:scale-[0.98] transition-all cursor-pointer group flex items-center justify-between hover:border-brand-primary/30"
              >
                <div className="flex-1 pr-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-black text-brand-primary bg-brand-primary/5 px-2 py-0.5 rounded italic uppercase tracking-tighter">
                      {post.Code || 'DOC'}
                    </span>
                    <span className={`text-[9px] px-2 py-0.5 rounded font-bold border ${getSeverityStyle(post.Severity)}`}>
                      {post.Severity || 'Normal'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-text-main group-hover:text-brand-primary transition-colors line-clamp-2 leading-snug">
                    {post.Title}
                  </h3>

                  <div className="flex items-center gap-4 mt-3 text-text-sub text-[11px]">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Clock className="w-3.5 h-3.5" /> 2 phút đọc
                    </span>
                    <span className="flex items-center gap-1.5 font-medium">
                      <AlertCircle className="w-3.5 h-3.5" /> Hướng dẫn
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-brand-border group-hover:text-brand-primary transition-all shrink-0 group-hover:translate-x-1" />
              </article>
            ))}
          </div>
        ) : (
          /* Empty State - Không bị lỗi vì đã có displayTitle từ categoryInfo */
          <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-brand-border">
            <div className="bg-brand-surface w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <HelpCircle className="w-8 h-8 text-brand-border" />
            </div>
            <h3 className="text-text-main font-bold mb-1">{displayTitle}</h3>
            <p className="text-text-sub text-sm font-medium px-10">
              Hiện tại chưa có bài viết hướng dẫn nào trong mục này.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default CategoryDetail;