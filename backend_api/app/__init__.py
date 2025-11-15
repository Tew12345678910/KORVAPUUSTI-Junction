from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os

def create_app():
    # Load environment variables from .env.local
    load_dotenv(".env.local")
    
    app = Flask(__name__)
    CORS(app)  # Accept access from frontend
    app.config['UPLOAD_FOLDER'] = "uploads"

    from .routes import bp as routes_bp
    app.register_blueprint(routes_bp, url_prefix="/api")

    return app
