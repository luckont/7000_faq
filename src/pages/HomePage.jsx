import React, { useEffect, useState, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search, HelpCircle, Loader2, ChevronRight } from "lucide-react";
import * as LucideIcons from "lucide-react";

import { getCategories, getAllPosts, smartSearch } from "../services/airtable";
import { SEARCH_ALIASES } from "../constants/searchAlias";

const HomePage = () => {
  const [data, setData] = useState({ categories: [], allPosts: [] });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const navigate = useNavigate();
  const searchRef = useRef(null);

  // 1. Load Data tập trung
  useEffect(() => {
    const initData = async () => {
      try {
        const [cats, posts] = await Promise.all([getCategories(), getAllPosts()]);
        setData({ 
          categories: cats.filter(c => c.Name), 
          allPosts: posts 
        });
      } catch (err) {
        console.error("Data loading failed:", err);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, []);

  // 2. Tối ưu tìm kiếm với useMemo (Chỉ tính toán lại khi searchTerm/allPosts đổi)
  const suggestions = useMemo(() => {
    if (searchTerm.trim().length < 2) return [];
    return smartSearch(searchTerm, data.allPosts, SEARCH_ALIASES).slice(0, 5);
  }, [searchTerm, data.allPosts]);

  // 3. Xử lý sự kiện Click Outside & Keyboard
  useEffect(() => {
    const closeDropdown = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", closeDropdown);
    return () => document.removeEventListener("mousedown", closeDropdown);
  }, []);

  const onSearch = (term) => {
    if (!term.trim()) return;
    setShowSuggestions(false);
    navigate(`/search?q=${encodeURIComponent(term.trim())}`);
  };

  return (
    <div className="w-full flex flex-col items-center px-4 pt-12 md:pt-20 pb-20">
      <div className="w-full max-w-6xl flex flex-col items-center">
        
        {/* Header & Search */}
        <div ref={searchRef} className="w-full max-w-2xl text-center mb-10 relative z-50">
          <h1 className="text-2xl md:text-4xl font-bold text-text-main mb-6">
            Xin chào! <span className="text-brand-primary">Bạn cần gì?</span>
          </h1>

          <div className="relative w-full group">
            <input
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowSuggestions(true);
              }}
              onKeyDown={(e) => e.key === "Enter" && onSearch(searchTerm)}
              type="text"
              placeholder="Tìm lỗi, hướng dẫn, quy trình..."
              className="w-full bg-white border-2 border-brand-border rounded-2xl py-5 pl-12 pr-12 shadow-sm focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 outline-none transition-all text-base"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-sub group-focus-within:text-brand-primary w-6 h-6" />

            {/* Dropdown Gợi ý */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-brand-border rounded-2xl shadow-xl overflow-hidden text-left">
                <div className="p-2 border-b border-gray-50 text-[10px] font-bold text-gray-400 uppercase ml-2">Gợi ý kết quả</div>
                {suggestions.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => navigate(`/detail/${item.id}`)}
                    className="px-4 py-3 hover:bg-brand-surface cursor-pointer flex items-center justify-between group transition-colors border-b border-gray-50 last:border-0"
                  >
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black text-brand-primary italic uppercase">{item.Code}</span>
                      <span className="text-sm font-bold text-text-main group-hover:text-brand-primary leading-tight">{item.Title}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-brand-primary transition-transform group-hover:translate-x-1" />
                  </div>
                ))}
                <div onClick={() => onSearch(searchTerm)} className="p-3 bg-gray-50 text-center text-xs font-bold text-brand-primary hover:underline cursor-pointer">
                  Xem thêm kết quả cho "{searchTerm}"
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Grid Danh mục */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 w-full">
          {loading ? (
            Array(8).fill(0).map((_, i) => (
              <div key={i} className="bg-white aspect-square md:aspect-video rounded-3xl animate-pulse border border-brand-border" />
            ))
          ) : (
            data.categories.map((cat) => {
              const Icon = LucideIcons[cat.IconName] || HelpCircle;
              return (
                <div
                  key={cat.id}
                  onClick={() => navigate(cat.Slug === 'feedback' ? '/feedback' : `/category/${cat.Slug}`)}
                  className="bg-white aspect-square md:aspect-video rounded-[1.5rem] md:rounded-3xl border border-brand-border shadow-sm flex flex-col items-center justify-center p-4 active:scale-95 transition-all cursor-pointer hover:border-brand-primary/40 group"
                >
                  <div className="w-10 h-10 md:w-16 md:h-16 rounded-xl flex items-center justify-center mb-3 bg-brand-surface text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-all">
                    <Icon className="w-6 h-6 md:w-8 md:h-8" />
                  </div>
                  <h3 className="text-sm md:text-xl font-bold text-text-main text-center">{cat.Name}</h3>
                  <p className="hidden md:block text-[11px] text-text-sub mt-2 uppercase tracking-widest text-center px-2">{cat.Description}</p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;