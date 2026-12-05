from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.models.feedback import Feedback
from app.config import settings
from app.database.db import Base, engine
from app.routers import audit
# Import models before creating tables
from app.models.decision import Decision
from app.models.evidence import Evidence
from app.models.audit import AuditLog
from app.routers import feedback

from app.routers import health, decisions,evidence


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title=settings.APP_NAME,
    description="Self-Auditing AI Decision Engine",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


app.include_router(health.router)
app.include_router(decisions.router)
app.include_router(evidence.router)
app.include_router(audit.router)
app.include_router(feedback.router)

@app.get("/")
def root():
    return {
        "message": "Welcome to TrustChain AI",
        "status": "running",
        "version": "1.0.0"
    }