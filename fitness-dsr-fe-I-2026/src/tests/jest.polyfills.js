const { TextEncoder, TextDecoder } = require('node:util')

global.TextEncoder = TextEncoder
global.TextDecoder = TextDecoder

if (!global.crypto) {
  global.crypto = {}
}
if (typeof global.crypto.randomUUID !== 'function') {
  global.crypto.randomUUID = () => '00000000-0000-4000-8000-000000000000'
}

if (typeof global.fetch !== 'function') {
  global.fetch = () => Promise.reject(new Error('fetch is not mocked'))
}
