'use strict';
const url = require('url');
const connectLogger = require('connect-logger');

// connect-logger decodes the request path after the response is sent, outside of
// any error handling, so a path it can't decode (such as `/%`) stops the server.
// Answer those requests with a 400 before they reach it. (GHSA-89w7-5q45-r53w)
module.exports = function safeLogger(options) {
  const log = connectLogger(options);

  return function liteServerLogger(req, res, next) {
    try {
      decodeURI(url.parse(req.url).pathname);
    } catch (err) {
      res.statusCode = 400;
      res.end('Bad Request');

      return;
    }
    log(req, res, next);
  };
};
