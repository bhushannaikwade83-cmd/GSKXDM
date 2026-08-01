import { createClient } from '@supabase/supabase-js'
import { executeWithRetry, cooldownManager, formatTimeRemaining } from './retryStrategy'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Company constants
export const COMPANIES = {
  GSK: 'gsk_core_tech',
  DIGITRIX: 'digitrix_media'
}

/**
 * Sign up user for GSK
 * Includes retry logic and cooldown management
 */
export const signUpGSK = async (email, password) => {
  // Check if user is on cooldown
  const cooldownKey = `signup_gsk_${email}`
  const cooldownStatus = cooldownManager.check(cooldownKey)

  if (cooldownStatus.isOnCooldown) {
    const timeRemaining = formatTimeRemaining(cooldownStatus.remainingSeconds)
    console.warn(`⏱️ GSK Sign Up on cooldown for ${email}. Retry in ${timeRemaining}`)
    return {
      data: null,
      error: {
        message: `Please wait ${timeRemaining} before trying again`,
        code: 'COOLDOWN_ACTIVE',
        remainingSeconds: cooldownStatus.remainingSeconds
      }
    }
  }

  try {
    console.log('📝 GSK SignUp Attempt:', email)

    // Use retry strategy for sign up
    const signUpResult = await executeWithRetry(
      async () => {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              company: COMPANIES.GSK,
              company_name: 'GSK Core Tech LLP'
            }
          }
        })

        if (error) throw error
        return data
      },
      'GSK SignUp',
      { maxAttempts: 3, initialDelayMs: 2000, backoffMultiplier: 2 }
    )

    if (!signUpResult.success) {
      // Start cooldown on failure
      cooldownManager.start(cooldownKey, 60)
      return { data: null, error: signUpResult.error }
    }

    const data = signUpResult.data

    // Save user profile to users table with retry
    if (data.user) {
      console.log('💾 Saving user profile to database...')

      const profileResult = await executeWithRetry(
        async () => {
          const { data: profileData, error: profileError } = await supabase
            .from('users')
            .insert([
              {
                id: data.user.id,
                email: email,
                company: COMPANIES.GSK,
                company_name: 'GSK Core Tech LLP',
                done: false,
                done_company: 'GSK Core Tech LLP'
              }
            ])

          if (profileError) throw profileError
          return profileData
        },
        'GSK Profile Save',
        { maxAttempts: 3, initialDelayMs: 2000, backoffMultiplier: 2 }
      )

      if (profileResult.success) {
        console.log('✅ User profile saved to database with company: GSK Core Tech LLP')
      } else {
        console.error('⚠️ Profile save error:', profileResult.error?.message)
        // Don't fail signup if profile save fails
      }
    }

    console.log('✅ GSK Account Created')
    return { data, error: null }
  } catch (error) {
    console.error('❌ GSK SignUp Error:', error)
    // Start cooldown on unexpected error
    cooldownManager.start(cooldownKey, 60)
    return { data: null, error }
  }
}

/**
 * Sign up user for Digitrix
 * Includes retry logic and cooldown management
 */
