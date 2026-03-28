import { useState, useMemo, useCallback } from 'react';
import { smartSearch } from '../utils/search';
import { SEARCH_ALIASES } from '../constants/searchAlias';

export const useSearch = (allPosts, searchTerm) => {
  const [searchInput, setSearchInput] = useState(searchTerm || '');

  const suggestions = useMemo(() => {
    if (searchInput.trim().length < 2) return [];
    return smartSearch(searchInput, allPosts, SEARCH_ALIASES).slice(0, 5);
  }, [searchInput, allPosts]);

  const filteredResults = useMemo(() => {
    if (!searchInput.trim()) return allPosts;
    return smartSearch(searchInput, allPosts, SEARCH_ALIASES);
  }, [searchInput, allPosts]);

  const handleSearchChange = useCallback((value) => {
    setSearchInput(value);
  }, []);

  const handleNewSearch = useCallback((term) => {
    setSearchInput(term);
  }, []);

  return {
    searchInput,
    suggestions,
    filteredResults,
    handleSearchChange,
    handleNewSearch
  };
};