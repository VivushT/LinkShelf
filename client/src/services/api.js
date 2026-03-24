const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5005/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = null;
    // Initialize token from localStorage
    this.initializeToken();
  }

  // Initialize token from localStorage
  initializeToken() {
    const token = localStorage.getItem('token');
    if (token) {
      this.token = token;
    }
  }

  // Set authentication token
  setAuthToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  // Clear token
  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  // Force refresh token from localStorage
  refreshTokenFromStorage() {
    const token = localStorage.getItem('token');
    if (token) {
      this.token = token;
    } else {
      this.token = null;
    }
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Always refresh token from localStorage before making requests
    this.refreshTokenFromStorage();

    // Add authorization header if token exists
    if (this.token) {
      config.headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, config);
      
      // Handle 401 Unauthorized (token expired/invalid)
      if (response.status === 401) {
        this.clearToken();
        throw new Error('Session expired. Please login again.');
      }

      // Handle 403 Forbidden
      if (response.status === 403) {
        throw new Error('Access denied. You do not have permission to perform this action.');
      }

      const data = await response.json();

      if (!response.ok) {
        const error = new Error(data.error || data.message || 'Something went wrong');
        // Attach response data to error object for detailed handling
        error.response = { data };
        throw error;
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      
      // If it's a network error or CORS error
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Network error. Please check your connection.');
      }
      
      throw error;
    }
  }

  // Authentication methods
  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getProfile() {
    return this.request('/auth/profile');
  }

  async updateProfile(profileData) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async changePassword(passwordData) {
    return this.request('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify(passwordData),
    });
  }

  async logout() {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  // Bookmark CRUD operations
  async getBookmarks(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/bookmarks?${queryString}`);
  }

  async getBookmark(id) {
    return this.request(`/bookmarks/${id}`);
  }

  async createBookmark(bookmarkData) {
    try {
      const result = await this.request('/bookmarks', {
        method: 'POST',
        body: JSON.stringify(bookmarkData),
      });
      return result;
    } catch (error) {
      throw error;
    }
  }

  async updateBookmark(id, bookmarkData) {
    return this.request(`/bookmarks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(bookmarkData),
    });
  }

  async deleteBookmark(id) {
    return this.request(`/bookmarks/${id}`, {
      method: 'DELETE',
    });
  }

  async searchBookmarks(query, category = '', tags = []) {
    const params = new URLSearchParams();
    if (query) params.append('q', query);
    if (category && category !== 'all') params.append('category', category);
    if (tags.length > 0) {
      tags.forEach(tag => params.append('tags', tag));
    }
    
    return this.request(`/bookmarks/search?${params.toString()}`);
  }

  async getCategories() {
    return this.request('/bookmarks/categories');
  }

  async getTags() {
    return this.request('/bookmarks/tags');
  }

  async getPublicBookmarks(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/bookmarks/public/discover?${queryString}`);
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

const apiService = new ApiService();
export default apiService;
