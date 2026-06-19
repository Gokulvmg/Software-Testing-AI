from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from config import settings

engine = create_engine(
    settings.DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """Initialize database tables and run migrations"""
    Base.metadata.create_all(bind=engine)
    
    # Run migrations for new columns
    _run_migrations()


def _run_migrations():
    """Apply schema migrations for new columns added to existing tables"""
    with engine.connect() as conn:
        from sqlalchemy import text
        migrations = [
            "ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT 0",
        ]
        for migration in migrations:
            try:
                conn.execute(text(migration))
                conn.commit()
            except Exception:
                # Column already exists
                pass
