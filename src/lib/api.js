import { supabase } from '../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

async function request(endpoint, options = {}) {
  // Retrieve the current Supabase session token dynamically
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;
  const headers = { ...options.headers };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Auth
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  // Campuses
  getCampuses: () => request('/campuses'),
  onboardCampus: (data) => request('/campuses/onboard', { method: 'POST', body: JSON.stringify(data) }),

  // Listings
  getListings: (params = {}) => {
    const query = new URLSearchParams();
    if (params.category) query.set('category', params.category);
    if (params.min_price) query.set('min_price', params.min_price);
    if (params.max_price) query.set('max_price', params.max_price);
    if (params.status_filter) query.set('status_filter', params.status_filter);
    const qs = query.toString();
    return request(`/listings${qs ? `?${qs}` : ''}`);
  },
  getListing: (id) => request(`/listings/${id}`),
  createListing: (data) => request('/listings', { method: 'POST', body: JSON.stringify(data) }),
  markSold: (id) => request(`/listings/${id}/sold`, { method: 'PATCH' }),
  uploadImages: (files) => {
    const form = new FormData();
    files.forEach(f => form.append('files', f));
    return request('/listings/images/upload', { method: 'POST', body: form });
  },

  // Conversations
  getConversations: () => request('/chats/conversations'),
  getConversation: (id) => request(`/chats/conversations/${id}`),
  createConversation: (listingId) => request('/chats/conversations', { method: 'POST', body: JSON.stringify({ listing_id: listingId }) }),
  sendMessage: (convId, content) => request(`/chats/conversations/${convId}/messages`, { method: 'POST', body: JSON.stringify({ content }) }),

  // Users
  getProfile: (id) => request(`/users/${id}/profile`),
};
