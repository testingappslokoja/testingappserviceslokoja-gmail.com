// Video frame capture logic
const captureVideoFrame = () => {
  const video = document.querySelector('video');
  if (!video) return null;

  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  return canvas.toDataURL('image/jpeg');
};

// OCR processing handler
const processWithOCR = async (imageData) => {
  try {
    const response = await fetch('http://localhost:5000/ocr', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ image: imageData })
    });
    return await response.json();
  } catch (error) {
    console.error('OCR Error:', error);
    return null;
  }
};

// Inject UI controls
const injectUI = () => {
  const overlay = document.createElement('div');
  overlay.setAttribute('video-text-overlay', '');
  overlay.style.position = 'fixed';
  overlay.style.top = '20px';
  overlay.style.right = '20px';
  overlay.style.zIndex = '10000';

  const captureBtn = document.createElement('button');
  captureBtn.id = 'capture-text-btn';
  captureBtn.textContent = '📸 Capture Code';
  captureBtn.onclick = async () => {
    const imageData = captureVideoFrame();
    if (!imageData) return;
    
    const result = await processWithOCR(imageData);
    if (result?.text) {
      navigator.clipboard.writeText(result.text);
      
      // Save to file through OCR server
      const timestamp = new Date().toISOString().replace(/[:.]/g,'-');
      const filename = `captured-text/${timestamp}.txt`;
      
      try {
        await fetch('http://localhost:5000/save-text', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({text: result.text, filename: filename})
        });
        alert('Text copied to clipboard and saved!');
      } catch(e) {
        alert('Text copied to clipboard but save failed: ' + e.message);
      }
    }
  };

  overlay.appendChild(captureBtn);
  document.body.appendChild(overlay);
};

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'captureText') {
    const imageData = captureVideoFrame();
    if (!imageData) {
      sendResponse({error: 'No video found'});
      return;
    }
    
    processWithOCR(imageData).then(result => {
      if (result?.text) {
        sendResponse({text: result.text});
      } else {
        sendResponse({error: 'No text found'});
      }
    }).catch(error => {
      sendResponse({error: error.message});
    });
    
    return true; // Keep message channel open for async response
  }
});

// Initialize extension
if (document.readyState === 'complete') {
  injectUI();
} else {
  window.addEventListener('load', injectUI);
}
