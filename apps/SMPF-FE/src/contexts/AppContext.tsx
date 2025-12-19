import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react'
import { io, Socket } from 'socket.io-client'

export type SocketIOStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

export interface HealthMetrics {
  type: string
  timestamp: string
  server_time: string
  uptime_seconds: number
  connected_clients: number
  system: {
    cpu: {
      usage_percent: number
      count: number
      load_avg: number[] | null
    }
    memory: {
      total_gb: number
      used_gb: number
      available_gb: number
      usage_percent: number
    }
    disk: {
      total_gb: number
      used_gb: number
      free_gb: number
      usage_percent: number
    }
    network: {
      bytes_sent_mb: number
      bytes_recv_mb: number
      packets_sent: number
      packets_recv: number
    }
  }
  application: {
    active_users: number
    requests_per_minute: number
    avg_response_time_ms: number
    error_rate_percent: number
    database_connections: {
      active: number
      idle: number
      max: number
    }
    cache_hit_rate_percent: number
    queue_length: number
  }
  services: {
    api: string
    database: string
    cache: string
    queue: string
    storage: string
  }
}

interface AppContextType {
  // Socket.IO state
  socketStatus: SocketIOStatus
  socketError: string | null
  healthMetrics: HealthMetrics | null
  lastUpdate: Date | null
  
  // Socket.IO controls
  connect: () => void
  disconnect: () => void
  
  // Future: User state, auth, etc.
  // user: User | null
  // setUser: (user: User | null) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

interface AppProviderProps {
  children: ReactNode
}

export function AppProvider({ children }: AppProviderProps) {
  const [socketStatus, setSocketStatus] = useState<SocketIOStatus>('disconnected')
  const [socketError, setSocketError] = useState<string | null>(null)
  const [healthMetrics, setHealthMetrics] = useState<HealthMetrics | null>(null)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [socket, setSocket] = useState<Socket | null>(null)

  const connect = useCallback(() => {
    if (socket?.connected) {
      console.log('Socket.IO already connected')
      return
    }

    console.log('🔌 Connecting to Socket.IO...')
    setSocketStatus('connecting')
    setSocketError(null)

    // Create Socket.IO client
    const newSocket = io('http://localhost:8000', {
      transports: ['polling', 'websocket'], // Try polling first, then upgrade to websocket
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
      path: '/socket.io/',
    })

    // Connection successful
    newSocket.on('connect', () => {
      console.log('✓ Socket.IO connected:', newSocket.id)
      setSocketStatus('connected')
      setSocketError(null)
      
      // Join the health monitoring room
      newSocket.emit('join_health_room')
    })

    // Server confirms connection
    newSocket.on('connection', (data) => {
      console.log('Connection confirmed:', data.message)
    })

    // Successfully joined health room
    newSocket.on('room_joined', (data) => {
      console.log('📊', data.message)
    })

    // Receive health metrics
    newSocket.on('health_metrics', (data: HealthMetrics) => {
      setHealthMetrics(data)
      setLastUpdate(new Date())
    })

    // Connection error
    newSocket.on('connect_error', (error) => {
      console.error('Socket.IO connection error:', error.message)
      setSocketStatus('error')
      setSocketError(`Connection error: ${error.message}`)
    })

    // Disconnection
    newSocket.on('disconnect', (reason) => {
      console.log('Socket.IO disconnected:', reason)
      setSocketStatus('disconnected')
      
      if (reason === 'io server disconnect') {
        // Server disconnected, manually reconnect
        newSocket.connect()
      }
      // else: Socket.IO will automatically try to reconnect
    })

    // Reconnection attempt
    newSocket.on('reconnect_attempt', (attempt) => {
      console.log(`Reconnection attempt ${attempt}...`)
      setSocketStatus('connecting')
    })

    // Reconnection successful
    newSocket.on('reconnect', (attempt) => {
      console.log(`✓ Reconnected after ${attempt} attempts`)
      setSocketStatus('connected')
      setSocketError(null)
      
      // Rejoin the health monitoring room
      newSocket.emit('join_health_room')
    })

    // Failed to reconnect
    newSocket.on('reconnect_failed', () => {
      console.error('Failed to reconnect')
      setSocketStatus('error')
      setSocketError('Failed to reconnect after multiple attempts')
    })

    setSocket(newSocket)
  }, [socket])

  const disconnect = useCallback(() => {
    if (socket) {
      console.log('Manually disconnecting Socket.IO')
      socket.emit('leave_health_room')
      socket.disconnect()
      setSocket(null)
      setSocketStatus('disconnected')
    }
  }, [socket])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (socket) {
        socket.disconnect()
      }
    }
  }, [socket])

  const value: AppContextType = {
    socketStatus,
    socketError,
    healthMetrics,
    lastUpdate,
    connect,
    disconnect,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
