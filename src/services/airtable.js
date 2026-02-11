import axios from "axios";

const BASE_ID = import.meta.env.VITE_AIRTABLE_BASE_ID;
const TOKEN = import.meta.env.VITE_AIRTABLE_TOKEN;

const airtableApi = axios.create({
  baseURL: `https://api.airtable.com/v0/${BASE_ID}`,
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    "Content-Type": "application/json",
  },
});

/**
 * 1. Lấy danh sách Categories
 */
export const getCategories = async () => {
  try {
    const response = await airtableApi.get('/Categories', {
      params: { sort: [{ field: 'Name', direction: 'asc' }] }
    });
    return response.data.records
      .filter((record) => record.fields.Name)
      .map((record) => ({
        id: record.id,
        ...record.fields,
      }));
  } catch (error) {
    console.error("Lỗi khi lấy danh mục:", error);
    return [];
  }
};

/**
 * 2. Lấy bài viết theo Category Slug (Sửa lỗi 422 Filter)
 */
export const getPostsByCategory = async (categorySlug) => {
  try {
    // Sử dụng SEARCH để kiểm tra slug trong chuỗi ghép từ mảng CategoryName
    const formula = `SEARCH("${categorySlug.toLowerCase()}", LOWER(ARRAYJOIN({CategoryName})))`;

    const response = await airtableApi.get("/KnowledgeBase", {
      params: { filterByFormula: formula },
    });

    return response.data.records.map((rec) => ({
      id: rec.id,
      ...rec.fields,
    }));
  } catch (error) {
    console.error("Lỗi lọc dữ liệu Category:", error);
    return [];
  }
};

/**
 * Lấy thông tin chi tiết của một Danh mục dựa trên Slug
 */
export const getCategoryBySlug = async (slug) => {
  try {
    const formula = `{Slug} = '${slug}'`;
    const response = await airtableApi.get('/Categories', {
      params: { filterByFormula: formula }
    });
    
    if (response.data.records.length > 0) {
      const rec = response.data.records[0];
      return { id: rec.id, ...rec.fields };
    }
    return null;
  } catch (error) {
    console.error("Lỗi lấy thông tin danh mục:", error);
    return null;
  }
};

/**
 * 3. Lấy toàn bộ bài viết (Dùng cho Client-side Smart Search)
 */
export const getAllPosts = async () => {
  try {
    const response = await airtableApi.get("/KnowledgeBase");
    return response.data.records.map((rec) => ({
      id: rec.id,
      ...rec.fields,
    }));
  } catch (error) {
    console.error("Lỗi lấy danh sách bài viết:", error);
    return [];
  }
};

/**
 * 4. Lấy chi tiết bài viết
 */
export const getPostDetail = async (recordId) => {
  try {
    const response = await airtableApi.get(`/KnowledgeBase/${recordId}`);
    return {
      id: response.data.id,
      ...response.data.fields,
    };
  } catch (error) {
    console.error("Lỗi lấy chi tiết bài viết:", error);
    return null;
  }
};

/**
 * 5. Tăng lượt xem (Patch Update)
 */
export const incrementViewCount = async (postId, currentViews) => {
  try {
    await airtableApi.patch(`/KnowledgeBase/${postId}`, {
      fields: {
        ViewCount: (currentViews || 0) + 1,
      },
    });
  } catch (error) {
    console.error("Không thể cập nhật lượt xem:", error);
  }
};

/**
 * 6. Gửi Feedback (Sửa lỗi 422 Payload)
 * Airtable yêu cầu POST nhiều bản ghi phải nằm trong object 'records'
 */
export const sendFeedback = async (feedbackData) => {
  try {
    const payload = {
      records: [
        {
          fields: {
            Subject: feedbackData.subject,
            UserEmail: feedbackData.email,
            Message: feedbackData.message,
            ProcessStatus: "New",
            // Kiểm tra: Nếu có postId thì gửi mảng chứa ID, nếu không thì gửi mảng rỗng
            // Điều này giúp tránh gửi [undefined] gây lỗi 422
            KnowledgeBase: feedbackData.postId ? [feedbackData.postId] : [],
          },
        },
      ],
    };

    const response = await airtableApi.post("/Feedbacks", payload);
    return response.data;
  } catch (error) {
    console.error("Lỗi gửi feedback:", error.response?.data || error.message);
    throw error;
  }
};

// --- LOGIC HỖ TRỢ TÌM KIẾM ---

export const removeTones = (str) => {
  if (!str) return "";
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .toLowerCase()
    .trim();
};

export const smartSearch = (input, allPosts, aliasMap = {}) => {
  const rawInput = input.toLowerCase().trim();
  if (!rawInput) return [];
  
  const noToneInput = removeTones(rawInput);
  const expandedKeyword = aliasMap[rawInput] || aliasMap[noToneInput] || noToneInput;

  const filtered = allPosts.filter((post) => {
    const searchTarget = removeTones(
      `${post.Title} ${post.Code} ${post.Keywords || ""}`
    );
    return (
      searchTarget.includes(noToneInput) ||
      searchTarget.includes(expandedKeyword)
    );
  });

  return filtered.sort((a, b) => {
    if (a.Code?.toLowerCase() === rawInput) return -1;
    if (b.Code?.toLowerCase() === rawInput) return 1;
    return (b.ViewCount || 0) - (a.ViewCount || 0);
  });
};