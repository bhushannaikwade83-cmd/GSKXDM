# 🔄 Retry & Cooldown Strategy Guide

## Overview

The authentication system now includes intelligent retry logic and cooldown management to handle errors gracefully without overwhelming the user or server.

---

## Key Features

### 1️⃣ Automatic Retry on Transient Errors
- **Network errors** (timeout, connection refused)
- **RLS policy violations** (temporary issues)
- **Rate limits** (429, 503, 502, 504)
- **Retries:** 3 attempts with exponential backoff
- **Backoff:** 2s → 4s → 8s delays between attempts

### 2️⃣ Cooldown Period After Failed Sign Up
- **Duration:** 60 seconds
- **Applied to:** Email + Company combination
- **Prevents:** Rapid retry spam after initial failure
- **User sees:** "Please wait 45s before trying again"

### 3️⃣ Smart Error Classification
- ✅ **Retryable:** Network, timeout, RLS, rate limit errors
- ❌ **Non-retryable:** Invalid email, wrong password, account exists
- 🔄 **Auto-retry:** Transient errors automatically retry without user action

### 4️⃣ User-Friendly Messages
- Real-time countdown timer
- Clear instructions
- Disabled submit button during cooldown
- Orange warning banner (not red error)

---

## How It Works

### Sign Up Flow with Retry/Cooldown

```
User clicks "Create Account"
       ↓
[Cooldown Check] → On cooldown? Show warning
       ↓
[Auth Sign Up] → Failed? Try retry strategy
       ↓ (Attempt 1)
[Wait 2s] → Retry
       ↓ (Attempt 2)
[Wait 4s] → Retry
       ↓ (Attempt 3)
[Wait 8s] → Last attempt
       ↓
[Profile Save] → Failed? Retry separately
       ↓
[Start Cooldown 60s] → If overall failure
       ↓
User sees: "Please wait 45s before trying again"
Button disabled ✋
Timer counts down...
```

---

## Code Examples

### 1. Retry Strategy (Automatic)

```javascript
import { executeWithRetry } from './lib/retryStrategy'

const result = await executeWithRetry(
  async () => {
    return await someAsyncOperation()
  },
  'Operation Name',
  {
    maxAttempts: 3,
    initialDelayMs: 2000,
    backoffMultiplier: 2
  }
)

if (result.success) {
  console.log('✅ Success:', result.data)
} else {
  console.log('❌ Failed:', result.error)
  console.log('Attempts:', result.attempt)
}
```

### 2. Cooldown Manager (Manual Control)

```javascript
import { cooldownManager } from './lib/retryStrategy'

// Check if on cooldown
const status = cooldownManager.check('signup_gsk_user@email.com')

if (status.isOnCooldown) {
  console.log(`⏱️ Wait ${status.remainingSeconds}s`)
}

// Start cooldown (60 seconds)
cooldownManager.start('signup_gsk_user@email.com', 60)

// Clear cooldown manually
cooldownManager.clear('signup_gsk_user@email.com')

// Get all active cooldowns
const allCooldowns = cooldownManager.getAll()
```

### 3. In Login Component

```javascript
import { useEffect, useState } from 'react'
import { cooldownManager } from '../lib/retryStrategy'

function Login() {
  const [cooldownRemaining, setCooldownRemaining] = useState(null)

  // Monitor cooldown
  useEffect(() => {
    if (!email || !isSignUp) return

    const cooldownKey = `signup_${selectedCompany}_${email}`
    const cooldownStatus = cooldownManager.check(cooldownKey)

    if (cooldownStatus.isOnCooldown) {
      const interval = setInterval(() => {
        const updated = cooldownManager.check(cooldownKey)
        if (updated.isOnCooldown) {
          setCooldownRemaining(updated.remainingSeconds)
        } else {
          setCooldownRemaining(null)
        }
      }, 1000)

      return () => clearInterval(interval)
    }
  }, [email, isSignUp])

  return (
    <>
      {cooldownRemaining && (
        <div className="warning-message">
          ⏱️ Please wait {cooldownRemaining}s before trying again
        </div>
      )}

      <button disabled={cooldownRemaining}>
        Create Account
      </button>
    </>
  )
}
```

---

## Retry Configuration

### Default Settings

```javascript
{
  maxAttempts: 3,
  initialDelayMs: 2000,    // First retry after 2s
  maxDelayMs: 30000,       // Cap at 30s
  backoffMultiplier: 2     // Double delay each time
}
```

### Delay Progression

| Attempt | Delay | Cumulative |
|---------|-------|-----------|
| 1 | — | — |
| 2 | 2s | 2s |
| 3 | 4s | 6s |
| 4 | 8s | 14s |

### Customize

```javascript
const result = await executeWithRetry(fn, 'My Op', {
  maxAttempts: 5,           // Try 5 times
  initialDelayMs: 1000,     // Start with 1s
  maxDelayMs: 60000,        // Cap at 60s
  backoffMultiplier: 1.5    // Slower backoff
})
```

---

## Error Handling

### Retryable Errors

These automatically retry:

```
- "network error"
- "timeout"
- "ECONNREFUSED" 
- "ECONNRESET"
- "ETIMEDOUT"
- "row-level security"
- "violates row-level security"
- "429" (Too Many Requests)
- "503" (Service Unavailable)
- "502" (Bad Gateway)
- "504" (Gateway Timeout)
```

### Non-Retryable Errors

These fail immediately (no retry):

```
- "Invalid email"
- "Password too weak"
- "User already exists"
- "Invalid company"
- "Unauthorized" (auth failure)
```

### Determine if Retryable

