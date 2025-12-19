# WebSocket HMR (Hot Module Reload) Behavior

## Current Behavior in Development

When developing with Vite's HMR (Hot Module Reload), you'll see WebSocket connections cycling:
```
✓ Client connected
INFO: connection open
INFO: connection closed  # HMR triggered
✗ Client disconnected
✓ Client connected  # New connection after HMR
INFO: connection open
```

## Why This Happens

1. **Vite HMR** reloads React components when you save files
2. **AppContext** is recreated with each HMR cycle
3. **Old WebSocket** connections are closed (cleanup)
4. **New WebSocket** connections are established (re-mount)

## Is This a Problem?

**No**, this is **normal development behavior** and will **NOT** occur in production:

### Development (HMR Enabled)
- ✅ Connections cycle on file save
- ✅ Each cycle is clean (proper close with code 1000)
- ✅ Reconnection happens automatically
- ⚠️  Multiple reconnections visible in logs during active development

### Production (HMR Disabled)
- ✅ Single stable connection
- ✅ Only reconnects on actual network issues
- ✅ No module reloading

## What We've Fixed

### Before Fixes
```
❌ Multiple simultaneous connections (2-4 at once)
❌ "Failed to send connection confirmation" errors
❌ Empty error messages
❌ Code 1006 abnormal closures
❌ Infinite reconnection loops
```

### After Fixes
```
✅ Only ONE connection at a time
✅ Clean connection/disconnection (code 1000)
✅ Proper error logging with details
✅ Controlled reconnection with backoff
✅ No simultaneous duplicate connections
```

## Testing in Production Mode

To see stable WebSocket behavior without HMR:

```bash
# Build for production
cd apps/SMPF-FE
pnpm run build

# Serve production build
pnpm run preview
```

In production mode, you'll see:
- Single stable connection
- No reconnections unless network issues occur
- Clean logs

## Key Improvements Made

1. **Global Connection Guard** - Prevents multiple simultaneous connections
2. **shouldReconnect Flag** - Controls when auto-reconnect should happen
3. **Proper Cleanup** - WebSocket closes with code 1000 (normal closure)
4. **Error Logging** - Detailed error messages for debugging
5. **Connection State Validation** - Checks if client is still connected before sending
6. **Exponential Backoff** - Smart reconnection with increasing delays

## For Production Deployment

When deployed to AWS/ECS, the WebSocket connection will be:
- Stable and long-lived
- Only reconnect on actual network issues
- No HMR-related cycling
- Clean and efficient

## Monitoring Connection Quality

The health check dashboard shows:
- **Green dot** = Connected
- **Yellow pulsing** = Connecting
- **Red** = Error/Disconnected
- **Last Update** timestamp shows real-time data flow

## If You See Issues in Production

1. Check backend logs for connection errors
2. Verify CORS settings include your frontend URL
3. Check WebSocket is not blocked by firewalls
4. Ensure backend is accessible at the WebSocket URL
5. Check for proxy/load balancer WebSocket support

## Summary

The current behavior in development is **expected and normal**. The WebSocket implementation is **production-ready** and will provide stable, long-lived connections in production environments.

