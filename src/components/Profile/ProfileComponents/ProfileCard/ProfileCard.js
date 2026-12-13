import "./ProfileCard.scss";
import { API_URL, checkImageExists } from "../../../../apis.js";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { logEvent } from "../../../../ga";

export default function ProfileCard({ pgpid, name="No profiles found!" }) {

    // Check if image exists
    const [imageExists, setImageExists] = useState(false);
    const [pcommImageExists, setPcommImageExists] = useState(null);
    const personalImagePath = API_URL + `/serve/images/personal/${pgpid}.jpg`
    const pcommImagePath = API_URL + `/serve/images/pcomm/${pgpid}.jpg`
    const defaultImagePath = API_URL + `/serve/images/default.jpg`

    useEffect(() => {
        checkImageExists(personalImagePath)
            .then(exists => setImageExists(exists));
        checkImageExists(pcommImagePath)
            .then(exists => setPcommImageExists(exists));
    }, [personalImagePath, pcommImagePath, pgpid]);

    const cardStyle = {
        backgroundImage: `url(${ pcommImageExists ? pcommImagePath : imageExists ? personalImagePath : defaultImagePath })`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
    };

    const handleProfileClick = () => {
        logEvent('ProfileCard', 'Click', `Profile clicked: ${pgpid}`);
    };

    return (
        <div className="profile-card" style={cardStyle}>
            {pgpid ? 
                <Link to={`/profile/${pgpid}`} onClick={handleProfileClick}  className="profile-name">{name}</Link> :
                <div className="profile-name">{name}</div>}
        </div>
    );
}
