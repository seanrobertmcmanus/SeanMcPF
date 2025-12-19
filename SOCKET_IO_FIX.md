# Socket.IO Connection Fix

## Problem
Socket.IO connections from the frontend were being rejected with **403 Forbidden** errors initially, then **404 Not Found** errors after configuration changes. The browser console showed repeated connection failures and the health metrics dashboard couldn't receive real-time data.

## Root Cause
The primary issue was in `docker-compose.yml` line 43:
```yaml
command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --reload-include '*.py'
```

This command was overriding the Dockerfile CMD and serving the regular FastAPI app (`app`) instead of the Socket.IO-wrapped ASGI application (`socket_app`). This meant Socket.IO endpoints (`/socket.io/...`) were never registered, causing 404 errors.

## Solution
Changed the docker-compose.yml command to serve the correct application:
```yaml
command: uvicorn app.main:socket_app --host 0.0.0.0 --port 8000 --reload --reload-include '*.py'
```

## Additional Fixes

### 1. Socket.IO Server Configuration (`socketio_manager.py`)
- Enabled CORS with `cors_allowed_origins='*'` and `cors_credentials=True`
- Enabled detailed logging with `logger=True` and `engineio_logger=True`
- Fixed async/await warnings by adding `await` to `sio.enter_room()` and `sio.leave_room()` calls
- Configured transports: `['websocket', 'polling']`

### 2. Frontend Socket.IO Client (`AppContext.tsx`)
- Updated transport order to try polling first, then upgrade to WebSocket: `transports: ['polling', 'websocket']`
- Explicitly set Socket.IO path: `path: '/socket.io/'`
- Added automatic room joining (`join_health_room`) on connection
- Implemented proper reconnection handling with room rejoining

### 3. Backend ASGI App Configuration (`main.py`)
- Simplified ASGIApp creation by removing unnecessary `socketio_path` parameter:
  ```python
  socket_app = socketio.ASGIApp(
      sio,
      other_asgi_app=app
  )
  ```

## Verification
After the fix:
- ✅ Socket.IO connections established successfully (polling → websocket upgrade)
- ✅ Clients join the `health_room` automatically
- ✅ Health metrics broadcast every 100ms to all connected clients
- ✅ Real-time dashboard displays live system metrics
- ✅ Reconnection handling works correctly

## Backend Logs (Success)
```
INFO:     connection open
Client VROr-FPXu93_qsH6AAAD joined health_room
emitting event "health_metrics" to health_room [/]
WebSocket upgrade successful
```

## Frontend Experience
- Instant connection on page load
- Green status indicator when connected
- Real-time metrics updating ~10 times per second
- Smooth WebSocket upgrade after initial polling handshake
- Graceful reconnection on network issues

## Key Learnings
1. Always check `docker-compose.yml` for command overrides that might conflict with Dockerfile CMDs
2. Socket.IO requires the full ASGI app wrapper to be served by uvicorn, not just the FastAPI app
3. Polling → WebSocket upgrade pattern is more reliable than direct WebSocket connections
4. Proper async/await usage is critical in Python Socket.IO event handlers