export const signUpDigitrix = async (email, password) => {
  // Check if user is on cooldown
  const cooldownKey = `signup_digitrix_${email}`
  const cooldownStatus = cooldownManager.check(cooldownKey)

  if (cooldownStatus.isOnCooldown) {
    const timeRemaining = formatTimeRemaining(cooldownStatus.remainingSeconds)
    console.warn(`⏱️ Digitrix Sign Up on cooldown for ${email}. Retry in ${timeRemaining}`)
    return {
      data: null,
      error: {
        message: `Please wait ${timeRemaining} before trying again`,
        code: 'COOLDOWN_ACTIVE',
        remainingSeconds: cooldownStatus.remainingSeconds
      }
    }
  }

  try {
    console.log('📝 Digitrix SignUp Attempt:', email)

    // Use retry strategy for sign up
    const signUpResult = await executeWithRetry(
      async () => {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              company: COMPANIES.DIGITRIX,
              company_name: 'Digitrix Media PVT LTD'
            }
          }
        })

        if (error) throw error
        return data
      },
      'Digitrix SignUp',
      { maxAttempts: 3, initialDelayMs: 2000, backoffMultiplier: 2 }
    )

    if (!signUpResult.success) {
      // Start cooldown on failure
      cooldownManager.start(cooldownKey, 60)
      return { data: null, error: signUpResult.error }
    }

    const data = signUpResult.data

    // Save user profile to users table with retry
    if (data.user) {
      console.log('💾 Saving user profile to database...')

      const profileResult = await executeWithRetry(
        async () => {
          const { data: profileData, error: profileError } = await supabase
            .from('users')
            .insert([
              {
                id: data.user.id,
                email: email,
                company: COMPANIES.DIGITRIX,
                company_name: 'Digitrix Media PVT LTD',
                done: false,
                done_company: 'Digitrix Media PVT LTD'
              }
            ])

          if (profileError) throw profileError
          return profileData
        },
        'Digitrix Profile Save',
        { maxAttempts: 3, initialDelayMs: 2000, backoffMultiplier: 2 }
      )

      if (profileResult.success) {
        console.log('✅ User profile saved to database with company: Digitrix Media PVT LTD')
      } else {
        console.error('⚠️ Profile save error:', profileResult.error?.message)
        // Don't fail signup if profile save fails
      }
    }

    console.log('✅ Digitrix Account Created')
    return { data, error: null }
  } catch (error) {
    console.error('❌ Digitrix SignUp Error:', error)
    // Start cooldown on unexpected error
    cooldownManager.start(cooldownKey, 60)
    return { data: null, error }
  }
}

/**
 * Sign in to GSK
 */
export const signInGSK = async (email, password) => {
  try {
    console.log('🔐 GSK SignIn Attempt:', email)

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    console.log('Supabase Response:', { data, error })

    if (error) {
      console.error('GSK Auth Error:', error.message)
      throw error
    }

    console.log('User Metadata:', data.user?.user_metadata)

    // Verify company - MUST be GSK
    const userCompany = data.user?.user_metadata?.company
    console.log('User Company:', userCompany, 'Expected:', COMPANIES.GSK)

    if (!userCompany || userCompany !== COMPANIES.GSK) {
      console.error('❌ Account not registered for GSK. Company:', userCompany)
      throw new Error('This account is not registered for GSK Core Tech')
    }

    // Store session UUID for GSK
    if (data.session) {
      storeGSKSession(data.user.id, data.session.access_token, email)
      console.log('✅ GSK Session Created')
    }

    return { data, error: null }
  } catch (error) {
    console.error('❌ GSK SignIn Error:', error)
    return { data: null, error }
  }
}

/**
 * Store GSK session with UUID
 */
export const storeGSKSession = (userId, accessToken, email) => {
  const sessionData = {
    userId: userId,
    accessToken: accessToken,
    email: email,
    company: COMPANIES.GSK,
    company_name: 'GSK Core Tech LLP',
    timestamp: new Date().toISOString(),
    sessionId: generateUUID()
  }
  localStorage.setItem('gsk_session', JSON.stringify(sessionData))
  return sessionData
}

/**
 * Get GSK session
 */
export const getGSKSession = () => {
  const session = localStorage.getItem('gsk_session')
  return session ? JSON.parse(session) : null
}

/**
 * Clear GSK session
 */
export const clearGSKSession = () => {
  localStorage.removeItem('gsk_session')
}

/**
 * Sign in to Digitrix
 * Validates auth_token from database
 */
