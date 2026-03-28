import axios from "axios";

// 1. Cấu hình Instance Axios dùng chung
import { API_CONFIG } from '../constants/config';

const BASE_ID = import.meta.env.VITE_AIRTABLE_BASE_ID;
const TOKEN = import.meta.env.VITE_AIRTABLE_TOKEN;

const api = axios.create({
  baseURL: `https://api.airtable.com/v0/${BASE_ID}`,
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    "Content-Type": "application/json",
  },
  timeout: API_CONFIG.TIMEOUT
});

// 2. Axios Interceptors - Xử lý lỗi chung
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error("Unauthorized: Token hết hạn hoặc không hợp lệ");
      // Có thể dispatch logout action ở đây nếu dùng Redux/Context
    } else if (error.response?.status === 403) {
      console.error("Forbidden: Không có quyền truy cập");
    } else if (error.response?.status >= 500) {
      console.error("Server error:", error.response.data);
    } else if (error.code === "NETWORK_ERROR") {
      console.error("Network error: Kiểm tra kết nối internet");
    }
    return Promise.reject(error);
  }
);

// 3. Helper: Chuẩn hóa dữ liệu trả về từ Airtable
const mapRecord = (rec) => ({ id: rec.id, ...rec.fields });

// 4. Retry mechanism helper
const withRetry = async (fn, retries = 3, delay = 1000) => {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0 && error.code !== "NETWORK_ERROR") {
      await new Promise(res => setTimeout(res, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

// 5. Categories Module
export const categories = {
  async getAll() {
    return withRetry(async () => {
      const response = await api.get("/Categories", {
        params: { sort: [{ field: "Name", direction: "asc" }] }
      });
      return response.data.records
        .filter((record) => record.fields.Name)
        .map((record) => ({
          id: record.id,
          ...record.fields,
        }));
    });
  },

  async getBySlug(slug) {
    return withRetry(async () => {
      const formula = `{Slug} = '${slug}'`;
      const response = await api.get("/Categories", {
        params: { filterByFormula: formula }
      });
      
      if (response.data.records.length > 0) {
        const rec = response.data.records[0];
        return { id: rec.id, ...rec.fields };
      }
      return null;
    });
  }
};

// 6. Posts Module
export const posts = {
  async getAll() {
    return withRetry(async () => {
      const response = await api.get("/KnowledgeBase");
      return response.data.records.map((rec) => ({
        id: rec.id,
        ...rec.fields,
      }));
    });
  },

  async getByCategory(categorySlug) {
    return withRetry(async () => {
      const formula = `SEARCH("${categorySlug.toLowerCase()}", LOWER(ARRAYJOIN({CategoryName})))`;
      const response = await api.get("/KnowledgeBase", {
        params: { filterByFormula: formula },
      });
      return response.data.records.map((rec) => ({
        id: rec.id,
        ...rec.fields,
      }));
    });
  },

  async getById(id) {
    return withRetry(async () => {
      const response = await api.get(`/KnowledgeBase/${id}`);
      return {
        id: response.data.id,
        ...response.data.fields,
      };
    });
  },

  async create(postData) {
    return withRetry(async () => {
      const payload = {
        records: [{
          fields: {
            Title: postData.title,
            Content: postData.content,
            Code: postData.code,
            Category: postData.categoryId ? [postData.categoryId] : [],
            Severity: postData.severity || "Low",
            Status: "Draft",
          }
        }]
      };
      const response = await api.post("/KnowledgeBase", payload);
      return mapRecord(response.data.records[0]);
    });
  },

  async update(id, postData) {
    return withRetry(async () => {
      const payload = {
        records: [{
          id: id,
          fields: {
            Title: postData.title,
            Content: postData.content,
            Code: postData.code,
            Category: postData.categoryId ? [postData.categoryId] : [],
            Severity: postData.severity,
          }
        }]
      };
      const response = await api.patch("/KnowledgeBase", payload);
      return mapRecord(response.data.records[0]);
    });
  },

  async delete(id) {
    return withRetry(async () => {
      await api.delete(`/KnowledgeBase/${id}`);
      return true;
    });
  },

  async incrementViewCount(postId, currentViews) {
    return withRetry(async () => {
      await api.patch(`/KnowledgeBase/${postId}`, {
        fields: {
          ViewCount: (currentViews || 0) + 1,
        },
      });
    }, 1); // Chỉ retry 1 lần cho increment view
  }
};

// 7. Feedbacks Module
export const feedbacks = {
  async getAll() {
    return withRetry(async () => {
      const response = await api.get("/Feedbacks", {
        params: { 
          sort: [{ field: "CreatedAt", direction: "desc" }] 
        }
      });
      return response.data.records.map(mapRecord);
    });
  },

  async create(feedbackData) {
    return withRetry(async () => {
      const payload = {
        records: [
          {
            fields: {
              Subject: feedbackData.subject,
              UserEmail: feedbackData.email,
              Message: feedbackData.message,
              ProcessStatus: "New",
              KnowledgeBase: feedbackData.postId ? [feedbackData.postId] : [],
            },
          },
        ],
      };
      const response = await api.post("/Feedbacks", payload);
      return response.data;
    });
  },

  async updateStatus(id, status = "Resolved") {
    return withRetry(async () => {
      const payload = {
        records: [{ id, fields: { ProcessStatus: status } }]
      };
      const response = await api.patch("/Feedbacks", payload);
      return response.data;
    });
  }
};

// 8. Export default instance for direct use if needed
export default api;