import React, { useState } from 'react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSortDown, faSortUp } from "@fortawesome/free-solid-svg-icons";
import { motion, AnimatePresence } from 'framer-motion';
import "./Accordion.scss";

export default function Accordion({ title, isExpanded, children }) {
    const [isOpen, setIsOpen] = useState(isExpanded);

    return (
        <div className="accordion">
            <div className="accordion-header" onClick={() => setIsOpen(!isOpen)}>
                <h2>{title}</h2>
        		<div>
                    {isOpen ? <span className="arrow-up"><FontAwesomeIcon icon={faSortUp} /></span>
                    : <span className="arrow-down"><FontAwesomeIcon icon={faSortDown} /></span>}
                </div>
            </div>
            <AnimatePresence>
                {isOpen && <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 1 }}
                >
                    <div className="accordion-body">{children}</div>
                </motion.div>}
            </AnimatePresence>
        </div>
    );
};
