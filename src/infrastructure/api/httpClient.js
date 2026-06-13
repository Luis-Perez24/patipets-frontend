const BASE_URL = import.meta.env.VITE_API_URL || ''

class HttpClient {
  constructor(baseUrl = BASE_URL) {
    this.baseUrl = baseUrl
  }

  getBaseHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    }
    const token = localStorage.getItem('auth_token')
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
    return headers
  }

  async request(method, path, body = null) {
    const url = `${this.baseUrl}${path}`
    const options = {
      method,
      headers: this.getBaseHeaders(),
    }
    if (body) {
      options.body = JSON.stringify(body)
    }

    const response = await fetch(url, options)

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error de conexión' }))
      throw new Error(error.message || `HTTP ${response.status}`)
    }

    return response.json()
  }

  get(path) {
    return this.request('GET', path)
  }

  post(path, body) {
    return this.request('POST', path, body)
  }

  put(path, body) {
    return this.request('PUT', path, body)
  }

  delete(path) {
    return this.request('DELETE', path)
  }
}

export const httpClient = new HttpClient()
