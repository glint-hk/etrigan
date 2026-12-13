import { motion } from 'framer-motion';
import React from 'react';
import './ErrorDialog.scss';

const backdropVariants = {
  visible: { opacity: 1 },
  hidden: { opacity: 0 },
};

const modalVariants = {
    hidden: {
      scale: 0,  
      opacity: 0
    },
    visible: {
      scale: 1,
      opacity: 1,
      transition: { 
        duration: 0.3, 
        ease: "easeInOut" 
      }
    },
    exit: {
        scale: 0,
        opacity: 0,
        transition: { 
          duration: 0.3, 
          ease: "easeInOut"  
        }
    }
};

export default function ErrorDialog({ message, handleClose, backdrop=true }) {
  return (
    <motion.div 
      className={backdrop ? "backdrop" : "backdrop hidden"} 
      variants={backdropVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
    >
      <motion.div 
        className="error-modal"
        variants={modalVariants}
      >
        <h2>Error!</h2>
        {message ? <p>{message}</p> : <p>An error occurred. Please try again later.</p>}
        <button onClick={handleClose}>Okay</button>
      </motion.div>
    </motion.div>
  );
}
