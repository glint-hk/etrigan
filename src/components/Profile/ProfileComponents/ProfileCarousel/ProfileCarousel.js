import React, { useState, useEffect } from 'react';
import './ProfileCarousel.scss';
import ProfileCard from '../ProfileCard/ProfileCard';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleLeft, faAngleRight } from '@fortawesome/free-solid-svg-icons';

export default function ProfileCarousel({ profileList, hideDots=false }) {
	const [currentSlide, setCurrentSlide] = useState(0);

	const nextSlide = () => {
        setCurrentSlide(currentSlide => (currentSlide + 1) % profileList.length);
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            nextSlide();
        }, 5000); // Change slide every 3 seconds

        return () => clearTimeout(timer);
    }, [currentSlide, profileList.length]);      

	const prevSlide = () => {
		setCurrentSlide(
			(prev) => (prev - 1 + profileList.length) % profileList.length
		);
	};

	const goToSlide = (index) => {
		setCurrentSlide(index);
	};


	return (
		<div className="carousel">
			{profileList && profileList.length > 0 && 
			<button onClick={prevSlide} className="control prev">
                <FontAwesomeIcon icon={faAngleLeft} />
			</button>}
			{profileList && profileList.length > 0 &&
			<button onClick={nextSlide} className="control next">
				<FontAwesomeIcon icon={faAngleRight} />
			</button>}

			<div className="slides">
				{profileList && profileList.length === 0 && <ProfileCard />}
				{profileList.map((user, index) => (
					<div
						key={user.people_id}
						className={`slide ${index === currentSlide ? 'active' : ''}`}
					>
						{index === currentSlide && (
							<ProfileCard pgpid={user.people_id} name={user.display_name} />
						)}
					</div>
				))}
			</div>

			{!hideDots && <div className="pagination">
				{profileList && profileList.map((_, index) => (
					<button
						key={index}
						className={`dot ${index === currentSlide ? 'active' : ''}`}
						onClick={() => goToSlide(index)}
					/>
				))}
			</div>}
		</div>
	);
}
