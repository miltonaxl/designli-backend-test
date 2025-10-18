// Test setup file
import 'reflect-metadata';

// Mock environment variables for testing
process.env.NODE_ENV = 'test';
process.env.PORT = '3001';
process.env.API_PREFIX = 'api';
process.env.MAX_FILE_SIZE = '10485760';
process.env.MAX_JSON_SIZE = '1048576';
process.env.REQUEST_TIMEOUT = '30000';
process.env.MAX_REDIRECTS = '5';
process.env.USER_AGENT = 'RealChallenge-EmailParser/1.0';

// Global test timeout
jest.setTimeout(30000);
