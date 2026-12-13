import { useContext, useEffect, useState } from "react";
import "./../CCAPage/CCAPage.scss";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import AuthContext from "../../context/AuthContext";
import { fetchRepresentativeData } from "../../apis";
import MemberCard from "../CCAPage/MemberCard/MemberCard";
import "./SportsPage.scss";

export default function SportsPage() {
    const rep_type = {
        "badminton": "Badminton",
        "basketball": "Basketball",
        "carrom": "Carrom",
        "chess": "Chess",
        "cricket": "Cricket",
        "football": "Football",
        "futsal": "Futsal",
        "hockey": "Hockey",
        "kabaddi": "Kabaddi",
        "khokho": "KhoKho",
        "lawntennis": "Lawn Tennis",
        "powerlifting": "Powerlifting",
        "snooker": "Snooker",
        "squash": "Squash",
        "swimming": "Swimming",
        "tabletennis": "Table Tennis",
        "throwball": "Throwball",
        "ultimatefrisbee": "Ultimate Frisbee",
        "volleyball": "Volleyball"
    };
    const userAuthData = useContext(AuthContext);
    const [teamMembers, setTeamMembers] = useState({});
    const [isLoading, setIsLoading] = useState(true);

    const getTeamMembers = async () => {
        setIsLoading(true);
        const members = {};
        for (const key in rep_type) {
            const res = await fetchRepresentativeData(rep_type[key], userAuthData);
            if (res.success && res.data) {
                members[key] = res.data;
            } else {
                members[key] = [];
            }
        }
        setTeamMembers(members);
        setIsLoading(false);
    };

    useEffect(() => {
        getTeamMembers();
    }, [userAuthData]);

    if (isLoading) {
        return <div className="loading-container card"><div className="box"></div></div>
    }

    const hasMembers = Object.values(teamMembers).some(members => members.length > 0);
    if (!hasMembers) {
        return (
            <div className="error-container card">
                <p className="icon"><FontAwesomeIcon icon={faCircleExclamation} /></p>
                <h1>Oops!</h1>
                <p className="text">
                    Data is not available. Try refreshing the page. Please contact Team SynapsE if this error persists.
                </p>
                <Link className="cta-btn" to="../../">Go back to home</Link>
            </div>
        );
    }

    return (
        <div id="cca" className="sports-page">
            {Object.keys(teamMembers).map((key) => {
                const members = teamMembers[key];

                const sortedMembers = [
                    ...members.filter(member => member.rep_position.toLowerCase().startsWith("captain (m)")),
                    ...members.filter(member => member.rep_position.toLowerCase().startsWith("captain (w)")),
                    ...members.filter(member => member.rep_position.toLowerCase().startsWith("vice-captain (m)")),
                    ...members.filter(member => member.rep_position.toLowerCase().startsWith("vice-captain (w)")),
                    ...members.filter(member => member.rep_position.toLowerCase() === "captain"),
                    ...members.filter(member => member.rep_position.toLowerCase() === "vice-captain"),
                ];

                return (
                    <div key={key} className="card">
                        <div className="container sports-rep-container">
                            <div className="cca-main">
                                <div className="cca-members rep-members-container">
                                    <div className="heading">
                                        {rep_type[key]}
                                    </div>
                                    <div className="members rep-members">
                                        {sortedMembers.map((member) => (
                                            <MemberCard
                                                key={member.peopleid}
                                                id={member.peopleid}
                                                name={member.display_name}
                                                label={member.rep_position}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
