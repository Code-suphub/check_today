// Simple debug test to understand the App() call issue
console.log('Starting debug...');

// Set up mock
let appCalled = false;
let appConfig = null;

const mockApp = (config) => {
  appCalled = true;
  appConfig = config;
  console.log('App() called with config:', config);
};

global.App = mockApp;

console.log('Mock App set up:', typeof global.App);

// Clear require cache
const appPath = require.resolve('./app.js');
console.log('App path:', appPath);
delete require.cache[appPath];

// Try to require the app.js file
console.log('About to require app.js...');
require('./app.js');

console.log('App.js required');
console.log('App called:', appCalled);

if (appCalled) {
  console.log('SUCCESS: App() was called');
  console.log('App config keys:', Object.keys(appConfig));
  console.log('Has onLaunch:', typeof appConfig.onLaunch);
  console.log('Has globalData:', typeof appConfig.globalData);
} else {
  console.log('FAILURE: App() was not called');
  console.log('Global App:', global.App);
  console.log('Global App type:', typeof global.App);
}