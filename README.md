# lite-server

Lightweight _development only_ node server that serves a web app, opens it in the browser, refreshes when html or javascript change, injects CSS changes using sockets, and has a fallback page when a route is not found.

[![AI-Ready](https://img.shields.io/badge/AI--Ready-Full-green?logo=githubcopilot)](https://github.com/johnpapa/ai-ready)
[![npm version](https://badge.fury.io/js/lite-server.svg)](https://www.npmjs.com/package/lite-server)
[![CI](https://github.com/johnpapa/lite-server/actions/workflows/ci.yml/badge.svg)](https://github.com/johnpapa/lite-server/actions/workflows/ci.yml)

## Project status

`lite-server` is feature complete and lightly maintained. Serious security fixes may still ship, but no new features are planned and questions may not get an answer. See [Common questions](#common-questions) first.

Starting a new app? Use the dev server that comes with your framework, such as the Angular CLI's `ng serve` or [Vite](https://vite.dev/). They do more than `lite-server` does. `lite-server` still works well for a plain folder of files.

## Why

BrowserSync does most of what we want in a super fast lightweight development server. It serves the static content, detects changes, refreshes the browser, and offers many customizations.

When creating a SPA there are routes that are only known to the browser. For example, `/customer/21` may be a client side route for an Angular app. If this route is entered manually or linked to directly as the entry point of the Angular app (aka a deep link) the static server will receive the request, because Angular is not loaded yet. The server will not find a match for the route and thus return a 404. The desired behavior in this case is to return the `index.html` (or whatever starting page of the app we have defined). BrowserSync does not automatically allow for a fallback page. But it does allow for custom middleware. This is where `lite-server` steps in.

`lite-server` is a simple customized wrapper around BrowserSync to make it easy to serve SPAs.

## Installation and Usage

The recommended installation method is a local NPM install for your project:

```bash
npm install lite-server --save-dev
yarn add lite-server --dev # or yarn
```

...and add a "script" entry within your project's `package.json` file:

```json
# Inside package.json...
  "scripts": {
    "dev": "lite-server"
  },
```

With the above script entry, you can then start `lite-server` via:

```bash
npm run dev
```

Other options for running locally installed NPM binaries is discussed in this Stack Overflow question: [How to use package installed locally in node_modules](http://stackoverflow.com/q/9679932)

### Using on the fly

lite-server can be used with `npx`

```bash
npx lite-server
```

### Global Installation

lite-server can be also installed globally, if preferred:

```bash
npm install --global lite-server

# To run:
lite-server
```

## Custom Configuration

The default behavior serves from the current folder, opens a browser, and applies a HTML5 route fallback to `./index.html`.

lite-server uses [BrowserSync](https://www.browsersync.io/), and allows for configuration overrides via a local `bs-config.json` or `bs-config.js` file in your project.

You can provide custom path to your config file via `-c` or `--config=` run time options:

```bash
lite-server -c configs/my-bs-config.js
```

For example, to change the server port, watched file paths, and base directory for your project, create a `bs-config.json` in your project's folder:

```json
{
  "port": 8000,
  "files": ["./src/**/*.{html,htm,css,js}"],
  "server": { "baseDir": "./src" }
}
```

You can also provide custom path to your base directory `--baseDir=` run time options:

```bash
lite-server --baseDir="dist"
```

A more complicated example with modifications to the server middleware can be done with a `bs-config.js` file, which requires the `module.exports = { ... };` syntax:

```js
module.exports = {
  server: {
    middleware: {
      // overrides the second middleware default with new settings
      1: require('connect-history-api-fallback')({
        index: '/index.html',
        verbose: true,
      }),
    },
  },
};
```

The `bs-config.js` file may also export a function that receives the lite-server Browsersync instance as its only argument. While not required, the return value of this function will be used to extend the default lite-server configuration.

```js
module.exports = function (bs) {
  return {
    server: {
      middleware: {
        // overrides the second middleware default with new settings
        1: require('connect-history-api-fallback')({
          index: '/index.html',
          verbose: true,
        }),
      },
    },
  };
};
```

**NOTE:** Keep in mind that when using middleware overrides the specific middleware module must be installed in your project. For the above example, you'll need to do:

```bash
npm install connect-history-api-fallback --save-dev
```

...otherwise you'll get an error similar to:

```bash
Error: Cannot find module 'connect-history-api-fallback'
```

Another example: To remove one of the [default middlewares](./lib/config-defaults.js), such as `connect-logger`, you can set it's array index to `null`:

```js
module.exports = {
  server: {
    middleware: {
      0: null, // removes default `connect-logger` middleware
    },
  },
};
```

A list of the entire set of BrowserSync options can be found in its docs: <http://www.browsersync.io/docs/options/>

## Testing

When using `lite-server` to run end to end tests, we may not want to log verbosely. We may also want to prevent the browser from opening. These options in the `bs-config.js` will silence all logging from `lite-server`:

```js
  open: false
  logLevel: "silent",
  server: {
    middleware: {
      0: null
    }
  }
```

## Common questions

Put these in `bs-config.js` in your project's folder. They are all [BrowserSync options](https://browsersync.io/docs/options), and you can combine them.

| I want to | Use |
| --- | --- |
| Change the port | `port: 8080` |
| Listen only on this computer | `listen: '127.0.0.1'` |
| Open a page other than the root | `startPath: '/app/'` |
| Serve a second folder | `server: { baseDir: 'src', routes: { '/node_modules': 'node_modules' } }` |
| Serve over HTTPS | `https: true` |
| Stop the browser from opening | `open: false` |
| Inject CSS changes without a reload | `injectChanges: true` |
| Stop logging each request | `server: { middleware: { 0: null } }` |
| Turn off the `index.html` fallback, for a site that isn't a SPA | `server: { middleware: { 1: null } }` |
| List the files in a folder | `server: { directory: true, middleware: { 1: null } }` |

**Send CORS headers.** Set `cors: true`. If the browser sends a preflight `OPTIONS` request, answer it too:

```js
module.exports = {
  cors: true,
  server: {
    middleware: {
      2: (req, res, next) => {
        if (req.method !== 'OPTIONS') {
          return next();
        }
        res.statusCode = 204;
        res.end();
      },
    },
  },
};
```

**Fix "Cannot GET" on a route with a dot in it.** The fallback treats a dot as a file name. Install `connect-history-api-fallback` in your project and turn that rule off:

```js
module.exports = {
  server: {
    middleware: {
      1: require('connect-history-api-fallback')({
        index: '/index.html',
        disableDotRule: true,
        htmlAcceptHeaders: ['text/html'],
      }),
    },
  },
};
```

**Send API calls to another server.** Use `http-proxy-middleware`. Its docs have a [lite-server recipe](https://github.com/chimurai/http-proxy-middleware/blob/master/recipes/servers.md#lite-server).

**Styles or scripts return 404 on a deep link.** Add `<base href="/">` to the `<head>` of your `index.html`, so relative paths start from the root.

## Known Issues

CSS with Angular 2 is embedded thus even though BrowserSync detects the file change to CSS, it does not inject the file via sockets. As a workaround, `injectChanges` defaults to `false`.

## Contributing

1. Fork and clone it
1. Install dependencies: `npm install`
1. Create a feature branch: `git checkout -b new-feature`
1. Commit changes: `git commit -am 'Added a feature'`
1. Run static code analysis and unit tests: `npm test`
1. Push to the remote branch: `git push origin new-feature`
1. Create a new [Pull Request](https://github.com/johnpapa/lite-server/pull/new/main)

## License

Code released under the [MIT license](./LICENSE).
