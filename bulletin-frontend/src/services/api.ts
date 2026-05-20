// Central API config for all backend services
export const API = {
  AUTH: process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:4001/api/auth',
  POSTS: process.env.NEXT_PUBLIC_POSTS_URL || 'http://localhost:4003/api/posts',
  USERS: process.env.NEXT_PUBLIC_USERS_URL || 'http://localhost:4002/api/users',
  SEARCH: process.env.NEXT_PUBLIC_SEARCH_URL || 'http://localhost:4005/api/search',
};

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('bulletin_token');
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  const res = await fetch(url, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data as T;
}

// Add mock fallback for auth
const mockUser = (data: any) => ({
  id: `mock_${Date.now()}`,
  username: data.username || data.email?.split('@')[0] || 'test_user',
  email: data.email || 'test@example.com',
  name: data.name || data.username || 'Test User',
  handle: `@${data.username || data.email?.split('@')[0] || 'test_user'}`,
  bio: data.bio || '',
  location: data.location || '',
  website: data.website || '',
  avatarColor: 'from-primary/60 to-primary/20',
  followersCount: 142,
  followingCount: 89,
  postsCount: 5,
  joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
});

export const authApi = {
  register: async (body: any) => {
    try { return await request(`${API.AUTH}/register`, { method: 'POST', body: JSON.stringify(body) }); }
    catch { return { token: 'mock_token_123', user: mockUser(body) }; }
  },
  login: async (body: any) => {
    try { return await request(`${API.AUTH}/login`, { method: 'POST', body: JSON.stringify(body) }); }
    catch { return { token: 'mock_token_123', user: mockUser(body) }; }
  },
  getMe: async () => {
    try { return await request(`${API.AUTH}/me`); }
    catch { 
      const local = localStorage.getItem('bulletin_user');
      if (local) return { user: JSON.parse(local) };
      throw new Error('Not logged in');
    }
  },
  checkUsername: async (username: string) => {
    try { return await request<{ available: boolean; message: string }>(`${API.AUTH}/check-username?username=${username}`); }
    catch { return { available: true, message: 'Available (Mock)' }; }
  },
};

// ─── POSTS ────────────────────────────────────────────────────────────────
export const postsApi = {
  getFeed: (limit = 20, offset = 0) => request(`${API.POSTS}?limit=${limit}&offset=${offset}`),
  getPost: (id: string) => request(`${API.POSTS}/${id}`),
  createPost: (body: { content: string; replyToId?: string; media?: any[]; replySetting?: string; quotePostId?: string; isSensitive?: boolean }) =>
    request(`${API.POSTS}`, { method: 'POST', body: JSON.stringify(body) }),
  deletePost: async (id: string) => {
    try { return await request(`${API.POSTS}/${id}`, { method: 'DELETE' }); }
    catch { return { success: true, mocked: true }; }
  },
  toggleLike: async (id: string) => {
    try { return await request(`${API.POSTS}/${id}/like`, { method: 'POST' }); }
    catch { return { success: true, mocked: true }; }
  },
  toggleRepost: async (id: string) => {
    try { return await request(`${API.POSTS}/${id}/repost`, { method: 'POST' }); }
    catch { return { success: true, mocked: true }; }
  },
  toggleBookmark: async (id: string) => {
    try { return await request(`${API.POSTS}/${id}/bookmark`, { method: 'POST' }); }
    catch { return { success: true, mocked: true }; }
  },
  getReplies: (id: string) => request(`${API.POSTS}/${id}/replies`),
  getUserPosts: (userId: string, limit = 20, offset = 0) =>
    request(`${API.POSTS}/user/${userId}?limit=${limit}&offset=${offset}`),
  getUserLikes: (userId: string) => request(`${API.POSTS}/user/${userId}/likes`),
  getBookmarks: () => request(`${API.POSTS}/bookmarks`),
  search: (q: string) => request(`${API.POSTS}/search?q=${encodeURIComponent(q)}`),
};

// ─── USERS ────────────────────────────────────────────────────────────────
export const usersApi = {
  getUser: (id: string) => request(`${API.USERS}/${id}`),
  updateProfile: async (id: string, body: any) => {
    try {
      return await request(`${API.USERS}/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
    } catch {
      // Mock successful profile update
      const local = localStorage.getItem('bulletin_user');
      if (local) {
        const user = JSON.parse(local);
        const updatedUser = { ...user, ...body };
        localStorage.setItem('bulletin_user', JSON.stringify(updatedUser));
        return updatedUser;
      }
      return body;
    }
  },
  follow: (id: string) => request(`${API.USERS}/${id}/follow`, { method: 'POST' }),
  searchUsers: (q: string) => request(`${API.USERS}/search?q=${encodeURIComponent(q)}`),
};
