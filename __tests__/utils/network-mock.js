/**
 * 网络请求Mock工具
 * 模拟网络请求和响应
 */

const mockNetwork = () => {
  // Mock fetch API
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Map(),
      json: () => Promise.resolve({}),
      text: () => Promise.resolve(''),
      blob: () => Promise.resolve(new Blob()),
      arrayBuffer: () => Promise.resolve(new ArrayBuffer(0))
    })
  );
  
  // Mock XMLHttpRequest
  const mockXHR = {
    open: jest.fn(),
    send: jest.fn(),
    setRequestHeader: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    abort: jest.fn(),
    readyState: 4,
    status: 200,
    statusText: 'OK',
    response: '{}',
    responseText: '{}',
    responseType: '',
    timeout: 0,
    withCredentials: false,
    upload: {
      addEventListener: jest.fn(),
      removeEventListener: jest.fn()
    }
  };
  
  global.XMLHttpRequest = jest.fn(() => mockXHR);
  
  return { fetch: global.fetch, XMLHttpRequest: global.XMLHttpRequest };
};

module.exports = {
  mockNetwork
};