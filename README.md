# Payment Gateway

A payment flow built with Next.js 16, TypeScript, and Zustand. It covers the full lifecycle from form entry through processing, success/failure screens, retry logic, and persisted transaction history.

## Getting Started

You'll need Node.js 18 or higher.

```bash
git clone https://github.com/your-username/solulab-paymentgateway.git
cd solulab-paymentgateway
npm install
```

Copy the environment template and fill in an encryption key:

```bash
cp .env.example .env.local
# Generate a fresh 32-byte key and paste it into both variables:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

```bash
npm run dev
```

The app runs at `http://localhost:3000`. The mock API endpoint lives at `/api/pay` and is handled entirely within the Next.js app, so no separate server is needed.

## Project Structure

```
src/
  app/
    api/pay/route.ts       # Mock gateway route handler
    payment/page.tsx       # Standalone payment page
    layout.tsx
    page.tsx               # Checkout/landing page
  components/
    CardInput.tsx          # Card form with live validation
    StatusScreen.tsx       # Processing, success, failed, timeout states
    TransactionHistory.tsx # Persisted history list and detail view
    PaymentGatewayContent.tsx
    PaymentGatewayModal.tsx
    CheckoutPage.tsx
  hooks/
    usePaymentForm.ts      # Form state, validation, and blur tracking
    usePaymentTimer.ts     # Auto-close timer on success
    useCart.ts             # Cart state management
    useMediaQuery.ts       # Responsive breakpoint helper
  store/
    usePaymentStore.ts     # Zustand store for payment lifecycle and history
  utils/
    validation.ts          # Field validators (name, card, expiry, CVV, amount)
    cardUtils.ts           # Card type detection, formatting, Luhn check
    stringUtils.ts         # Currency formatting helpers
    api.ts                 # submitPayment function
    crypto.ts              # AES-256-GCM encrypt/decrypt (Web Crypto API — browser only)
    serverCrypto.ts        # AES-256-GCM decrypt (Node crypto module — server only)
  lib/
    apiClient.ts           # Axios singleton with 6s timeout + payload encryption interceptor
  interfaces/
    index.ts               # All shared interfaces (PaymentPayload, Transaction, etc.)
  types/
    index.ts               # PaymentStatus, CardType, Currency union types
```

## Project Screenshots

### Checkout Page
![alt text](screens/image.png)

### Payment Modal
![alt text](screens/image-1.png)

### Error State
![alt text](screens/image-2.png)

### Input Filled State
![alt text](screens/image-3.png)

### Payment Pending State
![alt text](screens/image-4.png)

### Payment Success State
![alt text](screens/image-5.png)

### Payment Failed State
![alt text](screens/image-6.png)

### Encrypted Payload
![alt text](screens/image-7.png)

### Transaction History
![alt text](screens/image-8.png)

## Payload Encryption

Every payment request is encrypted end-to-end between the browser and the Next.js API route using **AES-256-GCM**. No card details or amounts travel over the wire in plaintext.

### Algorithm

| Property | Value |
|---|---|
| Cipher | AES-256-GCM |
| Key length | 256 bits (32 bytes, expressed as a 64-char hex string) |
| IV length | 96 bits (12 bytes, randomly generated per request) |
| Auth tag | 128 bits (16 bytes, appended by GCM) |
| Wire format | Base64-encoded JSON `{ iv, ciphertext, tag }` wrapped in `{ encrypted: "..." }` |

GCM mode provides both confidentiality and integrity. Any tampering with the ciphertext causes decryption to throw before the payload is ever used.

### Key management

The symmetric key is loaded from environment variables:

| Variable | Used by |
|---|---|
| `NEXT_PUBLIC_PAYLOAD_ENCRYPTION_KEY` | Browser (`src/utils/crypto.ts` — Web Crypto API) |
| `PAYLOAD_ENCRYPTION_KEY` | Server (`src/utils/serverCrypto.ts` — Node `crypto`) |

Both variables must contain the same 64-character hex string. See `.env.example` for the template. Generate a fresh key with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> **Note:** Exposing a symmetric key via `NEXT_PUBLIC_*` is acceptable in this project because the API route is a mock within the same Next.js process. In a real production system the client would use asymmetric encryption (e.g. RSA-OAEP with a server-owned public key) or delegate card tokenisation to a PCI-compliant SDK such as Stripe.js, so the server's private key never leaves the server.

