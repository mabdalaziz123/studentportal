import os

class Config:
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5432/studentdb')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
