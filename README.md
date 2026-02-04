# HR Integration Platform (Workday-style) 🔧

A compact, backend-only Node.js + Express integration sandbox that models real-world HR integration concepts: inbound/outbound APIs, data transformation, structured logging, REST + SOAP (XML) handling, and mock systems (Hiring, Workday Hub, Payroll). This repository is ideal as an interview project, prototype, or integration testbed.

---

## Table of Contents
- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Inbound & Outbound Integrations](#inbound--outbound-integrations)
- [Mock Systems](#mock-systems)
- [REST vs SOAP (XML) Usage](#rest-vs-soap-xml-usage)
- [Error Handling & Logging](#error-handling--logging)
- [How to Run Locally](#how-to-run-locally)
- [API Endpoints](#api-endpoints)
- [Interview Explanation](#interview-explanation)
- [Contributing & Next Steps](#contributing--next-steps)

---

## Overview
- **Stack:** Node.js + Express (backend only)
- **Transports:** REST (JSON) and simulated SOAP (XML)
- **Utilities:** `utils/logger.js`, `utils/validator.js`, `utils/dataMapper.js`
- **Purpose:** Demonstrate integration patterns (validation, transformation, routing, retries, observability) and provide deterministic mock endpoints for testing.


## Key Features
- REST JSON APIs and SOAP-like XML endpoints
- Modular handlers for inbound/outbound flows
- Mock systems for deterministic integration testing
- Structured logging persisted to `logs/`
- Simple retry/backoff and DLQ-style logging for unrecoverable messages


## Architecture
- `server.js` — App entry point and route wiring
- `inbound/` — e.g., `hiringToWorkday.js` handles incoming hiring events and forwards to Workday-style endpoints
- `outbound/` — e.g., `workdayToPayroll.js` maps Workday events to payroll payloads
- `mock-systems/` — simulators for Hiring System, Workday Hub (simulated), and Payroll
- `utils/` — `logger`, `validator`, `dataMapper` provide cross-cutting concerns

> The code is organized for separation of concerns — adding a connector requires a handler + mapping rules.


## Inbound & Outbound Integrations
- **Inbound:** External systems POST events (JSON or XML) → `validator` → `dataMapper` → forward to Workday-styled endpoint.
- **Outbound:** Platform consumes Workday events → map to payroll contract → POST to payroll mock system.
- Supports synchronous request/response and simulated asynchronous behaviors (delays, retries, transient error handling).


## Mock Systems
- `mock-systems/hiring-system.js` — simulates a hiring system that generates/forwards new-hire events
- `mock-systems/payroll-system.js` — accepts payroll payloads and simulates success, validation errors, and server errors
- Use these mocks for testing idempotency, retries, SOAP Faults, and timeout handling


## REST vs SOAP (XML) Usage
- **REST (JSON):** Primary transport for modern integrations (`Content-Type: application/json`).
- **SOAP simulation (XML):** Endpoints accept `application/xml` SOAP-like envelopes and respond with XML envelopes or SOAP Faults to demonstrate legacy compatibility.

Example SOAP request:

```xml
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
  <soapenv:Header/>
  <soapenv:Body>
    <CreateWorkerRequest>
      <Person>
        <FirstName>Jane</FirstName>
        <LastName>Doe</LastName>
      </Person>
    </CreateWorkerRequest>
  </soapenv:Body>
</soapenv:Envelope>
```

SOAP Fault example:

```xml
<soapenv:Fault>
  <faultcode>soap:Client</faultcode>
  <faultstring>Validation failed: missing employeeId</faultstring>
</soapenv:Fault>
```


## Error Handling & Logging
- **Validation errors:** return 4xx and are logged with context
- **Mapping errors:** throw descriptive exceptions, captured in logs
- **Transient errors:** basic retry with exponential backoff; configurable retry limits
- **Unrecoverable messages:** recorded to logs (DLQ-style) for manual inspection
- **Logging:** `utils/logger.js` produces structured logs (timestamp, requestId, level, message, context) suitable for analysis


## How to Run Locally ✅
1. Clone the repository:
```bash
git clone <repo-url>
cd "HR Integration Platform using Workday APIs"
```
2. Install dependencies:
```bash
npm install
```
3. Environment (optional `.env`):
- `PORT` (default 3000)
- `NODE_ENV` (development)
4. Start the app:
```bash
npm start
# or for development
npm run dev
```
5. Use Postman / curl / SOAP UI to interact with endpoints. Inspect `logs/` to view recorded messages.

Quick curl examples:
- REST new-hire

```bash
curl -X POST http://localhost:3000/api/inbound/hiring \
  -H "Content-Type: application/json" \
  -d '{"employee":{"firstName":"Jane","lastName":"Doe","email":"jane@example.com"}}'
```

- SOAP request

```bash
curl -X POST http://localhost:3000/api/inbound/soap/workday \
  -H "Content-Type: application/xml" \
  --data-binary @createWorker.xml
```


## API Endpoints
| Path | Method | Description | Content-Type |
|---|---:|---|---|
| `/api/inbound/hiring` | POST | Receive hiring events (JSON) | `application/json` |
| `/api/inbound/soap/workday` | POST | Accept Workday-style SOAP (XML) | `application/xml` |
| `/api/outbound/workday-to-payroll` | POST | Send mapped payroll payloads | `application/json` |
| `/mock/hiring` | POST | Mock hiring source (generate events) | `application/json` |
| `/mock/payroll` | POST | Mock payroll receiver (simulate outcomes) | `application/json` |

Responses for REST endpoints are structured JSON. SOAP endpoints return XML envelopes.


## Interview Explanation 💡
- **Elevator pitch:** A Node.js integration sandbox demonstrating end-to-end HR integration flows (REST & SOAP), validation, mapping, retries, and observability — modeled after Workday-style patterns.
- **Design highlights:** modular handlers and mappers, deterministic mock systems for testing, and simple resilience patterns (retry, DLQ-style logging).
- **Production considerations:** add auth (mTLS/OAuth), queueing (Kafka/SQS), idempotency keys, schema registry, monitoring, and rate limiting.
- **Common interview Q&A:**
  - Q: "How to add a third-party queue?" A: "Insert a persistent queue between handlers and consumers, add broker-backed consumers, make mappers idempotent, and introduce backpressure controls."


## Contributing & Next Steps
- Add unit tests (mappers, validators) and integration tests against `mock-systems/`.
- Consider adding: Postman collection, CI (GitHub Actions), performance tests, and an ADR for design decisions.


---

If you'd like, I can also add a ready-to-import Postman collection, example unit tests for `utils/dataMapper.js`, or a short `CONTRIBUTING.md` and `.env.example`.

---

© Built as an interview-ready integration demo. Feel free to adapt for production by adding authentication, queuing, monitoring, and deployment automation.