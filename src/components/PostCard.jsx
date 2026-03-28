import React from 'react';
import { ChevronRight } from 'lucide-react';

const getSeverityStyle = (severity) => {
  const styles = {
    High: "bg-red-50 text-red-600 border-red-100",
    Medium: "bg-orange-50 text-orange-600 border-orange-100",
    Low: "bg-green-50 text-green-600 border-green-100"
  };
  return styles[severity] || styles.Low;
};

const PostCard = ({ 
  post, 
  onClick, 
  showActions = false, 
  onEdit, 
  onDelete 
}) => {
  return (
    <article
      onClick={onClick}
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
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            2 phút đọc
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Hướng dẫn
          </span>
        </div>
      </div>
      {showActions ? (
        <div className="flex gap-2">
          <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          </button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      ) : (
        <ChevronRight className="w-5 h-5 text-brand-border group-hover:text-brand-primary transition-all shrink-0 group-hover:translate-x-1" />
      )}
    </article>
  );
};

export { PostCard };
