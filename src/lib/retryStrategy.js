/**
 * Retry Strategy for API Calls
 * Handles cooldowns, exponential backoff, and user-friendly error messages
 */

// ============================================
// COOLDOWN MANAGER
// ============================================

class CooldownManager {
  constructor() {
    this.cooldowns = new Map()
  }

  /**
   * Check if action is on cooldown
   * @param {string} key - Unique identifier for the action (e.g., 'signup_gsk_user@email.com')
   * @returns {object} { isOnCooldown: boolean, remainingSeconds: number }
   */
  check(key) {
    const cooldownData = this.cooldowns.get(key)

    if (!cooldownData) {
      return { isOnCooldown: false, remainingSeconds: 0 }
    }

    const now = Date.now()
    const elapsedMs = now - cooldownData.startTime
    const remainingMs = cooldownData.durationMs - elapsedMs

    if (remainingMs <= 0) {
      // Cooldown expired
      this.cooldowns.delete(key)
      return { isOnCooldown: false, remainingSeconds: 0 }
    }

    return {
      isOnCooldown: true,
      remainingSeconds: Math.ceil(remainingMs / 1000),
      untilTime: cooldownData.startTime + cooldownData.durationMs
    }
  }

  /**
   * Start a cooldown
   * @param {string} key - Unique identifier
   * @param {number} durationSeconds - Cooldown duration in seconds
   */
  start(key, durationSeconds = 60) {
    console.log(`⏱️ Cooldown started for "${key}" (${durationSeconds}s)`)
    this.cooldowns.set(key, {
      startTime: Date.now(),
      durationMs: durationSeconds * 1000,
      createdAt: new Date().toISOString()
    })
  }

  /**
   * Clear cooldown
   * @param {string} key - Unique identifier
   */
  clear(key) {
    this.cooldowns.delete(key)
    console.log(`✅ Cooldown cleared for "${key}"`)
  }

  /**
   * Clear all cooldowns
   */
  clearAll() {
    this.cooldowns.clear()
    console.log(`✅ All cooldowns cleared`)
  }

  /**
   * Get all active cooldowns
   */
  getAll() {
    return Array.from(this.cooldowns.entries()).map(([key, data]) => ({
      key,
      ...data,
      elapsedSeconds: Math.floor((Date.now() - data.startTime) / 1000),
      remainingSeconds: Math.ceil((data.durationMs - (Date.now() - data.startTime)) / 1000)
    }))
  }
}

// ============================================
// RETRY STRATEGY
// ============================================

class RetryStrategy {
  constructor(options = {}) {
    this.maxAttempts = options.maxAttempts || 3
    this.initialDelayMs = options.initialDelayMs || 1000
    this.maxDelayMs = options.maxDelayMs || 30000
    this.backoffMultiplier = options.backoffMultiplier || 2
  }

  /**
   * Calculate delay with exponential backoff
   * @param {number} attemptNumber - Current attempt (1-based)
   * @returns {number} Delay in milliseconds
   */
  calculateDelay(attemptNumber) {
    const delayMs = this.initialDelayMs * Math.pow(this.backoffMultiplier, attemptNumber - 1)
    return Math.min(delayMs, this.maxDelayMs)
  }

  /**
   * Check if error is retryable
   * @param {object} error - Error object from API
   * @returns {boolean}
   */
  isRetryable(error) {
    if (!error) return false

    const errorMsg = error.message?.toLowerCase() || ''
    const errorCode = error.code?.toLowerCase() || ''

    // Retryable errors
    const retryablePatterns = [
      'network',
      'timeout',
      'econnrefused',
      'econnreset',
      'etimedout',
      'temporary',
      'temporarily',
      '429', // Rate limit
      '503', // Service unavailable
      '502', // Bad gateway
      '504', // Gateway timeout
      'row-level security', // RLS might be temporary
      'violates row-level security'
    ]

    return retryablePatterns.some(pattern =>
      errorMsg.includes(pattern) || errorCode.includes(pattern)
    )
  }

