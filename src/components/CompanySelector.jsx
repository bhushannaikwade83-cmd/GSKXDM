import { motion } from 'framer-motion'
import './CompanySelector.css'

function CompanySelector({ onSelectGSK, onSelectDigitrix }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.2 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
    },
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.92 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.7, ease: 'backOut' },
    },
  }

  return (
    <motion.div
      className="company-selector-page"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Background */}
      <div className="selector-bg">
        <div className="grid-overlay" />
        <motion.div
          className="selector-blob blob-1"
          animate={{ y: [0, 40, 0], x: [0, 30, 0] }}
          transition={{ duration: 25, repeat: Infinity }}
        />
        <motion.div
          className="selector-blob blob-2"
          animate={{ y: [0, -40, 0], x: [0, -30, 0] }}
          transition={{ duration: 30, repeat: Infinity }}
        />
        <motion.div
          className="selector-blob blob-3"
          animate={{ y: [0, 30, 0], x: [0, -20, 0] }}
          transition={{ duration: 22, repeat: Infinity }}
        />
        <div className="noise-overlay" />
      </div>

      {/* Content */}
      <motion.div className="selector-content" variants={itemVariants}>
        <motion.div className="selector-eyebrow" variants={itemVariants}>
          <span className="eyebrow-dot" />
          Enterprise CRM Platform
        </motion.div>

        <motion.h1 className="selector-title" variants={itemVariants}>
          Select Your Company
        </motion.h1>
        <motion.p className="selector-subtitle" variants={itemVariants}>
          Choose your organization to access your dedicated workspace
        </motion.p>

        <motion.div className="companies-grid" variants={itemVariants}>
          {/* GSK Card */}
          <motion.div
            className="company-card gsk-card"
            onClick={onSelectGSK}
            variants={cardVariants}
            whileHover={{ y: -12 }}
            whileTap={{ scale: 0.97 }}
          >
            <div className="card-shine" />
            <div className="card-glow gsk-glow" />
            <div className="card-top-accent gsk-accent" />

            <motion.div className="card-logo" whileHover={{ scale: 1.1, rotate: -2 }}>
              <div className="logo-ring gsk-ring" />
              <img src="/gsk-logo.jpeg" alt="GSK Core Tech" />
            </motion.div>

            <h2>GSK Core Tech LLP</h2>
            <p>Professional Tech Solutions</p>

            <div className="card-tags">
              <span className="tag">Projects</span>
              <span className="tag">Revenue</span>
              <span className="tag">Billing</span>
            </div>

            <motion.button
              className="card-button gsk-button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
            >
              Login <span className="btn-arrow">→</span>
            </motion.button>
          </motion.div>

          {/* Digitrix Card */}
          <motion.div
            className="company-card digitrix-card"
            onClick={onSelectDigitrix}
            variants={cardVariants}
            whileHover={{ y: -12 }}
            whileTap={{ scale: 0.97 }}
          >
            <div className="card-shine" />
            <div className="card-glow digitrix-glow" />
            <div className="card-top-accent digitrix-accent" />

            <motion.div className="card-logo" whileHover={{ scale: 1.1, rotate: 2 }}>
              <div className="logo-ring digitrix-ring" />
              <img src="/digitrix-logo.png" alt="Digitrix Media" />
            </motion.div>

            <h2>Digitrix Media PVT LTD</h2>
            <p>Creative Media Services</p>

            <div className="card-tags">
              <span className="tag">Projects</span>
              <span className="tag">Revenue</span>
              <span className="tag">Billing</span>
            </div>

            <motion.button
              className="card-button digitrix-button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
            >
              Login <span className="btn-arrow">→</span>
            </motion.button>
          </motion.div>
        </motion.div>

        <motion.div className="selector-footer" variants={itemVariants}>
          <span className="footer-lock">🔒</span>
          Secure authentication powered by Supabase
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export default CompanySelector
