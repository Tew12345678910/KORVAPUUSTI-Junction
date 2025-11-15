"""
Firebase Functions entry point for the MOE compliance checker API.

This wraps the Flask app to run on Google Cloud Functions (Firebase Functions 2nd gen).
"""
import functions_framework
from app import create_app

# Create Flask app
app = create_app()

@functions_framework.http
def moe_compliance_api(request):
    """
    HTTP Cloud Function entry point.
    
    Args:
        request (flask.Request): The request object.
    Returns:
        The response from the Flask app.
    """
    # Handle CORS preflight
    if request.method == 'OPTIONS':
        headers = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            'Access-Control-Max-Age': '3600'
        }
        return ('', 204, headers)
    
    # Process the request with Flask app
    with app.request_context(request.environ):
        response = app.full_dispatch_request()
        
        # Add CORS headers to response
        response.headers['Access-Control-Allow-Origin'] = '*'
        
        return response
