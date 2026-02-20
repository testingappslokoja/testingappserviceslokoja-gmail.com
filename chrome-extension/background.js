// Background script for Video Text Capture extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('Video Text Capture extension installed');
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'captureFrame') {
    // Capture the current tab's visible rectangle
    chrome.tabs.captureVisibleTab(sender.tab.windowId, {format: 'jpeg', quality: 80}, (dataUrl) => {
      if (dataUrl) {
        sendResponse({image: dataUrl});
      } else {
        sendResponse({error: 'Failed to capture frame'});
      }
    });
    return true; // Keep message channel open for async response
  }
});