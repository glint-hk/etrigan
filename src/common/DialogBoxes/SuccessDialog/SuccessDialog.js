import { motion } from 'framer-motion';
import './SuccessDialog.scss';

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

export default function SuccessDialog({ handleClose }) {
  return (
    <motion.div 
      className="backdrop" 
      variants={backdropVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
    >
      <motion.div 
        className="success-modal"
        variants={modalVariants}
      >
        <h2>Success!</h2>
        <p>Data updated successfully.</p>
        <button onClick={handleClose}>Okay</button>
      </motion.div>
    </motion.div>
  );
}
