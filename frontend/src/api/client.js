const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

function getToken() {
  return localStorage.getItem('agritwin_token')
}

export function setToken(token) {
  if (token) localStorage.setItem('agritwin_token', token)
  else localStorage.removeItem('agritwin_token')
}

async function request(path, { method = 'GET', body, isForm = false } = {}) {
  const headers = {}
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`
  if (!isForm && body !== undefined) headers['Content-Type'] = 'application/json'

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  })

  if (!res.ok) {
    let detail = res.statusText
    try {
      const data = await res.json()
      detail = data.detail || JSON.stringify(data)
    } catch {
      // ignore parse failure, keep statusText
    }
    throw new Error(detail)
  }

  if (res.status === 204) return null
  return res.json()
}

export const api = {
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  me: () => request('/api/auth/me'),

  listFarms: () => request('/api/farms'),
  createFarm: (payload) => request('/api/farms', { method: 'POST', body: payload }),
  deleteFarm: (farmId) => request(`/api/farms/${farmId}`, { method: 'DELETE' }),

  latestSensorReading: (farmId) => request(`/api/farms/${farmId}/sensors/latest`),
  sensorHistory: (farmId, limit = 100) => request(`/api/farms/${farmId}/sensors/history?limit=${limit}`),

  digitalTwin: (farmId) => request(`/api/farms/${farmId}/digital-twin`),
  refreshDigitalTwin: (farmId) => request(`/api/farms/${farmId}/digital-twin/refresh`, { method: 'POST' }),

  latestWeather: (farmId) => request(`/api/farms/${farmId}/weather/latest`),
  refreshWeather: (farmId) => request(`/api/farms/${farmId}/weather/refresh`, { method: 'POST' }),

  listAlerts: (farmId, unreadOnly = false) =>
    request(`/api/farms/${farmId}/alerts${unreadOnly ? '?unread_only=true' : ''}`),
  markAlertRead: (farmId, alertId) => request(`/api/farms/${farmId}/alerts/${alertId}/read`, { method: 'POST' }),

  recommendCrop: (farmId, payload) =>
    request(`/api/farms/${farmId}/recommendations/crop`, { method: 'POST', body: payload }),
  recommendIrrigation: (farmId, payload) =>
    request(`/api/farms/${farmId}/recommendations/irrigation`, { method: 'POST', body: payload }),
  predictYield: (farmId, payload) =>
    request(`/api/farms/${farmId}/recommendations/yield`, { method: 'POST', body: payload }),
  detectDisease: (farmId, file) => {
    const form = new FormData()
    form.append('file', file)
    return request(`/api/farms/${farmId}/disease-detection`, { method: 'POST', body: form, isForm: true })
  },

  sendChatMessage: (payload) => request('/api/chatbot/message', { method: 'POST', body: payload }),
  chatHistory: (farmId) => request(`/api/chatbot/history${farmId ? `?farm_id=${farmId}` : ''}`),

  publicStats: () => request('/api/public/stats'),
}