```javascript
import { retryStrategy } from './lib/retryStrategy'

const error = new Error('Connection timeout')
if (retryStrategy.isRetryable(error)) {
  console.log('✅ Will retry automatically')
} else {
  console.log('❌ Non-retryable error')
}
```

---

## Console Output

### Successful Sign Up (After Retry)

```
🔄 GSK SignUp - Attempt 1/3
⚠️ GSK SignUp failed on attempt 1: RLS policy error
⏳ Retrying in 2 seconds... (2 attempts left)
🔄 GSK SignUp - Attempt 2/3
⚠️ GSK SignUp failed on attempt 2: RLS policy error
⏳ Retrying in 4 seconds... (1 attempts left)
🔄 GSK SignUp - Attempt 3/3
✅ GSK SignUp succeeded on attempt 3
💾 Saving user profile to database...
🔄 GSK Profile Save - Attempt 1/3
✅ GSK Profile Save succeeded on attempt 1
✅ User profile saved to database with company: GSK Core Tech LLP
✅ GSK Account Created
```

### Failed Sign Up (Starts Cooldown)

```
🔄 GSK SignUp - Attempt 1/3
⚠️ GSK SignUp failed on attempt 1: RLS policy error
⏳ Retrying in 2 seconds... (2 attempts left)
... (2 more attempts fail)
❌ GSK SignUp failed (not retryable or out of attempts): RLS policy error
⏱️ Cooldown started for "signup_gsk_user@email.com" (60s)
```

### User Tries During Cooldown

```
⏱️ GSK Sign Up on cooldown for user@email.com. Retry in 45s
```

---

## UI States

### 1. Normal State
```
[Email field]
[Password field]
[✅ Create Account] → Clickable
```

### 2. Retrying (Automatic)
```
[Email field]
[Password field]
[⏳ Creating Account...] → Disabled, spinner
```

### 3. Failed - On Cooldown
```
[Email field]
[Password field]
[⏱️ Please wait 45s before trying again] ← Warning banner
[❌ Create Account] → Disabled
```

### 4. Cooldown Countdown
```
[Email field]
[Password field]
[⏱️ Please wait 42s before trying again] ← Updates every second
[❌ Create Account] → Still disabled
```

### 5. Cooldown Expired
```
[Email field]
[Password field]
[✅ Create Account] → Enabled again
```

---

## Best Practices

### 1. ✅ DO: Check Cooldown Before Retrying
```javascript
const status = cooldownManager.check(key)
if (status.isOnCooldown) {
  return { error: 'Please wait before trying again' }
}
```

### 2. ✅ DO: Separate Retry Logic by Operation
```javascript
// Auth and profile have independent retry attempts
const authResult = await executeWithRetry(authFn, 'Auth')
const profileResult = await executeWithRetry(profileFn, 'Profile')
```

### 3. ✅ DO: Use Exponential Backoff
```javascript
// Delays grow: 2s → 4s → 8s (not 2s → 2s → 2s)
backoffMultiplier: 2
```

### 4. ❌ DON'T: Retry Non-Retryable Errors
```javascript
// Bad: Retrying "account exists" error wastes time
// Good: Check isRetryable() first
```

### 5. ❌ DON'T: Start Long Cooldown for Typos
```javascript
// Bad: Typo in password → 60s cooldown (frustrating)
// Good: Only cooldown on temporary/network errors
```

---

## Testing

### Test Retry Logic

```bash
# Break your network temporarily
# Try signing up → Should see automatic retries

# Check console for retry messages
🔄 Attempt 1/3
⏳ Retrying in 2s...
🔄 Attempt 2/3
⏳ Retrying in 4s...
🔄 Attempt 3/3
✅ Success!
```

### Test Cooldown

```bash
# Sign up, fail on purpose (e.g., invalid email)
# Immediately try again
# Should see: "Please wait 60s before trying again"

# Wait 10 seconds
# Try again
# Should see: "Please wait 50s before trying again"

# Wait remaining time
# Button becomes enabled again ✅
```

### Clear Cooldown (Dev Only)

```javascript
// In browser console
import { cooldownManager } from './lib/retryStrategy.js'
cooldownManager.clearAll()
```

---

## Monitoring & Logging

### View Active Cooldowns

```javascript
const allCooldowns = cooldownManager.getAll()
console.table(allCooldowns)

// Output:
// [
//   {
//     key: "signup_gsk_user@email.com",
//     remainingSeconds: 45,
//     elapsedSeconds: 15
//   }
// ]
```

### Monitor Retry Attempts

Check browser console:
- ✅ Green messages = Success
- 🔄 Blue messages = Retrying
- ⚠️ Orange messages = Warning
- ❌ Red messages = Failed

---

## Summary

| Scenario | Behavior | User Sees |
|----------|----------|-----------|
| Network timeout | Auto-retry (3x) | Spinner, then success or error |
| RLS error on sign up | Auto-retry, then cooldown | Spinner → Warning + timer |
| Invalid email | Fail immediately | Red error message |
| Account exists | Fail immediately | Red error message |
| On cooldown | Block action | "Please wait 45s..." |
| Cooldown expired | Allow retry | Normal login button |

---

## Files Modified

- ✅ `src/lib/retryStrategy.js` - New retry/cooldown logic
- ✅ `src/lib/supabaseAuth.js` - Added retry to signUp functions
- ✅ `src/components/Login.jsx` - Display cooldown UI
- ✅ `src/components/Login.css` - Warning message styles

---

## Need Help?

Check console for detailed logs:
```javascript
// All retry logic logs to console
// Look for: 🔄 (retry), ⏱️ (cooldown), ✅ (success), ❌ (failure)
```

