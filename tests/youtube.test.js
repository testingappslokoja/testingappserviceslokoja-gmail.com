const { test, expect } = require('@playwright/test');
const fs = require('fs');

test('Capture text from paused YouTube video', async ({ page }) => {
  // Navigate to target video
  await page.goto('https://www.youtube.com/watch?v=yOjBJ89aeXA');
  
  // Accept cookies if prompted
  try {
    await page.click('button:has-text("Accept all")', { timeout: 5000 });
  } catch (e) {}
  
  // Wait for player to be ready
  await page.waitForSelector('.ytp-play-button');
  
  // Play video and wait 34 seconds
  const playButton = page.locator('.ytp-play-button');
  await playButton.click();
  
  // Wait for video to actually start playing
  await page.waitForFunction(() => {
    const video = document.querySelector('video');
    return video && !video.paused;
  });
  await page.waitForTimeout(34000);
  
  // Pause video
  await page.click('.ytp-play-button');
  
  // Grant clipboard permissions
  await page.context().grantPermissions(['clipboard-read']);
  
  // Use extension to capture text
  await page.click('#capture-text-btn');
  
  // Get text from clipboard with retries
  let capturedText = '';
  for(let i = 0; i < 5; i++) {
    capturedText = await page.evaluate(async () => {
      return navigator.clipboard.readText();
    });
    if(capturedText.length > 10) break;
    await page.waitForTimeout(1000);
  }

  // Save to file with timestamp
  const timestamp = new Date().toISOString().replace(/[:.]/g,'-');
  fs.writeFileSync(`captured-text/${timestamp}.txt`, capturedText);

  // Verify we captured some text
  expect(capturedText.length).toBeGreaterThan(10);
});