from flask import Flask
from flask_cors import CORS

def create_app():
    app = Flask(__name__)
    CORS(app)  # Accept access from frontend
    app.config['UPLOAD_FOLDER'] = "uploads"

    from .routes import bp as routes_bp
    app.register_blueprint(routes_bp, url_prefix="/api")

    return app
