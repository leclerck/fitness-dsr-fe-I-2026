const { TextEncoder, TextDecoder } = require('node:util')
const { ReadableStream, TransformStream, WritableStream } = require('node:stream/web')
const { Blob, File } = require('node:buffer')
const { MessageChannel, MessagePort, BroadcastChannel } = require('node:worker_threads')

Object.assign(globalThis, {
  TextEncoder,
  TextDecoder,
  ReadableStream,
  TransformStream,
  WritableStream,
  Blob,
  File,
  MessageChannel,
  MessagePort,
  BroadcastChannel,
})

const { fetch, Headers, Request, Response, FormData } = require('undici')

function toAbsoluteUrl(input) {
  if (typeof input === 'string' && input.startsWith('/')) {
    return `http://localhost${input}`
  }
  if (input instanceof URL) return input
  if (typeof Request !== 'undefined' && input instanceof Request) {
    const url = input.url
    if (url.startsWith('/')) {
      return new Request(`http://localhost${url}`, input)
    }
  }
  return input
}

const absoluteFetch = (input, init) => fetch(toAbsoluteUrl(input), init)

Object.assign(globalThis, {
  fetch: absoluteFetch,
  Headers,
  Request,
  Response,
  FormData,
})

if (!globalThis.crypto) {
  globalThis.crypto = {}
}
if (typeof globalThis.crypto.randomUUID !== 'function') {
  globalThis.crypto.randomUUID = () => '00000000-0000-4000-8000-000000000000'
}
