import os
from werkzeug.utils import secure_filename
from flask import current_app

def save_uploaded_file(file):
    filename = secure_filename(file.filename)
    upload_folder = current_app.config['UPLOAD_FOLDER']
    os.makedirs(upload_folder, exist_ok=True)
    file_path = os.path.join(upload_folder, filename)
    file.save(file_path)
    return file_path
