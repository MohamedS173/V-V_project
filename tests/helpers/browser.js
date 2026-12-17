const fs = require('fs');
const { chromium } = require('playwright');

async function launchBrowser() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

  const options = { headless: true };
  if (!process.env.CI) {
    if (fs.existsSync(chromePath)) {
      options.executablePath = chromePath;
    } else if (fs.existsSync(edgePath)) {
      options.executablePath = edgePath;
    }
  }
  return chromium.launch(options);
}

module.exports = { launchBrowser };
