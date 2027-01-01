import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import type { ApiError } from '@/types/api'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'
const IS_STATIC_HOSTING = import.meta.env.VITE_STATIC_HOSTING === 'true'

class ApiClient {
  private client: AxiosInstance
  private ws: WebSocket | null = null
  private wsReconnectAttempts = 0
  private wsMaxReconnectAttempts = 5
  private wsReconnectDelay = 2000
  private wsUrl: string
  private messageHandlers: Map<string, Set<(_data: unknown) => void>> = new Map()

  // Type-safe handler wrapper
  private addHandler<T>(type: string, handler: (_data: T) => void) {
    const safeHandler = handler as (_data: unknown) => void
    if (!this.messageHandlers.has(type)) {
      this.messageHandlers.set(type, new Set())
    }
    this.messageHandlers.get(type)!.add(safeHandler)
    return () => this.messageHandlers.get(type)?.delete(safeHandler)
  }

  private removeHandler<T>(type: string, handler: (_data: T) => void) {
    this.messageHandlers.get(type)?.delete(handler as (_data: unknown) => void)
  }
  private connectionListeners: Set<(_connected: boolean) => void> = new Set()

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    this.wsUrl = (import.meta.env.VITE_WS_URL || 'ws://localhost:8000').replace('http', 'ws')

    // In static hosting mode (GitHub Pages), don't attempt WebSocket connections
    if (!IS_STATIC_HOSTING) {
      this.setupInterceptors()
    }
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('aegis_api_token')
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiError>) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('aegis_api_token')
          window.dispatchEvent(new CustomEvent('aegis:unauthorized'))
        }
        return Promise.reject(this.formatError(error))
      }
    )
  }

  private formatError(error: AxiosError<ApiError>): Error & { code?: string; status?: number } {
    const err = new Error(error.response?.data?.message || error.message || 'Unknown error') as Error & { code?: string; status?: number }
    err.code = error.response?.data?.code
    err.status = error.response?.status
    return err
  }

  async get<T>(url: string, _params?: Record<string, unknown>) {
    const response = await this.client.get<T>(url, { params: _params })
    return response.data
  }

  async post<T>(url: string, _data?: unknown) {
    const response = await this.client.post<T>(url, _data)
    return response.data
  }

  async put<T>(url: string, _data?: unknown) {
    const response = await this.client.put<T>(url, _data)
    return response.data
  }

  async delete<T>(url: string) {
    const response = await this.client.delete<T>(url)
    return response.data
  }

  async download(url: string, filename: string) {
    const response = await this.client.get(url, { responseType: 'blob' })
    const blob = new Blob([response.data])
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
  }

  connectWebSocket() {
    if (IS_STATIC_HOSTING) {
      console.log('Static hosting mode: WebSocket connection skipped')
      return
    }

    if (this.ws?.readyState === WebSocket.OPEN) return

    try {
      this.ws = new WebSocket(`${this.wsUrl}/ws/metrics`)

      this.ws.onopen = () => {
        this.wsReconnectAttempts = 0
        this.notifyConnectionChange(true)
      }

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          this.handleMessage(message)
        } catch (e) {
          console.error('Failed to parse WS message:', e)
        }
      }

      this.ws.onclose = () => {
        this.notifyConnectionChange(false)
        this.attemptReconnect()
      }

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error)
      }
    } catch (e) {
      console.error('Failed to create WebSocket:', e)
      this.attemptReconnect()
    }
  }

  private attemptReconnect() {
    if (this.wsReconnectAttempts >= this.wsMaxReconnectAttempts) {
      console.error('Max WebSocket reconnect attempts reached')
      return
    }

    this.wsReconnectAttempts++
    const delay = this.wsReconnectDelay * Math.pow(1.5, this.wsReconnectAttempts - 1)

    setTimeout(() => {
      this.connectWebSocket()
    }, delay)
  }

  private handleMessage(message: { type: string; payload: unknown; timestamp: string }) {
    const handlers = this.messageHandlers.get(message.type)
    if (handlers) {
      handlers.forEach(handler => handler(message.payload))
    }

    if (message.type === 'error') {
      console.error('Server error:', message.payload)
    }
  }

  private notifyConnectionChange(_connected: boolean) {
    this.connectionListeners.forEach(listener => listener(_connected))
  }

  onMessage<T>(type: string, handler: (_data: T) => void) {
    return this.addHandler(type, handler)
  }

  onConnectionChange(handler: (_connected: boolean) => void) {
    this.connectionListeners.add(handler)
    return () => this.connectionListeners.delete(handler)
  }

  disconnectWebSocket() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }

  isWebSocketConnected() {
    return this.ws?.readyState === WebSocket.OPEN
  }
}

export const api = new ApiClient()

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem('aegis_api_token', token)
  } else {
    localStorage.removeItem('aegis_api_token')
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem('aegis_api_token')
}