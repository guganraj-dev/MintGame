import { fetchApi } from '../helpers/api';
import { API_URL } from '../config/constants';

export const authService = {
  // Register new user
  register: async (name, email, password) => {
    try {
      const response = await fetchApi({
        method: 'POST',
        url: `${API_URL}/auth/register`,
        data: { name, email, password },
        allowUnAuth: true,
      });
      return response.data;
    } catch (error) {
      console.error('Register service error:', error);
      throw error.response?.data || { message: 'Registration failed' };
    }
  },

  // Login user
  login: async (email, password) => {
    console.log('=== AUTH SERVICE LOGIN ===');
    console.log('API_URL:', API_URL);
    console.log('Full URL:', `${API_URL}/auth/login`);
    console.log('Request data:', { email, password: '***' });
    try {
      const response = await fetchApi({
        method: 'POST',
        url: `${API_URL}/auth/login`,
        data: { email, password },
        allowUnAuth: true,
      });
      console.log('Service response:', response.data);
      return response.data;
    } catch (error) {
      console.error('=== LOGIN SERVICE ERROR ===');
      console.error('Error:', error);
      console.error('Error response:', error.response);
      console.error('Error response data:', error.response?.data);
      throw error.response?.data || { message: 'Login failed' };
    }
  },

  // Get user profile (protected)
  getProfile: async () => {
    try {
      const response = await fetchApi({
        method: 'GET',
        url: `${API_URL}/auth/profile`,
      });
      return response.data;
    } catch (error) {
      console.error('Get profile service error:', error);
      throw error.response?.data || { message: 'Failed to get profile' };
    }
  },

  // Verify token
  verifyToken: async () => {
    try {
      const response = await fetchApi({
        method: 'GET',
        url: `${API_URL}/auth/verify`,
      });
      return response.data;
    } catch (error) {
      console.error('Verify token service error:', error);
      throw error.response?.data || { message: 'Token verification failed' };
    }
  },

  // Refresh token
  refreshToken: async (refreshToken) => {
    try {
      const response = await fetchApi({
        method: 'POST',
        url: `${API_URL}/auth/refresh-token`,
        data: { refreshToken },
        allowUnAuth: true,
      });
      return response.data;
    } catch (error) {
      console.error('Refresh token service error:', error);
      throw error.response?.data || { message: 'Token refresh failed' };
    }
  },
};

export default authService;
