import os

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import sessionmaker

os.makedirs("data", exist_ok=True)

DATABASE_URL = "sqlite:///./data/attendance.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
# fastapi -----engine----sqlite
"""
with the help of engine only we can connect to fastapi and sqlite database. we can create engine by using create_engine method of sqlalchemy.
need of sessionmaker to create a session for database operations. declarative_base is used to create a base class for our models.
"""
"""
DATABASE_URL = "sqlite:///data/attendance.db"

# Every request gets its own session.----Employee Login,New Session

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()
"""
# create engine then session and then base class for models.
"""
What is an Engine?
    engine is the starting point for any SQLAlchemy application. It manages the connection pool and provides a source of database connections. In this case, it connects to a SQLite database specified by DATABASE_URL.
What is a Session?
    A session is a workspace for your objects. It manages the persistence operations for ORM-mapped objects. In this case, SessionLocal is a factory for creating new Session objects that are bound to the engine.
Why do we need a Base class?
    The Base class is used to create a base class for our models. It provides a foundation for defining the structure of our database tables.
What does DATABASE_URL represent?
    DATABASE_URL represents the URL for the database connection. In this case, it specifies a SQLite database file named attendance.db located in the data directory.
"""
"""
def get_db():
    This function is a dependency that provides a database session to the routes. It creates a new session, yields it for use in the route, and ensures that the session is closed after the request is completed.
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
"""