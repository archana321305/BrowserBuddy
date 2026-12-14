from sqlalchemy import (
    create_engine,
    Column,
    Integer,
    String,
    Text,
    DateTime
)
from sqlalchemy.orm import sessionmaker, declarative_base
from datetime import datetime
from pathlib import Path

# Database location
DATABASE_URL = (
    "sqlite:///"
    + str(Path(__file__).resolve().parent / "browserbuddy.db")
)

# Create database engine
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

# Create database sessions
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


# BrowserBuddy task history table
class TaskHistory(Base):

    __tablename__ = "task_history"

    id = Column(Integer, primary_key=True, index=True)

    task = Column(Text, nullable=False)

    website_url = Column(String(1000), nullable=False)

    status = Column(String(100), default="pending")

    page_title = Column(String(500), nullable=True)

    result = Column(Text, nullable=True)

    error = Column(Text, nullable=True)

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )


# Create database tables
Base.metadata.create_all(bind=engine)


# Database connection dependency
def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()