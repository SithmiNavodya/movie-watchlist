import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.error) {
    const details = error.response.data.details;
    if (Array.isArray(details) && details.length > 1) {
      return details.join(' ');
    }
    return error.response.data.error;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.';
  }
  if (error?.request && !error?.response) {
    return 'Unable to connect to the server. Make sure the backend API is running.';
  }
  return error?.message || fallback;
}

export async function getMovies(params = {}) {
  const cleanParams = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      cleanParams[key] = value;
    }
  });
  const response = await apiClient.get('/movies', { params: cleanParams });
  return response.data;
}

export async function getMovieById(id) {
  const response = await apiClient.get(`/movies/${id}`);
  return response.data;
}

export async function createMovie(movieData) {
  const response = await apiClient.post('/movies', movieData);
  return response.data;
}

export async function updateMovie(id, movieData) {
  const response = await apiClient.put(`/movies/${id}`, movieData);
  return response.data;
}

export async function deleteMovie(id) {
  const response = await apiClient.delete(`/movies/${id}`);
  return response.data;
}

export async function getStatistics() {
  const response = await apiClient.get('/statistics');
  return response.data;
}

export default apiClient;
