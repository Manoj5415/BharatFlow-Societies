"""
BharatFlow Societies - Backend API
Main application entry point
"""
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from sqlalchemy.orm import Session

from .database import engine, Base, get_db
from .models import User, UserRole
from .routers import auth, users

# Create all database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="BharatFlow Societies API",
    description="Retail inventory intelligence for gated communities",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware - configure for production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Trusted host middleware
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["*"]  # In production, specify exact hosts
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Welcome to BharatFlow Societies API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check(db = Depends(get_db)):
    """Health check endpoint"""
    try:
        # Test database connection
        db.execute("SELECT 1")
        db_status = "healthy"
    except Exception:
        db_status = "unhealthy"
    
    return {
        "status": "healthy",
        "database": db_status,
        "version": "1.0.0"
    }


@app.get("/api/info")
async def api_info():
    """API information"""
    return {
        "name": "BharatFlow Societies",
        "version": "1.0.0",
        "description": "Retail intelligence for gated communities",
        "endpoints": {
            "auth": "/api/auth",
            "users": "/api/users",
            "docs": "/docs"
        }
    }