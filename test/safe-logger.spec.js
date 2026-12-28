/* global it, describe, beforeEach, afterEach */
'use strict';
const assert = require('assert');
const http = require('http');
const net = require('net');
const sinon = require('sinon');
const safeLogger = require('../lib/safe-logger');

describe('safe-logger', () => {
  let server;
  let port;

  beforeEach(done => {
    sinon.stub(console, 'log');
    const middleware = safeLogger({ format: '%status %method %url' });
    server = http.createServer((req, res) => {
      middleware(req, res, () => res.end('ok'));
    });
    server.listen(0, '127.0.0.1', () => {
      port = server.address().port;
      done();
    });
  });

  afterEach(done => {
    console.log.restore();
    server.close(done);
  });

  // A raw socket, because http clients refuse to send some of these paths
  function statusOf(target) {
    return new Promise((resolve, reject) => {
      const socket = net.connect(port, '127.0.0.1', () => {
        socket.write(`GET ${target} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n`);
      });
      let reply = '';
      socket.on('data', data => (reply += data));
      socket.on('end', () => resolve(Number(reply.split(' ')[1])));
      socket.on('error', reject);
    });
  }

  ['/%', '/%80../%80../windows/win.ini', '/%c0%af'].forEach(target => {
    it(`should answer 400 and keep running for ${target}`, async () => {
      assert.strictEqual(await statusOf(target), 400);
      assert.strictEqual(await statusOf('/'), 200);
    });
  });

  ['/', '/caf%C3%A9', '/100%25', '/page?q=%'].forEach(target => {
    it(`should pass ${target} through and log it`, async () => {
      assert.strictEqual(await statusOf(target), 200);
      await new Promise(setImmediate);
      assert.ok(console.log.calledOnce);
    });
  });
});
