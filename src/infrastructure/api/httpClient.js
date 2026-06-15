const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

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

  async request(method, path, body = null, options = {}) {
    const url = `${this.baseUrl}${path}`
    const opts = {
      method,
      headers: this.getBaseHeaders(),
      signal: options.signal,
    }
    if (body) {
      opts.body = JSON.stringify(body)
    }

    const response = await fetch(url, opts)
    const json = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(json.error || json.message || `Error ${response.status}`)
    }

    return json.datos ?? json.data ?? json
  }

  async requestFormData(method, path, formData, options = {}) {
    const url = `${this.baseUrl}${path}`
    const headers = { Accept: 'application/json' }
    const token = localStorage.getItem('auth_token')
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const opts = { method, headers, signal: options.signal }
    if (formData && method !== 'GET') {
      opts.body = formData
    }
    const response = await fetch(url, opts)
    const json = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(json.error || json.message || `Error ${response.status}`)
    }

    return json.datos ?? json.data ?? json
  }

  get(path, options = {}) {
    return this.request('GET', path, null, options)
  }

  post(path, body, options = {}) {
    return this.request('POST', path, body, options)
  }

  put(path, body, options = {}) {
    return this.request('PUT', path, body, options)
  }

  delete(path, options = {}) {
    return this.request('DELETE', path, null, options)
  }
}

export const httpClient = new HttpClient()
