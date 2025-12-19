import asyncio
import psutil
import time
from datetime import datetime
from random import uniform, randint
import socketio


# Create Socket.IO server with ASGI app
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins='*',  # Allow all origins
    cors_credentials=True,
    logger=True,
    engineio_logger=True,  # Enable for debugging
    ping_timeout=60,
    ping_interval=25,
    allow_upgrades=True,
    transports=['websocket', 'polling']
)


def get_system_metrics():
    """Gather real system metrics"""
    cpu_percent = psutil.cpu_percent(interval=0.01)  # Reduced interval for faster updates
    memory = psutil.virtual_memory()
    disk = psutil.disk_usage('/')
    
    # Get network I/O
    net_io = psutil.net_io_counters()
    
    return {
        "cpu": {
            "usage_percent": round(cpu_percent, 2),
            "count": psutil.cpu_count(),
            "load_avg": [round(x, 2) for x in psutil.getloadavg()] if hasattr(psutil, 'getloadavg') else None
        },
        "memory": {
            "total_gb": round(memory.total / (1024**3), 2),
            "used_gb": round(memory.used / (1024**3), 2),
            "available_gb": round(memory.available / (1024**3), 2),
            "usage_percent": round(memory.percent, 2)
        },
        "disk": {
            "total_gb": round(disk.total / (1024**3), 2),
            "used_gb": round(disk.used / (1024**3), 2),
            "free_gb": round(disk.free / (1024**3), 2),
            "usage_percent": round(disk.percent, 2)
        },
        "network": {
            "bytes_sent_mb": round(net_io.bytes_sent / (1024**2), 2),
            "bytes_recv_mb": round(net_io.bytes_recv / (1024**2), 2),
            "packets_sent": net_io.packets_sent,
            "packets_recv": net_io.packets_recv
        }
    }


def get_mock_application_metrics():
    """Generate mock application-level metrics"""
    return {
        "active_users": randint(45, 150),
        "requests_per_minute": randint(500, 2000),
        "avg_response_time_ms": round(uniform(50, 300), 2),
        "error_rate_percent": round(uniform(0.1, 2.5), 2),
        "database_connections": {
            "active": randint(5, 20),
            "idle": randint(10, 50),
            "max": 100
        },
        "cache_hit_rate_percent": round(uniform(85, 99), 2),
        "queue_length": randint(0, 50)
    }


def get_service_status():
    """Get status of various services"""
    return {
        "api": "healthy",
        "database": "healthy",
        "cache": "healthy",
        "queue": "healthy",
        "storage": "healthy"
    }


# Background task to emit metrics
async def emit_metrics_loop():
    """Background task that emits metrics to all connected clients"""
    while True:
        try:
            # Only emit if there are connected clients
            if len(sio.manager.rooms.get('/', {}).get('health_room', set())) > 0:
                metrics_data = {
                    "type": "metrics",
                    "timestamp": datetime.utcnow().isoformat(),
                    "server_time": time.strftime("%Y-%m-%d %H:%M:%S UTC", time.gmtime()),
                    "uptime_seconds": int(time.time() - psutil.boot_time()),
                    "connected_clients": len(sio.manager.rooms.get('/', {}).get('health_room', set())),
                    "system": get_system_metrics(),
                    "application": get_mock_application_metrics(),
                    "services": get_service_status()
                }
                
                # Emit to all clients in the health_room
                await sio.emit('health_metrics', metrics_data, room='health_room')
            
            # Update every 100ms for near real-time updates
            await asyncio.sleep(0.1)
            
        except Exception as e:
            print(f"Error in metrics loop: {e}")
            await asyncio.sleep(1)


@sio.event
async def connect(sid, environ):
    """Handle client connection"""
    print(f'✓ Client connected: {sid}')
    await sio.emit('connection', {
        'status': 'connected',
        'message': 'Socket.IO connection established',
        'sid': sid,
        'timestamp': datetime.utcnow().isoformat()
    }, room=sid)


@sio.event
async def disconnect(sid):
    """Handle client disconnection"""
    print(f'✗ Client disconnected: {sid}')


@sio.event
async def join_health_room(sid):
    """Client requests to join the health metrics room"""
    await sio.enter_room(sid, 'health_room')
    print(f'Client {sid} joined health_room')
    await sio.emit('room_joined', {
        'room': 'health_room',
        'message': 'Successfully joined health monitoring'
    }, room=sid)


@sio.event
async def leave_health_room(sid):
    """Client requests to leave the health metrics room"""
    await sio.leave_room(sid, 'health_room')
    print(f'Client {sid} left health_room')


# Start the metrics emission loop when the server starts
@sio.event
async def startup():
    """Start background tasks on server startup"""
    asyncio.create_task(emit_metrics_loop())

