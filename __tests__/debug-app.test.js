// Debug test to understand the App() call issue
describe('Debug App() call', () => {
  test('should call App() when requiring app.js', () => {
    console.log('Starting debug test...');

    // Set up mock
    const mockApp = jest.fn();
    global.App = mockApp;

    console.log('Mock App set up:', typeof global.App);

    // Clear require cache
    const appPath = require.resolve('../app.js');
    delete require.cache[appPath];

    // Try to require the app.js file
    console.log('About to require app.js...');
    require('../app.js');

    console.log('App.js required');
    console.log('Mock App called times:', mockApp.mock.calls.length);
    console.log('Mock App calls:', mockApp.mock.calls);
    
    expect(mockApp).toHaveBeenCalledTimes(1);
  });
});