# YouTube Video Text Capture Extension Project

## Project Overview
A Chrome extension that captures text from paused YouTube videos using OCR (Optical Character Recognition) via Tesseract.js. Features include:
- Video frame capture
- OCR processing backend
- Text clipboard copy
- Persistent text file storage

## Key Initial Issues and Solutions

### 1. CORS Configuration
**Problem:**  
Browser blocked requests from Chrome extension to Flask OCR server due to CORS policies

**Solution:**  
```python
# Added CORS configuration in app.py
CORS(app, resources={
    r"/ocr": {
        "origins": ["https://www.youtube.com", "http://localhost:*"],
        "methods": ["POST", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
        "supports_credentials": False
    }
})
```

### 2. Tesseract OCR Installation
**Problem:**  
Tesseract not found in system PATH

**Resolutions:**
- Installed Tesseract using winget
- Added absolute path in Python code:
```python
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
```

### 3. File Saving Mechanism
**Problem:**  
Text persistence failed due to:
- Directory not existing
- Browser security restrictions

**Implementation:**
```python
# File saving endpoint
@app.route('/save-text', methods=['POST'])
def save_text():
    try:
        data = request.json
        os.makedirs(os.path.dirname(data['filename']), exist_ok=True)
        with open(data['filename'], 'w') as f:
            f.write(data['text'])
        return jsonify({'status': 'success'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

## Current Architecture
```mermaid
graph TD
    A[Chrome Extension] -->|Frame Capture| B(OCR Server)
    B -->|Text Extraction| C[Tesseract OCR]
    C --> D[(Text Storage)]
    D --> E[Clipboard]
    D --> F[File System]
```

## Critical File Structure
```
text-capture-extension/
├── chrome-extension/
│   ├── content-script.js    # Video capture logic
│   └── manifest.json        # Extension permissions
├── ocr-server/
│   ├── app.py               # Flask API endpoints
│   └── requirements.txt     # Python dependencies
└── captured-text/           # Saved text files
```

## Installation Guide
1. Install dependencies:
```bash
py -3 -m pip install -r ocr-server/requirements.txt
```

2. Load extension in Chrome:
- Navigate to `chrome://extensions`
- Enable Developer Mode
- Load unpacked `chrome-extension/` folder

3. Start OCR server:
```bash
py -3 ocr-server/app.py
```

**Verification Command:**  
`curl -X POST http://localhost:5000/ocr -H "Content-Type: application/json" -d '{"image":"base64data"}'`