# Security

FORGE runs only on your own computer. Progress stays in local storage, and
there is no FORGE server or account.

## How the local API is protected

The app starts a small local server on `127.0.0.1` for C++ compilation and the
optional AI explainer.

- It accepts only loopback `Host` headers and same-origin requests. Other web
  pages cannot call it from your browser.
- `POST` requests must use `Content-Type: application/json`, which forces a
  browser preflight. The server never sends CORS allow headers.
- The built app sends a strict Content Security Policy and refuses framing.
- The desktop window cannot navigate away from the app origin, opens outside
  links in the system browser, denies permission requests, and runs with
  `contextIsolation`, `sandbox` and no Node integration.
- Compiler and program processes get a minimal environment (no API keys), a
  fresh temporary folder, a time limit, an output cap and a memory cap on Linux.
- AI keys stay in `.env.local` on the server side and are never sent to the
  browser. `.env.local` is ignored by git.

## Known limits

- The local C++ runner is not a hardened sandbox. It is meant for running your
  own code on your own machine. It has no container or seccomp isolation, and
  Windows has no memory limit. Do not expose it to a network.
- The AI explainer sends your selected code, program and task text to the
  provider you configure, only when you ask a question.
- Builds are not code-signed yet, so macOS Gatekeeper and Windows SmartScreen
  show a warning when you first open the app.

## Report a problem

Open a private security advisory on the GitHub repository, or contact the
maintainer directly. Please do not open a public issue for a security bug.
