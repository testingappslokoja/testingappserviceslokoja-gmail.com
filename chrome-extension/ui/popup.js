document.addEventListener('DOMContentLoaded', function() {
  const captureBtn = document.getElementById('captureBtn');
  const statusDiv = document.getElementById('status');
  
  captureBtn.addEventListener('click', async function() {
    try {
      statusDiv.textContent = 'Capturing...';
      
      // Get the active tab
      const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
      
      // Execute content script to capture text from video
      const result = await chrome.tabs.sendMessage(tab.id, {action: 'captureText'});
      
      if (result && result.text) {
        statusDiv.textContent = 'Success! Text copied.';
        // Copy to clipboard
        navigator.clipboard.writeText(result.text);
      } else {
        statusDiv.textContent = 'No text found.';
      }
    } catch (error) {
      console.error('Error capturing text:', error);
      statusDiv.textContent = 'Error occurred.';
    }
  });
});