### Request flow

```
Browser                                  Next.js /api/pay
───────                                  ────────────────
PaymentPayload (plain object)
  │
  ▼
encryptPayload()          ←── AES-256-GCM, random IV per request
  │
  ▼
POST /api/pay
  Body: { encrypted: "<base64>" }
  Header: X-Encrypted-Payload: 1
                                ──────────────────────────────▶
                                         decryptPayloadServer()
                                           │
                                           ▼
                                         PaymentPayload (restored)
                                           │
                                           ▼
                                         gateway simulation logic
                                           │
                                           ▼
  ◀──────────────────────────────── Response.json({ success, transactionId, message })
```

### Implementation files

- **`src/utils/crypto.ts`** — `encryptPayload(data)` uses `SubtleCrypto` (Web Crypto API). Runs in the browser only; zero server-side imports.
- **`src/utils/serverCrypto.ts`** — `decryptPayloadServer(encoded)` uses Node's `createDecipheriv`. Imported only inside the API route; never bundled into the client.
- **`src/lib/apiClient.ts`** — The Axios request interceptor calls `encryptPayload` automatically for every `POST`, `PUT`, and `PATCH` request and sets the `X-Encrypted-Payload: 1` header.
- **`src/app/api/pay/route.ts`** — Reads the header, calls `decryptPayloadServer`, and works with the restored `PaymentPayload`.

---

## How Each Requirement Was Addressed

### Payment Form

The form collects cardholder name, card number, expiry date (MM/YY), CVV, and amount. Validation is field-level and runs on both `onChange` and `onBlur`. Each field tracks its own "touched" state so errors only appear after the user has interacted with that specific field, not all at once on submit. The submit button stays disabled until every field passes validation.

### Card Handling

Card number input auto-formats with spaces every 4 digits as the user types. Card type (Visa, Mastercard, Amex, RuPay) is detected from the leading digits using pattern matching in `cardUtils.ts`, and a badge updates live on the form and card preview. Expiry validation rejects any month/year combination in the past. CVV accepts 3 digits for standard cards and 4 for Amex, enforced dynamically once the card type is known. The amount field includes a currency selector with INR and USD, which also affects how the amount is displayed in history and status screens.

Card numbers are validated using the Luhn algorithm before the form is considered valid.

### Card Preview

A live card preview renders below the form fields and updates in real time as the user types. It shows the card number with spaces, the cardholder name, and the expiry date in a card-style layout. The card icon changes with the detected card type.

### Payment Lifecycle

The Zustand store manages five states: `idle`, `processing`, `success`, `failed`, and `timeout`. On submit, the UI transitions to `processing` for a fixed 2-second delay (to give the user visual feedback) before the API response resolves. Each state renders a distinct screen via `StatusScreen.tsx`.

### Gateway Simulation

The route handler at `src/app/api/pay/route.ts` randomises outcomes server-side:
- 60% success
- 25% failure with a reason string (e.g. "Insufficient funds", "Card declined by issuer")
- 15% delayed response that sleeps for 8 seconds to trigger the frontend timeout

The frontend uses an Axios instance with a 6-second timeout configured in `lib/apiClient.ts`. When Axios times out, it throws an `ECONNABORTED` error, which `utils/api.ts` catches and rethrows as a `TIMEOUT` error. The store then records the transaction with a `timeout` status.

### Failure Handling and Retry Logic

On a failed or timed-out payment, the status screen shows a retry button with the current attempt count (e.g. "Attempt 2 of 3"). Retries are capped at 3 attempts. After the third failure the retry button is disabled and a final message is shown. Each retry reuses the same `transactionId` generated at the start of the first attempt, so the history entry is updated in place rather than duplicated.

### Transaction History

Transaction history is stored in `localStorage` under a fixed key and loaded back into the Zustand store on mount. Each entry records the transaction ID, amount, currency, status, cardholder name, last four digits, card type, timestamp, and total attempts. Clicking any row in the history list opens a detail view.

### Idempotency

`crypto.randomUUID()` generates the transaction ID once before the first attempt. That same ID is passed in every request for the same payment, including retries, so the backend can identify duplicates and the history stays consistent.

### State Management

