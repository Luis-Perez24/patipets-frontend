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
    const json = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(json.error || json.message || `Error ${response.status}`)
    }

    return json.datos ?? json.data ?? json
  }

  async requestFormData(method, path, formData) {
    const url = `${this.baseUrl}${path}`
    const headers = { Accept: 'application/json' }
    const token = localStorage.getItem('auth_token')
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const options = { method, headers }
    if (formData && method !== 'GET') {
      options.body = formData
    }
    const response = await fetch(url, options)
    const json = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(json.error || json.message || `Error ${response.status}`)
    }

    return json.datos ?? json.data ?? json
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
