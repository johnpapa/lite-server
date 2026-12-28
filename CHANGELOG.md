# Change Log

All notable changes to the code will be documented in this file.

## 3.0.0

- **Security:** a request with a path that can't be decoded, such as `/%`, no longer stops the server. It gets a 400 instead ([GHSA-89w7-5q45-r53w](https://github.com/advisories/GHSA-89w7-5q45-r53w), [#82](https://github.com/johnpapa/lite-server/issues/82), [#218](https://github.com/johnpapa/lite-server/issues/218))
- **Breaking:** updated `browser-sync` from 2 to 3, which clears the `npm audit` warnings from its dependencies ([#192](https://github.com/johnpapa/lite-server/issues/192), [#207](https://github.com/johnpapa/lite-server/issues/207)). If you use the `tunnel` option, install `localtunnel` yourself
- `logLevel: 'warn'` no longer prints the config on start ([#124](https://github.com/johnpapa/lite-server/issues/124))
- Added answers to common questions and the project's status to the README
- Replaced `istanbul` with `c8`, updated `mocha`, and removed `yarn.lock` (npm is the package manager)

## 2.6.1

- Fixed npm audit's reported security vulnerabilities
- Fixed npm outdated packages
- Updated to 2.6.1
- Updated default branch to `main`
- update tests to use node 12 and 14

## 2.5.4

- Fixed npm audit's reported security vulnerabilities
  - [audit fixes](https://github.com/johnpapa/lite-server/commit/14f718f204f0305490166ec4e07fda6813996703)
  - [ws](https://github.com/johnpapa/lite-server/commit/7de85f2393ce17f493fc2f375820662cae421526)
  - [js yaml](https://github.com/johnpapa/lite-server/commit/a1f81830069970845dde7a0fbbb3449f1a20afc8)
  - [handlebars](https://github.com/johnpapa/lite-server/commit/b66952cf8911b41a30b0b9626eeb4db793bc813b
  - [moment](https://github.com/johnpapa/lite-server/commit/cdef287b088b3488473cdaf9cfadba2a8d9af935)

## 2.5.3

- Fixed npm audit's reported security vulnerabilities
- Updated `var` to `let` and `const`
- Updated scripts for testing
- Added to Azure DevOps pipelines
