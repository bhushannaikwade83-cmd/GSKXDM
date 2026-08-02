import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { signInGSK, signInDigitrix, signUpGSK, signUpDigitrix, getDigitrixSession, getGSKSession, COMPANIES } from '../lib/supabaseAuth'
import { cooldownManager } from '../lib/retryStrategy'
import './Login.css'

function Login({ onLoginSuccess, selectedCompany }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionUUID, setSessionUUID] = useState(null)

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  }

  const logoVariants = {
    hidden: { scale: 0, rotate: -180 },
    visible: {
      scale: 1,
      rotate: 0,
      transition: { duration: 0.6, ease: 'backOut' },
    },
    hover: {
      scale: 1.05,
      transition: { duration: 0.3 },
    },
  }


  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!email || !password) {
        setError('Please fill in all fields')
        setLoading(false)
        return
      }

      let result

      // SIGN IN ONLY
      if (selectedCompany === COMPANIES.GSK) {
        result = await signInGSK(email, password)
      } else if (selectedCompany === COMPANIES.DIGITRIX) {
        result = await signInDigitrix(email, password)
      } else {
        setError('Invalid company selection')
        setLoading(false)
        return
      }

      if (result.error) {
        const errorMsg = result.error.message || 'Authentication failed. Please try again.'
        setError(errorMsg)
        setLoading(false)
        return
      }

      // Get session UUID
      if (selectedCompany === COMPANIES.DIGITRIX) {
        const session = getDigitrixSession()
        if (session?.sessionId) {
          setSessionUUID(session.sessionId)
          console.log('✅ Digitrix Session UUID:', session.sessionId)
        }
      } else if (selectedCompany === COMPANIES.GSK) {
        const session = getGSKSession()
        if (session?.sessionId) {
          setSessionUUID(session.sessionId)
          console.log('✅ GSK Session UUID:', session.sessionId)
        }
      }

      onLoginSuccess(result.data.user)
      setLoading(false)
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <motion.div
      className="login-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Background Animation - EPIC */}
      <div className="animated-bg">
        {/* Animated Blobs */}
        <motion.div
          className="blob blob-1"
          animate={{
            y: [0, 40, -20, 30, 0],
            x: [0, 30, -30, 20, 0],
            scale: [1, 1.2, 0.9, 1.15, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="blob blob-2"
          animate={{
            y: [0, -40, 20, -30, 0],
            x: [0, -30, 30, -20, 0],
            scale: [1, 1.25, 0.85, 1.2, 1],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="blob blob-3"
          style={{
            width: '350px',
            height: '350px',
            background: 'radial-gradient(circle at 40% 40%, rgba(255, 107, 53, 0.25), transparent)',
            top: '30%',
            right: '5%',
            filter: 'blur(70px)',
            opacity: 0.6,
          }}
          animate={{
            y: [0, -50, 30, -40, 0],
            x: [0, 40, -40, 30, 0],
            scale: [1, 1.1, 0.95, 1.08, 1],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="blob blob-4"
          style={{
            width: '280px',
            height: '280px',
            background: 'radial-gradient(circle at 60% 60%, rgba(255, 215, 0, 0.2), transparent)',
            bottom: '10%',
            left: '5%',
            filter: 'blur(80px)',
            opacity: 0.5,
          }}
          animate={{
            y: [0, 35, -25, 35, 0],
            x: [0, -35, 35, -25, 0],
            scale: [1, 1.15, 0.9, 1.12, 1],
          }}
          transition={{
            duration: 28,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Floating Text Tags */}
        <motion.div className="floating-tag tag-1" animate={{ y: [0, -20, 0], opacity: [0.5, 1, 0.5] }} transition={{ duration: 6, repeat: Infinity }}>
          Digital Transformation
        </motion.div>
        <motion.div className="floating-tag tag-2" animate={{ y: [0, 20, 0], opacity: [0.4, 0.9, 0.4] }} transition={{ duration: 8, repeat: Infinity }}>
          Cloud Enterprise
        </motion.div>
        <motion.div className="floating-tag tag-3" animate={{ y: [0, -15, 0], opacity: [0.5, 1, 0.5] }} transition={{ duration: 7, repeat: Infinity }}>
          Real-time Analytics
        </motion.div>
        <motion.div className="floating-tag tag-4" animate={{ y: [0, 25, 0], opacity: [0.4, 0.85, 0.4] }} transition={{ duration: 9, repeat: Infinity }}>
          Intelligent CRM
        </motion.div>
        <motion.div className="floating-tag tag-5" animate={{ y: [0, -25, 0], opacity: [0.5, 1, 0.5] }} transition={{ duration: 10, repeat: Infinity }}>
          Next Gen Solutions
        </motion.div>
      </div>

      <motion.div className="login-content" variants={itemVariants}>
        <motion.div className="login-eyebrow" variants={itemVariants}>
          <span className="login-eyebrow-dot" />
          Secure Workspace Access
        </motion.div>

        {/* Company Logo - Company Specific */}
        <motion.div className="company-logo-section" variants={itemVariants}>
          <div className={`logo-top-accent ${selectedCompany === COMPANIES.GSK ? 'gsk-accent' : 'digitrix-accent'}`} />
          <motion.div
            className={`logo-box ${selectedCompany === COMPANIES.GSK ? 'gsk-logo-box' : 'digitrix-logo-box'}`}
            whileHover={{ scale: 1.08, rotate: 5 }}
          >
            <img
              src={selectedCompany === COMPANIES.GSK ? '/gsk-logo.jpeg' : '/digitrix-logo.png'}
              alt={selectedCompany === COMPANIES.GSK ? 'GSK Core Tech LLP' : 'Digitrix Media PVT LTD'}
              className="login-company-logo"
              onError={(e) => {
                e.target.style.display = 'none'
              }}
            />
          </motion.div>
          <motion.p className="company-branding" variants={itemVariants}>
            {selectedCompany === COMPANIES.GSK ? 'GSK Core Tech LLP' : 'Digitrix Media PVT LTD'}
          </motion.p>
        </motion.div>

        {/* Login Form */}
        <motion.form onSubmit={handleSubmit} className="login-form" variants={itemVariants}>
          <div className={`login-form-accent ${selectedCompany === COMPANIES.GSK ? 'gsk-accent' : 'digitrix-accent'}`} />
          <motion.h1
            variants={itemVariants}
            className="login-title"
          >
            {selectedCompany === COMPANIES.GSK ? 'GSK CRM Login' : 'Digitrix CRM Login'}
          </motion.h1>
          <motion.p
            variants={itemVariants}
            className="login-subtitle"
          >
            {selectedCompany === COMPANIES.GSK
              ? 'Professional Tech Solutions Platform'
              : 'Creative Media Services Platform'}
          </motion.p>


          {error && (
            <motion.div
              className="error-message"
              variants={itemVariants}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              ❌ {error}
            </motion.div>
          )}

          <motion.div className="form-group" variants={itemVariants}>
            <label htmlFor="email">Professional Email</label>
            <motion.input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              whileFocus={{ scale: 1.02 }}
              disabled={loading}
            />
          </motion.div>

          <motion.div className="form-group" variants={itemVariants}>
            <label htmlFor="password">Secure Password</label>
            <motion.input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              whileFocus={{ scale: 1.02 }}
              disabled={loading}
            />
          </motion.div>

          <motion.button
            type="submit"
            className="login-button"
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
          >
            {loading ? (
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                ⏳
              </motion.span>
            ) : (
              <>Sign In <span className="btn-arrow">→</span></>
            )}
          </motion.button>

          <motion.div className="login-footer" variants={itemVariants}>
            <span className="footer-lock">🔒</span>
            Supabase powered authentication
          </motion.div>
        </motion.form>
      </motion.div>
    </motion.div>
  )
}

export default Login
