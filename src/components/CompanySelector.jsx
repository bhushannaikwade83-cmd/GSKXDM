import { motion } from 'framer-motion'
import './CompanySelector.css'

function CompanySelector({ onSelectGSK, onSelectDigitrix }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.3 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.6, ease: 'backOut' },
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
      </div>

      {/* Content */}
      <motion.div className="selector-content" variants={itemVariants}>
        <motion.h1 className="selector-title" variants={itemVariants}>
          Select Your Company
        </motion.h1>
        <motion.p className="selector-subtitle" variants={itemVariants}>
          Choose your organization to access the CRM
        </motion.p>

        <motion.div className="companies-grid" variants={itemVariants}>
          {/* GSK Card */}
          <motion.div
            className="company-card gsk-card"
            onClick={onSelectGSK}
            whileHover={{ scale: 1.05, y: -10 }}
            whileTap={{ scale: 0.95 }}
            variants={itemVariants}
          >
            <div className="card-glow gsk-glow"></div>
            <motion.div className="card-logo" whileHover={{ scale: 1.15 }}>
              <img src="/gsk-logo.jpeg" alt="GSK Core Tech" />
            </motion.div>
            <h2>GSK Core Tech LLP</h2>
            <p>Professional Tech Solutions</p>
            <motion.button
              className="card-button gsk-button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Login →
            </motion.button>
          </motion.div>

          {/* Digitrix Card */}
          <motion.div
            className="company-card digitrix-card"
            onClick={onSelectDigitrix}
            whileHover={{ scale: 1.05, y: -10 }}
            whileTap={{ scale: 0.95 }}
            variants={itemVariants}
          >
            <div className="card-glow digitrix-glow"></div>
            <motion.div className="card-logo" whileHover={{ scale: 1.15 }}>
              <img src="/digitrix-logo.png" alt="Digitrix Media" />
            </motion.div>
            <h2>Digitrix Media PVT LTD</h2>
            <p>Creative Media Services</p>
            <motion.button
              className="card-button digitrix-button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Login →
            </motion.button>
          </motion.div>
        </motion.div>

        <motion.p className="selector-footer" variants={itemVariants}>
          Secure authentication powered by Supabase
        </motion.p>
      </motion.div>
    </motion.div>
  )
}

export default CompanySelector
