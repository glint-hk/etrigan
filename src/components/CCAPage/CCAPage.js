import { useContext, useEffect, useState } from "react";
import "./CCAPage.scss";
import ProfileCard from "../Profile/ProfileComponents/ProfileCard/ProfileCard";
import { useParams } from "react-router";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation, faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import AuthContext from "../../context/AuthContext";
import { fetchCCAData, fetchTeamMembers, checkImageExists, API_URL } from "../../apis";

export default function CCAPage() {
    const { ccaid } = useParams();
    const userAuthData = useContext(AuthContext);
    const showCCAs = userAuthData?.data?.type === "professor" ? false : true;
    const [CCAData, setCCAData] = useState(null);
    const [teamMembers, setTeamMembers] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const getCCADetails = async () => {
        const res = await fetchCCAData(ccaid, userAuthData);
        if (res.success && res.data) {
            setCCAData(res.data);
        } else {
            setCCAData(null);
        }
    }

    const getTeamMembers = async () => {
        const res = await fetchTeamMembers(ccaid, userAuthData);
        if (res.success && res.data) {
            console.log(res.data)
            setTeamMembers(res.data);
        } else {
            setTeamMembers(null);
        }
    }

    const getCCAPageDetails = async () => {
        setIsLoading(true);
        await Promise.all([getCCADetails(), getTeamMembers()]);
        setIsLoading(false);
    }

    useEffect(() => {
        getCCAPageDetails();
    }, [ccaid])

    // Check if image exists
    const [imageExists, setImageExists] = useState(false);
    const defaultImagePath = API_URL + `/serve/images/default_team.jpg`
    const imagePath = API_URL + `/serve/images/cca/${ccaid}.jpg`
    useEffect(() => {
        checkImageExists(imagePath)
            .then(exists => setImageExists(exists));
    }, [ccaid]);

    if (isLoading) {
        return <div className="loading-container card"><div className="box"></div></div>
    }

    if ((CCAData || teamMembers)) {
        return (
            <div id="cca">
                <div className="card">
                    <div className="container">
                        <div className="cca-main">
                            <img src={imageExists ? imagePath : defaultImagePath} 
                                alt="profile-pic" 
                                className="cca-logo" />
                            <div className="cca-info">
                                <h1 className="cca-name">{CCAData.teamname}</h1>
                                <a className="cca-email" href={`mailto:${CCAData.teamemail}`}>
                                    <FontAwesomeIcon className="icon" icon={faEnvelope} />
                                    {CCAData.teamemail}
                                    {/* <FontAwesomeIcon className="icon" icon={faArrowUpRightFromSquare} /> */}
                                </a>
                                <p className="cca-desc">{CCAData.teamdesc}</p>
                            </div>
                            <div className="cca-members">
                                <div className="heading">
                                    Members
                                </div>
                                <div className="members">
                                    {
                                        teamMembers && teamMembers.map((member) => {
                                            return <div className="member-item">
                                                <ProfileCard pgpid={member.studentid} name={member.display_name} />
                                            </div>
                                        })
                                    }

                                </div>
                            </div>
                        </div>
                        <div className="cca-announcement">
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return <div className="error-container card">
        <p className="icon"><FontAwesomeIcon icon={faCircleExclamation} /></p>
        <h1>Oops!</h1>
        <p className="text">
            Etrigan can't find what you're summoning!
        </p>
        {/* <p className="error-message">{error}</p> */}
        <Link className="cta-btn" to="../../">Go back to home</Link>
    </div>;
}
