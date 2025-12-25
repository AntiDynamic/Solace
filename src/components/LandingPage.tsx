import { motion } from "framer-motion";
import "../components/landing.css";

interface LandingPageProps {
  onEnter: () => void;
}

function LandingPage({ onEnter }: LandingPageProps) {
  return (
    <div className="landing-container">
      <div className="landing-gradient-bg"></div>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
        className="landing-content"
      >
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="landing-hero"
        >
          <h1 className="landing-title">
            <span className="landing-title-word">Find</span>
            <span className="landing-title-word">Your</span>
            <span className="landing-title-solace">Solace</span>
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="landing-subtitle"
        >
          A private sanctuary where your thoughts find peace, your emotions find expression, 
          and your memories find permanence. Write without judgment, reflect without pressure.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="landing-features"
        >
          <div className="landing-feature">
            <div className="feature-icon">Journal</div>
            <h3>Express Freely</h3>
            <p>Write your thoughts in a judgment-free space. Your words, your way.</p>
          </div>
          <div className="landing-feature">
            <div className="feature-icon">Ambient</div>
            <h3>Find Calm</h3>
            <p>Immerse yourself in mood-driven soundscapes that match your emotional state.</p>
          </div>
          <div className="landing-feature">
            <div className="feature-icon">Memories</div>
            <h3>Preserve Moments</h3>
            <p>Capture and revisit the thoughts that shaped your journey.</p>
          </div>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 1.6 }}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={onEnter}
          className="landing-enter-btn"
        >
          Enter Your Sanctuary
          <span className="btn-arrow">→</span>
        </motion.button>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 2 }}
          className="landing-scroll-hint"
        >
          <div className="scroll-indicator"></div>
        </motion.div>
      </motion.div>

      <div className="landing-particles">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="particle"
            initial={{ 
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              opacity: 0 
            }}
            animate={{
              y: [null, Math.random() * window.innerHeight],
              opacity: [0, 0.6, 0],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              ease: "linear",
              delay: Math.random() * 5
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default LandingPage;
