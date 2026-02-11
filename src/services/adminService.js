import axios from "axios";

// 1. Cấu hình Instance Axios dùng chung
const BASE_ID = import.meta.env.VITE_AIRTABLE_BASE_ID;
const TOKEN = import.meta.env.VITE_AIRTABLE_TOKEN;

const airtableApi = axios.create({
  baseURL: `https://api.airtable.com/v0/${BASE_ID}`,
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    "Content-Type": "application/json",
  },
});

// 2. Helper: Chuẩn hóa dữ liệu trả về từ Airtable
const mapRecord = (rec) => ({ id: rec.id, ...rec.fields });

// 3. Các hàm bổ trợ cho User & Dashboard chung
export const getCategories = async () => {
  try {
    const response = await airtableApi.get("/Categories");
    return response.data.records.map(mapRecord);
  } catch (error) {
    console.error("Lỗi lấy Categories:", error);
    return [];
  }
};

export const getPostDetail = async (id) => {
  try {
    const response = await airtableApi.get(`/KnowledgeBase/${id}`);
    return mapRecord(response.data);
  } catch (error) {
    console.error("Lỗi lấy chi tiết bài viết:", error);
    throw error;
  }
};

// 4. Cụm hàm dành cho Admin (Quản lý bài viết)
export const getAllPosts = async () => {
  try {
    const response = await airtableApi.get("/KnowledgeBase", {
      params: { sort: [{ field: "CreatedAt", direction: "desc" }] }
    });
    return response.data.records.map(mapRecord);
  } catch (error) {
    console.error("Lỗi lấy danh sách bài viết:", error);
    return [];
  }
};

export const createPost = async (postData) => {
  // Loại bỏ hoàn toàn CreatedAt khỏi payload gửi lên vì Airtable tự tạo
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
  return await airtableApi.post("/KnowledgeBase", payload);
};

export const updatePost = async (id, postData) => {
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
  const response = await airtableApi.patch("/KnowledgeBase", payload);
  return mapRecord(response.data.records[0]);
};

export const deletePost = async (id) => {
  await airtableApi.delete(`/KnowledgeBase/${id}`);
  return true;
};

// 5. Quản lý Phản hồi (Feedback)
export const getAllFeedbacks = async () => {
  try {
    const response = await airtableApi.get("/Feedbacks", {
      params: { 
        sort: [{ field: "CreatedAt", direction: "desc" }] 
      }
    });
    return response.data.records.map(mapRecord);
  } catch (error) {
    console.error("Chi tiết lỗi Airtable:", error.response?.data);
    return [];
  }
};

// export const updateFeedbackStatus = async (id, status) => {
//   // Đảm bảo status truyền vào là "Processed" hoặc "Pending" 
//   // và các chữ cái này phải khớp 100% với Airtable (kể cả hoa/thường)
//   return await airtableApi.patch(`/Feedbacks/${id}`, {
//     fields: {
//       ProcessStatus: status
//     }
//   });
// };

export const updateFeedbackStatus = async (id, status = "Resolved") => {
  const payload = {
    records: [{ id, fields: { ProcessStatus: status } }]
  };
  await airtableApi.patch("/Feedbacks", payload);
};

export default airtableApi;