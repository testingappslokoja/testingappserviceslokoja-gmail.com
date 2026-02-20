from flask import Flask, request, jsonify
from flask_cors import CORS, cross_origin
import pytesseract
import base64
import numpy as np
from PIL import Image
import io
import os

app = Flask(__name__)
# Configure tesseract executable path 
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

CORS(app, resources={
    r"/ocr": {
        "origins": ["https://www.youtube.com", "http://localhost:*"],
        "methods": ["POST", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
        "expose_headers": ["Content-Type"],
        "supports_credentials": False,
        "max_age": 600
    }
})

@app.route('/', methods=['GET'])
def health_check():
    return jsonify({'status': 'active', 'ocr_endpoint': '/ocr'})

@app.route('/save-text', methods=['POST'])
def save_text():
    try:
        data = request.json
        text = data.get('text')
        filename = data.get('filename')
        
        os.makedirs(os.path.dirname(filename), exist_ok=True)
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(text)
            
        return jsonify({'status': 'success', 'file': filename})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/ocr', methods=['POST', 'OPTIONS'])
@cross_origin(supports_credentials=True)
def process_image():
    try:
        data = request.json
        image_data = data.get('image')
        if not image_data:
            return jsonify({'error': 'No image data provided'}), 400

        # Remove data URL prefix if present
        if image_data.startswith('data:image'):
            header, image_data = image_data.split(',', 1)
        
        # Decode base64 image
        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes))
        
        # Convert to RGB if necessary
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Extract text using pytesseract
        text = pytesseract.image_to_string(image)
        
        return jsonify({'text': text.strip()})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)
