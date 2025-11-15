from flask import Flask
from flask_cors import CORS
import os

def create_app():
    app = Flask(__name__)
    CORS(app)  # Accept access from frontend
    
    # Use /tmp for uploads in Cloud Functions (ephemeral storage)
    upload_folder = os.environ.get('UPLOAD_FOLDER', '/tmp/uploads')
    if not os.path.exists(upload_folder):
        os.makedirs(upload_folder, exist_ok=True)
    
    app.config['UPLOAD_FOLDER'] = upload_folder
    app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB max file size

    from .routes import bp as routes_bp
    app.register_blueprint(routes_bp, url_prefix="/api")

    return app
