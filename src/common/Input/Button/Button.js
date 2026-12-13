import { motion } from 'framer-motion';
import "./Button.scss";

export default function Button(props) {
    const { label, type, onClick } = props;

    const variants = {
        hover: {
            scale: 1.05,
            backgroundColor: "#8d4b4b",
            transition: {
                type: "spring",
                stiffness: 300,
            },
        },
        tap: {
            scale: 0.95,
            transition: {
                type: "spring",
                stiffness: 300,
            },
        }
    };

    return (
        <div className="button-container">
            <motion.button
                type={type || "button"}
                onClick={onClick}
                whileHover="hover"
                whileTap="tap"
                variants={variants}
            >
                {label}
            </motion.button>
        </div>
    );
}
