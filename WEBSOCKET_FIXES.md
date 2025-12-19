# WebSocket Connection Fixes

## Issues Identified
1. **Multiple simultaneous connections** - WebSocket was connecting 2-3 times on page load
2. **React StrictMode double mounting** - Development mode causes components to mount twice
3. **Reconnection loops** - Failed connections were triggering multiple reconnection attempts
4. **Empty error messages** - Backend was logging empty error strings

## Fixes Applied

### Frontend (`AppContext.tsx`)

#### 1. Connection State Guard
Added `isConnecting` flag to prevent duplicate connection attempts:
```typescript
const [isConnecting, setIsConnecting] = useState(false)

const connectWebSocket = useCallback(() => {
  if (isConnecting) {
    console.log('Connection already in progress')
    return
  }
  setIsConnecting(true)
  // ... connection logic
}, [ws, reconnectAttempts, isConnecting])
```

#### 2. Proper State Management
- Set `isConnecting = false` on successful connection
- Set `isConnecting = false` on error
- Set `isConnecting = false` on close

#### 3. Smart Reconnection Logic
Only reconnect if the connection wasn't manually closed (code !== 1000):
```typescript
websocket.onclose = (event) => {
  // Only attempt to reconnect if it wasn't a manual close
  if (event.code !== 1000 && reconnectAttempts < maxReconnectAttempts) {
    // Reconnection logic with exponential backoff
  }
}
```

#### 4. Manual Disconnect Improvement
Properly prevent auto-reconnect on manual disconnect:
```typescript
const disconnectWebSocket = useCallback(() => {
  if (ws) {
    console.log('Manually closing WebSocket connection')
    ws.close(1000, 'Client closed connection') // Code 1000 = normal closure
    setReconnectAttempts(maxReconnectAttempts) // Prevent auto-reconnect
  }
}, [ws])
```

### Frontend (`health-check.tsx`)

#### 5. Single Connection on Mount
Added delay and mounted flag to prevent React StrictMode double mounting:
```typescript
useEffect(() => {
  let mounted = true
  
  // Small delay to prevent double mounting issues in React StrictMode
  const timer = setTimeout(() => {
    if (mounted && wsStatus === 'disconnected') {
      console.log('Health Check page: initiating WebSocket connection')
      connectWebSocket()
    }
  }, 100)

  return () => {
    mounted = false
    clearTimeout(timer)
  }
}, []) // Only run once on mount
```

### Backend (`websocket.py`)

#### 6. Connection State Checking
Check if connection is still alive before sending data:
```python
# Check if connection is still alive
if websocket.client_state.name != "CONNECTED":
    print(f"Client {client_id} not in CONNECTED state, breaking loop")
    break
```

#### 7. Better Error Handling
- Added client ID for better tracking
- Only log meaningful errors (skip empty messages)
- Handle `asyncio.CancelledError` gracefully
- Proper cleanup in `finally` block

```python
except Exception as e:
    error_type = type(e).__name__
    if "ConnectionClosed" not in error_type and str(e):
        print(f"Error in metrics loop for client {client_id}: {error_type} - {e}")
    break
```

#### 8. Graceful Cleanup
Always disconnect in finally block:
```python
finally:
    manager.disconnect(websocket)
```

## Results

### Before
```
smpf-backend   | ✓ Client connected. Total active: 1
smpf-backend   | ✓ Client connected. Total active: 2  # Duplicate!
smpf-backend   | ✓ Client connected. Total active: 3  # Duplicate!
smpf-backend   | Error sending metrics:                # Empty error
smpf-backend   | WebSocket error:                      # Empty error
smpf-backend   | INFO:     connection closed
smpf-backend   | INFO:     connection closed
```

### After
```
smpf-backend   | ✓ Client connected. Total active: 1
smpf-backend   | INFO:     ('192.168.65.1', 36025) - "WebSocket /ws/health" [accepted]
smpf-backend   | INFO:     connection open
# Clean, single connection!
```

## Testing

### Verify Single Connection
1. Navigate to http://localhost:3010/health-check
2. Check browser console - should see one "WebSocket connected" message
3. Check backend logs - should see one "Client connected" message

### Verify Reconnection
1. Restart backend: `docker-compose restart backend`
2. Frontend should automatically reconnect after ~1-2 seconds
3. Should see reconnection attempt messages in browser console

### Verify Manual Disconnect
1. Click "Disconnect" button on health check page
2. Should see "Manually closing WebSocket connection" in console
3. Should NOT see any reconnection attempts
4. Click "Connect" to reconnect manually

## Best Practices Implemented

1. **Idempotent Connection Logic** - Multiple calls to `connectWebSocket()` won't create duplicate connections
2. **Proper Cleanup** - Always clean up resources in `finally` blocks and `useEffect` cleanup functions
3. **Smart Reconnection** - Exponential backoff with max attempts, but only for unexpected disconnects
4. **Meaningful Logging** - Only log errors that have actual information
5. **State Management** - Proper state flags to prevent race conditions
6. **React StrictMode Compatible** - Handles double mounting in development mode

## Future Improvements

1. **Heartbeat/Ping-Pong** - Implement WebSocket ping/pong to detect stale connections
2. **Connection Quality Indicator** - Show latency and connection quality in UI
3. **Offline Detection** - Use `navigator.onLine` to pause reconnection when offline
4. **Visibility API** - Pause updates when tab is not visible to save resources
5. **Rate Limiting** - Add rate limiting on backend to prevent abuse