  /**
   * Get user-friendly error message
   * @param {object} error - Error object
   * @param {number} attemptNumber - Current attempt
   * @param {number} remainingAttempts - Remaining attempts
   * @returns {string} User-friendly message
   */
  getErrorMessage(error, attemptNumber, remainingAttempts) {
    const errorMsg = error?.message || 'Unknown error'

    if (attemptNumber >= this.maxAttempts) {
      return `❌ Failed after ${this.maxAttempts} attempts. Please try again in a few minutes. Error: ${errorMsg}`
    }

    if (remainingAttempts > 0) {
      const delaySeconds = Math.ceil(this.calculateDelay(attemptNumber + 1) / 1000)
      return `⚠️ Temporary error. Retrying in ${delaySeconds} seconds... (Attempt ${attemptNumber}/${this.maxAttempts})`
    }

    return `❌ Error: ${errorMsg}`
  }
}

// ============================================
// EXPORT INSTANCES
// ============================================

export const cooldownManager = new CooldownManager()
export const retryStrategy = new RetryStrategy({
  maxAttempts: 3,
  initialDelayMs: 2000,
  maxDelayMs: 30000,
  backoffMultiplier: 2
})

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Sleep for specified milliseconds
 * @param {number} ms - Milliseconds to sleep
 */
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Format seconds into readable time (e.g., "1m 30s", "45s")
 * @param {number} seconds - Seconds to format
 * @returns {string} Formatted time string
 */
export const formatTimeRemaining = (seconds) => {
  if (seconds <= 0) return '0s'

  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60

  if (minutes > 0) {
    return secs > 0 ? `${minutes}m ${secs}s` : `${minutes}m`
  }
  return `${secs}s`
}

/**
 * Execute function with retry logic
 * @param {Function} fn - Async function to retry
 * @param {string} operationName - Name of operation (for logging)
 * @param {object} options - Custom options
 * @returns {Promise} Result from successful execution
 */
export const executeWithRetry = async (fn, operationName = 'operation', options = {}) => {
  const strategy = new RetryStrategy(options)
  let lastError = null

  for (let attempt = 1; attempt <= strategy.maxAttempts; attempt++) {
    try {
      console.log(`🔄 ${operationName} - Attempt ${attempt}/${strategy.maxAttempts}`)
      const result = await fn()
      console.log(`✅ ${operationName} succeeded on attempt ${attempt}`)
      return { success: true, data: result, attempt }
    } catch (error) {
      lastError = error
      const remainingAttempts = strategy.maxAttempts - attempt

      // Check if error is retryable
      if (!strategy.isRetryable(error) || remainingAttempts === 0) {
        console.error(`❌ ${operationName} failed (not retryable or out of attempts):`, error.message)
        return {
          success: false,
          error,
          message: strategy.getErrorMessage(error, attempt, 0),
          attempt
        }
      }

      // Calculate delay for next attempt
      const delayMs = strategy.calculateDelay(attempt + 1)
      const delaySeconds = Math.ceil(delayMs / 1000)
      const message = strategy.getErrorMessage(error, attempt, remainingAttempts)

      console.warn(`⚠️ ${operationName} failed on attempt ${attempt}:`, error.message)
      console.log(`⏳ Retrying in ${delaySeconds} seconds... (${remainingAttempts} attempts left)`)

      // Store message for UI
      lastError.retryMessage = message
      lastError.retryDelay = delaySeconds

      // Wait before retrying
      await sleep(delayMs)
    }
  }

  // All attempts exhausted
  return {
    success: false,
    error: lastError,
    message: `❌ Failed after ${strategy.maxAttempts} attempts. Please try again later.`,
    attempt: strategy.maxAttempts
  }
}

// ============================================
// EXPORT
// ============================================

export default {
  cooldownManager,
  retryStrategy,
  sleep,
  formatTimeRemaining,
  executeWithRetry
}
