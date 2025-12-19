# WebSocket Integration Setup

## Overview
Implemented a real-time WebSocket connection between the frontend (SMPF-FE) and backend (SMPF-BE) for live health monitoring and metrics streaming.

## Backend Implementation

### Dependencies Added
- `websockets==12.0` - WebSocket support
- `psutil==5.9.8` - System metrics collection

### New Files
- **`app/websocket.py`** - WebSocket manager and health metrics generator
  - `ConnectionManager` class for managing multiple WebSocket connections
  - Real system metrics using `psutil` (CPU, memory, disk, network)
  - Mock application metrics (users, requests, response times, etc.)
  - Service status monitoring
  - Automatic broadcasting every 2 seconds

### WebSocket Endpoint
- **URL**: `ws://localhost:8000/ws/health`
- **Protocol**: WebSocket
- **Update Frequency**: Every 2 seconds
- **Auto-reconnect**: Client handles reconnection with exponential backoff

### Metrics Provided
1. **System Metrics**
   - CPU usage percentage and core count
   - Memory usage (total, used, available)
   - Disk usage
   - Network I/O statistics

2. **Application Metrics** (Mock Data)
   - Active users
   - Requests per minute
   - Average response time
   - Error rate
   - Database connection pool status
   - Cache hit rate
   - Queue length

3. **Service Status**
   - API, Database, Cache, Queue, Storage health

## Frontend Implementation

### New Files
- **`src/contexts/AppContext.tsx`** - Application-wide context provider
  - WebSocket connection management
  - Connection state (disconnected, connecting, connected, error)
  - Auto-reconnection logic with exponential backoff
  - Health metrics storage
  - Extensible for future features (user auth, etc.)

- **`src/routes/health-check.tsx`** - Health check dashboard page
  - Real-time metrics visualization
  - Connection status display
  - Manual connect/disconnect controls
  - Beautiful Tailwind UI with cards and progress bars
  - Organized metric sections

### Updated Files
- **`src/routes/__root.tsx`**
  - Added `AppProvider` wrapper
  - Added navigation bar with links to Home and Health Check
  - Modern responsive navigation design

### Features
1. **Automatic Connection**
   - WebSocket auto-connects when visiting `/health-check`
   - Persists across page navigation within the app
   
2. **Connection Management**
   - Visual connection status indicator (colored dot)
   - Connect/Disconnect buttons
   - Error display
   - Last update timestamp

3. **Metrics Display**
   - Server time and uptime
   - Active WebSocket connections
   - System resource usage with progress bars
   - Application performance metrics
   - Service health status with color indicators

4. **Visual Design**
   - Responsive grid layouts
   - Color-coded status indicators
   - Animated connection states
   - Progress bars for resource usage
   - Card-based metric organization

## Usage

### Access the Dashboard
1. Start the services: `docker-compose up -d`
2. Visit the frontend: http://localhost:3010
3. Navigate to "Health Check" in the navigation bar
4. The WebSocket will auto-connect and start streaming metrics

### Testing WebSocket Connection
```bash
# Check backend logs for WebSocket connections
docker-compose logs -f backend

# Check frontend logs
docker-compose logs -f frontend
```

### Manual WebSocket Testing
You can test the WebSocket endpoint manually using `wscat`:
```bash
npm install -g wscat
wscat -c ws://localhost:8000/ws/health
```

## Architecture

```
┌─────────────────┐         WebSocket          ┌─────────────────┐
│   Frontend      │ ◄──────────────────────► │   Backend       │
│   (React)       │  ws://localhost:8000     │   (FastAPI)     │
│                 │       /ws/health          │                 │
│  AppContext     │                           │  WebSocket      │
│  ├─ WS Client   │   ┌──────────────┐       │  Manager        │
│  └─ State       │   │ Health Check │       │  ├─ psutil      │
│                 │   │  Dashboard   │       │  └─ Metrics     │
└─────────────────┘   └──────────────┘       └─────────────────┘
     Port 3010                                     Port 8000
```

## Future Enhancements

### AppContext Extensions
The `AppContext` is designed to be extended with:
- User authentication state
- Global notifications
- Theme preferences
- Feature flags
- API client instances

### Additional Metrics
- Custom business metrics
- User activity tracking
- Error logging and alerting
- Performance profiling

### Multi-Channel Support
- Multiple WebSocket channels for different data types
- Pub/sub pattern for targeted updates
- Room-based broadcasting

## Development Notes

- The backend uses a `ConnectionManager` to track all active WebSocket connections
- The frontend implements automatic reconnection with exponential backoff (max 5 attempts)
- All metrics are typed with TypeScript interfaces for type safety
- The system is production-ready and can scale to multiple concurrent connections
- CORS is properly configured to allow WebSocket connections from the frontend

## Troubleshooting

### WebSocket Connection Failed
- Ensure backend is running: `docker-compose ps`
- Check backend logs: `docker-compose logs backend`
- Verify CORS settings in `apps/SMPF-BE/app/config.py`

### No Metrics Displayed
- Check WebSocket status indicator (should be green)
- Open browser console for WebSocket errors
- Verify backend is sending data: `docker-compose logs backend | grep "Client connected"`

### Connection Keeps Dropping
- Check network connectivity
- Increase reconnection attempts in `AppContext.tsx`
- Check for backend errors in logs

