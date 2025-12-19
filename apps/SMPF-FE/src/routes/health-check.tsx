import { createFileRoute } from '@tanstack/react-router'
import { useApp } from '../contexts/AppContext'
import { useEffect } from 'react'

export const Route = createFileRoute('/health-check')({
  component: HealthCheck,
  // Disable HMR for this route to prevent WebSocket reconnection issues during development
  ...(!import.meta.env.PROD && { preload: false }),
})

function HealthCheck() {
  const { 
    socketStatus, 
    socketError, 
    healthMetrics, 
    lastUpdate,
    connect, 
    disconnect 
  } = useApp()

  // Auto-connect on mount
  useEffect(() => {
    if (socketStatus === 'disconnected') {
      console.log('Health Check page: connecting to Socket.IO')
      connect()
    }
  }, []) // Only run once on mount

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${days}d ${hours}h ${minutes}m`
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-500'
      case 'connecting': return 'bg-yellow-500 animate-pulse'
      case 'error': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getServiceStatusColor = (status: string) => {
    return status === 'healthy' ? 'text-green-600' : 'text-red-600'
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Health Check Dashboard</h1>
        <p className="text-gray-600">Real-time system and application metrics via WebSocket</p>
      </div>

      {/* Socket.IO Connection Status */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`w-4 h-4 rounded-full ${getStatusColor(socketStatus)}`}></div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Socket.IO Connection</h2>
              <p className="text-sm text-gray-600 capitalize">Status: {socketStatus}</p>
              {lastUpdate && (
                <p className="text-xs text-gray-500 mt-1">
                  Last update: {lastUpdate.toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>
          <div className="space-x-2">
            {socketStatus === 'connected' ? (
              <button
                onClick={disconnect}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
              >
                Disconnect
              </button>
            ) : (
              <button
                onClick={connect}
                disabled={socketStatus === 'connecting'}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {socketStatus === 'connecting' ? 'Connecting...' : 'Connect'}
              </button>
            )}
          </div>
        </div>
        {socketError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-800 text-sm">Error: {socketError}</p>
          </div>
        )}
      </div>

      {/* Metrics Display */}
      {healthMetrics ? (
        <>
          {/* Server Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <MetricCard
              title="Server Time"
              value={healthMetrics.server_time}
              icon="🕐"
            />
            <MetricCard
              title="Uptime"
              value={formatUptime(healthMetrics.uptime_seconds)}
              icon="⏱️"
            />
            <MetricCard
              title="Active Clients"
              value={healthMetrics.connected_clients}
              icon="🔌"
            />
          </div>

          {/* System Metrics */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">System Resources</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <ProgressMetric
                title="CPU Usage"
                value={healthMetrics.system.cpu.usage_percent}
                max={100}
                unit="%"
                color="blue"
              />
              <ProgressMetric
                title="Memory Usage"
                value={healthMetrics.system.memory.usage_percent}
                max={100}
                unit="%"
                color="purple"
              />
              <ProgressMetric
                title="Disk Usage"
                value={healthMetrics.system.disk.usage_percent}
                max={100}
                unit="%"
                color="yellow"
              />
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-gray-600 mb-2">Network I/O</p>
                <p className="text-xs text-gray-600">↑ {healthMetrics.system.network.bytes_sent_mb} MB</p>
                <p className="text-xs text-gray-600">↓ {healthMetrics.system.network.bytes_recv_mb} MB</p>
              </div>
            </div>
          </div>

          {/* Application Metrics */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">Application Metrics</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <StatCard
                label="Active Users"
                value={healthMetrics.application.active_users}
                color="text-blue-600"
              />
              <StatCard
                label="Requests/Min"
                value={healthMetrics.application.requests_per_minute}
                color="text-green-600"
              />
              <StatCard
                label="Avg Response Time"
                value={`${healthMetrics.application.avg_response_time_ms}ms`}
                color="text-purple-600"
              />
              <StatCard
                label="Error Rate"
                value={`${healthMetrics.application.error_rate_percent}%`}
                color="text-red-600"
              />
              <StatCard
                label="Cache Hit Rate"
                value={`${healthMetrics.application.cache_hit_rate_percent}%`}
                color="text-teal-600"
              />
              <StatCard
                label="Queue Length"
                value={healthMetrics.application.queue_length}
                color="text-orange-600"
              />
              <StatCard
                label="DB Connections"
                value={`${healthMetrics.application.database_connections.active}/${healthMetrics.application.database_connections.max}`}
                color="text-indigo-600"
              />
            </div>
          </div>

          {/* Service Status */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">Service Status</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {Object.entries(healthMetrics.services).map(([service, status]) => (
                <div key={service} className="flex items-center space-x-2">
                  <span className={`text-2xl ${getServiceStatusColor(status)}`}>●</span>
                  <div>
                    <p className="text-sm font-medium text-gray-900 capitalize">{service}</p>
                    <p className={`text-xs font-semibold ${getServiceStatusColor(status)} capitalize`}>
                      {status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-500 text-lg">
            {socketStatus === 'connected' ? 'Waiting for metrics...' : 'Connect to view metrics'}
          </p>
        </div>
      )}
    </div>
  )
}

// Helper Components
function MetricCard({ title, value, icon }: { title: string; value: string | number; icon: string }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <span className="text-4xl">{icon}</span>
      </div>
    </div>
  )
}

function ProgressMetric({ 
  title, 
  value, 
  max, 
  unit, 
  color 
}: { 
  title: string
  value: number
  max: number
  unit: string
  color: string
}) {
  const percentage = (value / max) * 100
  const colorClasses = {
    blue: 'bg-blue-600',
    purple: 'bg-purple-600',
    yellow: 'bg-yellow-600',
    green: 'bg-green-600',
  }

  return (
    <div className="bg-gray-50 p-4 rounded-lg">
      <p className="text-sm font-medium text-gray-600 mb-2">{title}</p>
      <p className="text-2xl font-bold text-gray-900 mb-2">
        {value}{unit}
      </p>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-300 ${colorClasses[color as keyof typeof colorClasses]}`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  )
}

function StatCard({ 
  label, 
  value, 
  color 
}: { 
  label: string
  value: string | number
  color: string
}) {
  return (
    <div className="bg-gray-50 p-4 rounded-lg">
      <p className="text-sm font-medium text-gray-600 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  )
}

