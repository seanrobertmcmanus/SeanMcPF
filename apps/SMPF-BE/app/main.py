from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import socketio
from app.config import settings
from app.database import engine, Base
from app.socketio_manager import sio, emit_metrics_loop
import asyncio

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SMPF Backend API",
    description="Portfolio Backend API built with FastAPI",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Socket.IO app
socket_app = socketio.ASGIApp(
    sio,
    other_asgi_app=app
)

# Start metrics emission on startup
@app.on_event("startup")
async def startup_event():
    """Start background tasks"""
    asyncio.create_task(emit_metrics_loop())
    print("🚀 Socket.IO metrics emission started")

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Welcome to SMPF Backend API",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "database": "connected"
    }

@app.get("/api/v1/test")
async def test_endpoint():
    """Test endpoint"""
    return {
        "message": "API is working correctly",
        "service": "SMPF-BE",
        "socketio": "enabled"
    }

