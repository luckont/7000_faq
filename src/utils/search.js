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