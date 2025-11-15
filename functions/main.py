"""Firebase Functions entry point for MOE Compliance API"""
import os
import sys

from firebase_functions import https_fn
from firebase_functions.options import set_global_options
from firebase_admin import initialize_app

# Add current directory to path for imports
sys.path.insert(0, os.path.dirname(__file__))

# Initialize Firebase Admin
initialize_app()

# Set global options
set_global_options(
    max_instances=10,
    memory=2048,  # 2GB
    timeout_sec=540  # 9 minutes for AI processing
)

# Import Flask app
from backend_api.app import create_app

app = create_app()

@https_fn.on_request(
    max_instances=5,
    memory=2048,
    timeout_sec=540
)
def moe_compliance_api(req: https_fn.Request) -> https_fn.Response:
    """MOE Compliance API - Analyze MOE regulations with AI"""
    
    # Handle CORS preflight
    if req.method == 'OPTIONS':
        headers = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Max-Age': '3600'
        }
        return https_fn.Response('', status=204, headers=headers)
    
    # Process request with Flask app
    with app.request_context(req.environ):
        response = app.full_dispatch_request()
        
        # Add CORS headers
        response.headers['Access-Control-Allow-Origin'] = '*'
        
        return https_fn.Response(
            response.get_data(),
            status=response.status_code,
            headers=dict(response.headers)
        )