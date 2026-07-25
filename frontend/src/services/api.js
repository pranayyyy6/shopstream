import axios from 'axios'

const BASE_URL = ' '

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('shopstream_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('shopstream_token')
      localStorage.removeItem('shopstream_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  login: (data) => api.post('/api/auth/login', data),
  register: (data) => api.post('/api/auth/register', data),
}

export const productAPI = {
  getAll: () => api.get('/api/products'),
  getById: (id) => api.get(`/api/products/${id}`),
  getByCategory: (cat) => api.get(`/api/products/category/${cat}`),
  search: (keyword) => api.get(`/api/products/search?keyword=${keyword}`),
}

export const orderAPI = {
  create: (data) => api.post('/api/orders', data),
  getById: (id) => api.get(`/api/orders/${id}`),
  getByCustomer: (email) => api.get(`/api/orders/customer/${email}`),
}
export const profileAPI = {
  get: () => api.get('/api/auth/profile'),
  update: (data) => api.put('/api/auth/profile', data),
  changePassword: (data) => api.put('/api/auth/change-password', data),
}

export default api