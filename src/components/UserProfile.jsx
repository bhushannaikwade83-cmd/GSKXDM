import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabaseAuth'
import './UserProfile.css'

function UserProfile({ user, selectedCompany }) {
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user && selectedCompany) {
      fetchUserData()
    }
  }, [user, selectedCompany])

  const fetchUserData = async () => {
    try {
      console.log('📂 Fetching user data from database...')

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) {
        console.error('Error fetching user:', error)
        setError(error.message)
      } else {
        console.log('✅ User data fetched:', data)
        setUserData(data)
      }
    } catch (err) {
      console.error('Error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  }

  return (
    <motion.div
      className="user-profile-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div className="profile-card" variants={itemVariants}>
        <motion.h2 className="profile-title" variants={itemVariants}>
          👤 My Profile
        </motion.h2>

        {loading ? (
          <motion.div className="loading-state" variants={itemVariants}>
            <div className="spinner">⏳</div>
            <p>Loading your profile...</p>
          </motion.div>
        ) : error ? (
          <motion.div className="error-state" variants={itemVariants}>
            <p className="error-message">⚠️ {error}</p>
          </motion.div>
        ) : userData ? (
          <motion.div className="profile-data" variants={containerVariants}>
            {/* Email */}
            <motion.div className="data-field" variants={itemVariants}>
              <label>📧 Email</label>
              <div className="data-value">{userData.email}</div>
            </motion.div>

            {/* Company */}
            <motion.div className="data-field" variants={itemVariants}>
              <label>🏢 Company</label>
              <div className="data-value">{userData.company_name}</div>
            </motion.div>

            {/* Company ID */}
            <motion.div className="data-field" variants={itemVariants}>
              <label>🔑 Company ID</label>
              <div className="data-value">{userData.company}</div>
            </motion.div>

            {/* Full Name */}
            <motion.div className="data-field" variants={itemVariants}>
              <label>👨‍💼 Full Name</label>
              <div className="data-value">{userData.full_name || 'Not set'}</div>
            </motion.div>

            {/* Done Status */}
            <motion.div className="data-field" variants={itemVariants}>
              <label>✅ Status</label>
              <div className={`data-value status-${userData.done ? 'done' : 'pending'}`}>
                {userData.done ? '✅ DONE' : '⏳ PENDING'}
              </div>
            </motion.div>

            {/* Done Company */}
            <motion.div className="data-field" variants={itemVariants}>
              <label>🎯 Done Company</label>
              <div className="data-value">{userData.done_company || 'N/A'}</div>
            </motion.div>

            {/* Created At */}
            <motion.div className="data-field" variants={itemVariants}>
              <label>📅 Created At</label>
              <div className="data-value">
                {new Date(userData.created_at).toLocaleString()}
              </div>
            </motion.div>

            {/* Updated At */}
            <motion.div className="data-field" variants={itemVariants}>
              <label>⏱️ Last Updated</label>
              <div className="data-value">
                {new Date(userData.updated_at).toLocaleString()}
              </div>
            </motion.div>

            {/* Auth Info */}
            <motion.div className="data-field" variants={itemVariants}>
              <label>🔐 User ID (Auth)</label>
              <div className="data-value mono">{user.id.slice(0, 12)}...</div>
            </motion.div>

            {/* Email from Auth */}
            <motion.div className="data-field" variants={itemVariants}>
              <label>📨 Auth Email</label>
              <div className="data-value">{user.email}</div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div className="no-data-state" variants={itemVariants}>
            <p>No profile data found</p>
          </motion.div>
        )}

        {/* Summary Box */}
        <motion.div className="summary-box" variants={itemVariants}>
          <h3>📋 Summary</h3>
          <p>
            ✅ Authenticated User: <strong>{user.email}</strong>
          </p>
          <p>
            ✅ Company: <strong>{userData?.company_name || 'Loading...'}</strong>
          </p>
          <p>
            ✅ Status: <strong>{userData?.done ? 'Done ✅' : 'Pending ⏳'}</strong>
          </p>
          <p>
            ✅ Data Saved: <strong>In Database ✅</strong>
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export default UserProfile