Zustand was chosen over Redux Toolkit for this project. The payment flow has a relatively flat state shape, and Zustand avoids the boilerplate of actions/reducers while still giving a central store that any component can subscribe to. The store holds the payment status, current transaction ID, attempt count, result message, transaction history, and the currently selected transaction for the detail view. Local `useState` is used only for form field values inside `usePaymentForm.ts`, which is appropriate since form state is purely local.

### TypeScript

All interfaces and types are defined in `src/interfaces/index.ts` and `src/types/index.ts`. These include `PaymentPayload`, `Transaction`, `PaymentStore`, `PaymentStatus`, `CardType`, `Currency`, and all component prop types. The `any` type is avoided throughout, with the exception of one Axios error catch path in `utils/api.ts` where the error shape cannot be narrowed without a type guard.

### Error Handling

Network errors and API-returned failures are handled separately. If the request never completes (timeout or no connection), the error is surfaced as "Payment request timed out. Please try again." or "A network error occurred. Please check your connection." If the server returns a failure response, the `message` field from the response is shown directly. Raw error objects are never exposed to the UI.

### Responsiveness and Accessibility

The layout is tested at 375px (mobile) and 1280px (desktop). All form inputs have explicit `<label>` elements. Error messages use `aria-describedby` to associate them with their corresponding inputs. Focus is managed after state transitions so the user is not left with a lost focus position after a result is shown. The submit button carries `aria-disabled` while validation is pending.

### Double Submission Prevention

The submit button is disabled immediately when the store transitions to `processing`, and re-enabled only when the status moves to a terminal state. The Zustand store is the single source of truth for this flag, so it cannot be bypassed by fast repeated clicks.

## Assumptions

- The mock gateway at `/api/pay` is intentionally stateless. In a real integration, the backend would persist transaction state and enforce idempotency server-side using the transaction ID. Here, idempotency is handled client-side only.
- The 15% timeout scenario intentionally delays the server response to 8 seconds, which is longer than the frontend's 6-second timeout. The client cancels the request first, which is the intended behaviour. The server-side delay still runs to completion on the server.
- Currency formatting uses the browser's `Intl.NumberFormat` API. INR amounts are formatted in the Indian numbering system (lakhs/crores).
- Card type detection covers Visa, Mastercard, Amex, and RuPay based on standard IIN ranges. Other card types fall back to `unknown`.
- The maximum retry count (3) and the processing delay (2 seconds) are hardcoded constants in the store. In production these would come from configuration.
- localStorage is used for history persistence because no authentication or server-side session is in scope. This means history is device-specific and not shared across browsers or incognito sessions.

## What I Would Improve Given More Time

**Testing.** Right now there are no automated tests. The validation functions in `utils/validation.ts` and the Luhn check in `utils/cardUtils.ts` are pure functions that would be straightforward to cover with unit tests. The store's `processPayment` and `retryPayment` actions could be tested by injecting a mock `apiSubmit` function. End-to-end tests with Playwright would also be valuable for the full retry flow.

**Real AbortController integration.** The timeout is currently handled by Axios's built-in `timeout` option, which internally uses `setTimeout`. The spec asks for `AbortController` with a 6-second signal. These are functionally equivalent in this context, but using `AbortController` directly (passing `signal` to the fetch API) would be more aligned with the web platform standard and would work with streaming responses in the future.

**Server-side idempotency.** Passing the transaction ID to the server is done, but the mock server does not actually use it. In a real system, the server would store processed transaction IDs and return the cached result for duplicates instead of re-running the payment logic.

**Better error classification.** Right now there are two error types: timeout and network error. A real payment system would have a much richer set of decline codes and would map them to user-friendly messages stored in a lookup table.

**Authentication and PCI scope.** Card payloads are now encrypted with AES-256-GCM before leaving the browser (see the *Payload Encryption* section above), so card details no longer travel in plaintext. In a production system this would be replaced by client-side tokenisation via a PCI-compliant SDK (like Stripe.js) with asymmetric encryption, so the raw card data never reaches the application server at all.

**Improved history UX.** The transaction history list could support filtering by status, searching by transaction ID, and pagination for long histories. A "clear history" option would also be useful.

**Optimistic UI for retries.** Currently the UI blocks for the full 2-second delay on every retry. A retry could skip the artificial delay or reduce it, since the user already knows they are in a retry flow.

**Persisting form values across reloads.** If the user is mid-form and the page refreshes, all field values are lost. For the amount field specifically, it might be useful to persist the last entered value since it often comes from a product context the user had to navigate to.