export const signInDigitrix = async (email, password) => {
  try {
    console.log('🔐 Digitrix SignIn Attempt:', email)

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    console.log('Supabase Response:', { data, error })

    if (error) {
      console.error('❌ Digitrix Auth Error:', error.message)
      throw error
    }

    console.log('✅ Authentication successful')
    console.log('User Metadata:', data.user?.user_metadata)

    // Verify company - MUST be DIGITRIX
    const userCompany = data.user?.user_metadata?.company
    console.log('User Company:', userCompany, 'Expected:', COMPANIES.DIGITRIX)

    if (!userCompany || userCompany !== COMPANIES.DIGITRIX) {
      console.error('❌ Account not registered for Digitrix. Company:', userCompany)
      throw new Error('This account is not registered for Digitrix Media')
    }

    // Fetch user record from users table to verify auth_token
    console.log('🔐 Verifying auth_token from database...')
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, auth_token, company')
      .eq('id', data.user.id)
      .single()

    if (userError) {
      console.error('❌ Failed to fetch user record:', userError)
      throw new Error('User record not found in database. Please contact support.')
    }

    // Verify auth_token exists and is valid
    if (!userData || !userData.auth_token) {
      console.error('❌ User does not have a valid authentication token')
      throw new Error('This account is not authorized. Authentication token is missing.')
    }

    console.log('✅ Auth Token Verified:', userData.auth_token)
    console.log('✅ User Authorized for Digitrix Media')

    // Store session UUID for Digitrix
    if (data.session) {
      storeDigitrixSession(data.user.id, data.session.access_token, email)
      console.log('✅ Digitrix Session Created with UUID')
    }

    return { data, error: null }
  } catch (error) {
    console.error('❌ Digitrix SignIn Error:', error.message)
    return { data: null, error }
  }
}

/**
 * Store Digitrix session with UUID
 */
export const storeDigitrixSession = (userId, accessToken, email) => {
  const sessionData = {
    userId: userId,
    accessToken: accessToken,
    email: email,
    company: COMPANIES.DIGITRIX,
    company_name: 'Digitrix Media PVT LTD',
    timestamp: new Date().toISOString(),
    sessionId: generateUUID()
  }
  localStorage.setItem('digitrix_session', JSON.stringify(sessionData))
  return sessionData
}

/**
 * Get Digitrix session
 */
export const getDigitrixSession = () => {
  const session = localStorage.getItem('digitrix_session')
  return session ? JSON.parse(session) : null
}

/**
 * Clear Digitrix session
 */
export const clearDigitrixSession = () => {
  localStorage.removeItem('digitrix_session')
}

/**
 * Generate UUID v4
 */
export const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

/**
 * Get current Digitrix user session
 */
export const getDigitrixUserSession = async () => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession()
    if (error) throw error

    if (session?.user?.user_metadata?.company === COMPANIES.DIGITRIX) {
      const digitrixSession = getDigitrixSession()
      return {
        user: session.user,
        session: session,
        digitrixSession: digitrixSession,
        error: null
      }
    }

    return { user: null, session: null, digitrixSession: null, error: null }
  } catch (error) {
    return { user: null, session: null, digitrixSession: null, error }
  }
}

/**
 * Verify Digitrix authentication
 */
export const verifyDigitrixAuth = async () => {
  try {
    const digitrixSession = getDigitrixSession()
    if (!digitrixSession) {
      return { authenticated: false, session: null, error: 'No Digitrix session found' }
    }

    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error

    if (user?.id === digitrixSession.userId && user?.user_metadata?.company === COMPANIES.DIGITRIX) {
      return { authenticated: true, session: digitrixSession, user: user, error: null }
    }

    return { authenticated: false, session: null, error: 'Session mismatch' }
  } catch (error) {
    return { authenticated: false, session: null, error }
  }
}

/**
 * Sign out (with company-specific cleanup)
 */
export const signOut = async (company = null) => {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) throw error

    // Clear company-specific sessions
    if (company === COMPANIES.GSK) {
      clearGSKSession()
    } else if (company === COMPANIES.DIGITRIX) {
      clearDigitrixSession()
    } else {
      clearGSKSession()
      clearDigitrixSession()
    }

    return { error: null }
  } catch (error) {
    return { error }
  }
}

/**
 * Get current user
 */
export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error
    return { user, error: null }
  } catch (error) {
    return { user: null, error }
  }
}

/**
 * Get user company
 */
export const getUserCompany = (user) => {
  return user?.user_metadata?.company || null
}

/**
 * Get company name
 */
export const getCompanyName = (company) => {
  return company === COMPANIES.GSK ? 'GSK Core Tech LLP' : 'Digitrix Media PVT LTD'
}

/**
 * Subscribe to auth state changes
 */
export const onAuthStateChange = (callback) => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (event, session) => {
      callback(event, session)
    }
  )
  return subscription
}
