import React, { useEffect, useState, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ChevronLeft, Search, Frown, Loader2 } from "lucide-react";
import { posts } from "../services/api";
import { smartSearch } from "../utils/search";
import { SEARCH_ALIASES } from "../constants/searchAlias";

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const navigate = useNavigate();
  
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inputValue, setInputValue] = useState(query);

  useEffect(() => {
    const fetchDataAndSearch = async () => {
      setLoading(true);
      try {
        const allPosts = await posts.getAll();
        // Tái sử dụng logic smartSearch đồng bộ với trang chủ
        const filtered = smartSearch(query, allPosts, SEARCH_ALIASES);
        setResults(filtered);
      } catch (error) {
        console.error("Search failed:", error);
      } finally {
        setLoading(false);
      }
    };

    if (query) fetchDataAndSearch();
  }, [query]);

  const handleNewSearch = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      setSearchParams({ q: inputValue.trim() });
    }
  };

  return (
    <div className="min-h-screen bg-brand-surface">
      {/* Header với Ô tìm kiếm tích hợp */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-brand-border px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button 
            onClick={() => navigate("/")}
            className="p-2 -ml-2 hover:bg-brand-surface rounded-full transition-all"
          >
            <ChevronLeft className="w-6 h-6 text-text-main" />
          </button>
          
          <form onSubmit={handleNewSearch} className="flex-1 relative">
            <input 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Tìm kiếm nội dung khác..."
              className="w-full bg-brand-surface border border-brand-border rounded-xl py-2 pl-10 pr-4 outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/10 transition-all text-sm"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-sub" />
          </form>
        </div>
      </header>

      <main className="p-4 max-w-3xl mx-auto mt-2">
        <div className="mb-6 px-2">
          <h2 className="text-text-sub text-sm">
            Kết quả cho: <span className="text-text-main font-bold">"{query}"</span>
            <span className="ml-2 bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-full text-[10px] font-bold">
              {results.length} bài viết
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-32 bg-white rounded-2xl animate-pulse border border-brand-border" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {results.length > 0 ? (
              results.map((item) => (
                <article
                  key={item.id}
                  onClick={() => navigate(`/detail/${item.id}`)}
                  className="p-5 bg-white border border-brand-border rounded-2xl hover:border-brand-primary/40 hover:shadow-sm cursor-pointer transition-all active:scale-[0.99] group"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-black text-brand-primary italic bg-brand-primary/5 px-2 py-0.5 rounded">
                      CODE: {item.Code}
                    </span>
                    {item.Severity === 'High' && (
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    )}
                  </div>
                  
                  <h3 className="font-bold text-text-main group-hover:text-brand-primary transition-colors leading-tight">
                    {item.Title}
                  </h3>
                  
                  <p className="text-xs text-text-sub mt-2 line-clamp-2 leading-relaxed">
                    {item.Content}
                  </p>
                </article>
              ))
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-brand-border">
                <Frown className="w-12 h-12 text-brand-border mx-auto mb-4" />
                <p className="text-text-sub font-medium">Không tìm thấy kết quả phù hợp.</p>
                <button 
                  onClick={() => setInputValue("")}
                  className="mt-4 text-brand-primary text-sm font-bold hover:underline"
                >
                  Xóa bộ lọc và thử lại
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default SearchPage;