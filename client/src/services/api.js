import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function fetchNews({ page = 1, limit = 10, category, source, search } = {}) {
  const params = { page, limit };
  if (category && category !== 'All') params.category = category;
  if (source && source !== 'all') params.source = source;
  if (search && search.trim()) params.search = search.trim();

  const { data } = await apiClient.get('/news', { params });
  return data;
}

export async function fetchArticleById(id) {
  const { data } = await apiClient.get(`/news/${id}`);
  return data;
}

export async function fetchCategories() {
  const { data } = await apiClient.get('/news/categories');
  return data;
}

export async function fetchSources() {
  const { data } = await apiClient.get('/news/sources');
  return data;
}

export async function fetchStats() {
  const { data } = await apiClient.get('/news/stats');
  return data;
}

export async function triggerNewsRefresh() {
  const { data } = await apiClient.post('/news/refresh', {}, { timeout: 60000 });
  return data;
}

export async function fetchHealth() {
  const { data } = await apiClient.get('/health');
  return data;
}
