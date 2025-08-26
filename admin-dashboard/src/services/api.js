const API_BASE_URL = 'http://localhost:3001';

export const api = {
  // Test connection
  healthCheck: async () => {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.json();
  },

  // Get server status
  getStatus: async () => {
    const response = await fetch(`${API_BASE_URL}/`);
    return response.json();
  }
};
