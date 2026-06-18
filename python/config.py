import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/college-tracker')
    FLASK_ENV = os.getenv('FLASK_ENV', 'development')
    DEBUG = FLASK_ENV == 'development'
    JSON_SORT_KEYS = False

    # Report settings
    REPORT_FOLDER = os.path.join(os.path.dirname(__file__), 'reports')
    os.makedirs(REPORT_FOLDER, exist_ok=True)
