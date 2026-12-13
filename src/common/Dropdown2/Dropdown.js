import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import "./Dropdown.scss"

export default function Dropdown({ title, children }) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOpen = () => setIsOpen(!isOpen);

  const headerStyle = {
    color: isOpen ? '#c02e2e' : '#777777',
  };

  return (
    <div className="dropdown">
      <div className="dropdown-header" onClick={toggleOpen} style={headerStyle}>
        {title}
        <FontAwesomeIcon icon={isOpen ? faChevronUp : faChevronDown} className="dropdown-icon" />
      </div>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="dropdown-content">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
