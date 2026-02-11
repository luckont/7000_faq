import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Share2,
  AlertTriangle,
  Printer,
  Eye,
  Copy,
  Loader2,
} from "lucide-react";
import { getPostDetail, incrementViewCount } from "../services/airtable";

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Tải dữ liệu & Xử lý lượt xem
  useEffect(() => {
    const initData = async () => {
      try {
        const data = await getPostDetail(id);
        if (data) {
          setPost(data);
          // Tăng lượt xem không cần chờ đợi (non-blocking)
          incrementViewCount(id, data.ViewCount || 0);
        }
      } catch (err) {
        console.error("Failed to fetch post detail:", err);
      } finally {
        setLoading(false);
        window.scrollTo(0, 0);
      }
    };
    initData();
  }, [id]);

  // 2. Logic Chia sẻ (Thông minh hơn)
  const handleShare = useCallback(async () => {
    const shareData = {
      title: post?.Title,
      text: `Hướng dẫn xử lý mã lỗi ${post?.Code}: ${post?.Title}`,
      url: window.location.href,
    };

    if (navigator.share && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log("Share cancelled");
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareData.url);
        // Thay alert bằng thông báo nhẹ nhàng hơn nếu có Toast
        alert("Đã sao chép link bài viết!");
      } catch (err) {
        console.error("ClipBoard Error:", err);
      }
    }
  }, [post]);

  // 3. Copy nhanh mã lỗi
  const copyErrorCode = useCallback(() => {
    if (!post?.Code) return;
    navigator.clipboard.writeText(post.Code);
    // Có thể dùng một state "copied" để hiện feedback thay cho alert
  }, [post?.Code]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-screen text-text-sub gap-3">
      <Loader2 className="w-8 h-8 animate-spin text-brand-primary" />
      <p className="font-medium">Đang tải nội dung hướng dẫn...</p>
    </div>
  );

  if (!post) return (
    <div className="flex flex-col items-center justify-center h-screen gap-4">
      <p className="text-lg font-bold text-text-sub">Không tìm thấy bài viết.</p>
      <button onClick={() => navigate("/")} className="text-brand-primary font-bold">Quay lại trang chủ</button>
    </div>
  );

  return (
    <article className="min-h-screen bg-white pb-20">
      {/* Header điều hướng */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-brand-border px-4 py-3 flex justify-between items-center print:hidden">
        <button
          onClick={() => navigate(-1)}
          className="p-2 -ml-2 hover:bg-brand-surface rounded-full transition-all active:scale-90"
        >
          <ChevronLeft className="w-6 h-6 text-text-main" />
        </button>
        <div className="flex gap-1">
          <button onClick={() => window.print()} className="p-2 hover:bg-brand-surface rounded-full transition-colors">
            <Printer className="w-5 h-5 text-text-sub" />
          </button>
          <button onClick={handleShare} className="p-2 hover:bg-brand-surface rounded-full transition-colors">
            <Share2 className="w-5 h-5 text-text-sub" />
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8">
        {/* Metadata Section */}
        <section className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <button
              onClick={copyErrorCode}
              className="flex items-center gap-1.5 bg-brand-primary text-white text-[10px] font-bold px-2.5 py-1 rounded shadow-sm hover:shadow-md transition-all active:scale-95 uppercase"
            >
              Mã lỗi: {post.Code}
              <Copy className="w-3 h-3" />
            </button>

            <span className={`text-[10px] font-bold px-2 py-1 rounded border uppercase ${
              post.Severity === "High" ? "border-red-200 text-red-600 bg-red-50" : "border-green-200 text-green-600 bg-green-50"
            }`}>
              {post.Severity || "Standard"} Priority
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-text-sub font-semibold">
            <Eye className="w-3.5 h-3.5" />
            <span>{post.ViewCount || 0} lượt xem</span>
          </div>
        </section>

        {/* Content Section */}
        <header className="mb-10">
          <h1 className="text-2xl md:text-4xl font-black text-text-main leading-tight">
            {post.Title}
          </h1>
        </header>

        <section className="prose prose-slate max-w-none">
          <div className="bg-brand-surface p-6 md:p-8 rounded-[2rem] border border-brand-border whitespace-pre-wrap text-text-main text-base md:text-lg leading-relaxed shadow-sm font-medium">
            {post.Content}
          </div>
        </section>

        {/* Operational Note */}
        <section className="mt-10 p-5 bg-blue-50/50 border border-blue-100 rounded-2xl flex gap-4 print:bg-white print:border-gray-200">
          <AlertTriangle className="w-6 h-6 text-blue-600 shrink-0" />
          <div className="text-sm text-blue-900 leading-snug">
            <span className="font-bold">Lưu ý:</span> Nếu xử lý theo hướng dẫn vẫn không thành công, vui lòng báo cáo kèm mã lỗi <code className="bg-blue-100 px-1 rounded font-bold text-blue-600">{post.Code}</code> qua các kênh hỗ trợ.
          </div>
        </section>

        <footer className="mt-12 print:hidden">
          <button
            onClick={() => navigate("/feedback", { state: { postId: id, postTitle: post.Title } })}
            className="w-full py-4 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 font-bold hover:border-brand-primary hover:text-brand-primary hover:bg-brand-surface transition-all active:scale-[0.99]"
          >
            Nội dung này có vấn đề? Góp ý ngay
          </button>
        </footer>
      </main>
    </article>
  );
};

export default PostDetail;