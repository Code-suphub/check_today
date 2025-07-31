// Debug test to understand the App() call issue
console.log('Starting debug test...');

// Set up mock
const mockApp = jest.fn();
global.App = mockApp;

console.log('Mock App set up:', typeof global.App);

// Try to require the app.js file
console.log('About to require app.js...');
require('./app.js');

console.log('App.js required');
console.log('Mock App called times:', mockApp.mock.calls.length);
console.log('Mock App calls:', mockApp.mock.calls);