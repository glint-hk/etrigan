import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleLeft, faAngleRight } from '@fortawesome/free-solid-svg-icons';
import './EventsCarousel.scss';

const EventsCarousel = ({ images }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    // Auto-change slides every 5 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            goToNext();
        }, 5000);
        return () => clearInterval(interval);
    }, [currentIndex]);

    const goToPrevious = () => {
        const newIndex = currentIndex === 0 ? images.length - 1 : currentIndex - 1;
        setCurrentIndex(newIndex);
    };

    const goToNext = () => {
        const newIndex = currentIndex === images.length - 1 ? 0 : currentIndex + 1;
        setCurrentIndex(newIndex);
    };

    const goToImage = (index) => {
        setCurrentIndex(index);
    };

    return (
        <div className="carousel-container">
            <FontAwesomeIcon icon={faAngleLeft} className="arrow left" onClick={goToPrevious} />
            <motion.div 
                key={currentIndex}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 1 }  }}
                exit={{ opacity: 0 }}
                className="carousel-image-container"
            >
                <img src={images[currentIndex]} alt={`Slide ${currentIndex}`} />
            </motion.div>
            <FontAwesomeIcon icon={faAngleRight} className="arrow right" onClick={goToNext} />

            <div className="carousel-pagination">
                {images.map((_, index) => (
                    <div
                        key={index}
                        className={`pagination-dot ${index === currentIndex ? 'active' : ''}`}
                        onClick={() => goToImage(index)}
                    ></div>
                ))}
            </div>
        </div>
    );
};

export default EventsCarousel;
