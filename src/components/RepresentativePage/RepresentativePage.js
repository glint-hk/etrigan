import { useContext, useEffect, useState } from "react";
import "./../CCAPage/CCAPage.scss";
import { useParams } from "react-router";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import AuthContext from "../../context/AuthContext";
import { fetchRepresentativeData } from "../../apis";
import MemberCard from "../CCAPage/MemberCard/MemberCard";
import "./RepresentativePage.scss";

function sortTeamMembers(teamMembers){
    if(teamMembers && teamMembers.length > 0){
        if(teamMembers[0].rep_type === 'HR'){
            // get hostel no.
            const positions = [];
            for (let i = 1; i <= 18; i++) {
                positions.push(`Hostel ${i}`);
            }
            const sortedTeamMembers = [...teamMembers].sort((a, b) => {
                const indexA = positions.indexOf(a.rep_position);
                const indexB = positions.indexOf(b.rep_position);
                
                if (indexA === -1) return 1; // a is not in positions array, move to end
                if (indexB === -1) return -1; // b is not in positions array, move to end
              
                return indexA - indexB;
            });
            return sortedTeamMembers;
        }
        else if(teamMembers[0].rep_type === 'Senate'){
            // get hostel no.
            const positions = ['CEO', 'Senator'];
            const sortedTeamMembers = [...teamMembers].sort((a, b) => {
                const indexA = positions.indexOf(a.rep_position);
                const indexB = positions.indexOf(b.rep_position);
                
                if (indexA === -1) return 1; // a is not in positions array, move to end
                if (indexB === -1) return -1; // b is not in positions array, move to end
              
                return indexA - indexB;
            });
            return sortedTeamMembers;
        }
        else if(teamMembers[0].rep_type === 'Student Council'){
            console.log(teamMembers)
            // get hostel no.
            const positions = ['President'];
            const sortedTeamMembers = [...teamMembers].sort((a, b) => {
                const indexA = positions.indexOf(a.rep_position);
                const indexB = positions.indexOf(b.rep_position);
                
                if (indexA === -1) return 1; // a is not in positions array, move to end
                if (indexB === -1) return -1; // b is not in positions array, move to end
              
                return indexA - indexB;
            });
            return sortedTeamMembers;
        }
        else if(teamMembers[0].rep_type === 'CR'){
            // PGP sections (CR-Section A, B, ...) first, then ABM and others
            const sortedTeamMembers = [...teamMembers].sort((a, b) => {
                const isSectionA = a.rep_position.startsWith('CR-Section');
                const isSectionB = b.rep_position.startsWith('CR-Section');

                if (isSectionA !== isSectionB) return isSectionA ? -1 : 1;
                return a.rep_position.localeCompare(b.rep_position);
            });
            return sortedTeamMembers;
        }
        else return teamMembers
    }
    else return teamMembers;
}

export default function RepresentativePage() {
    const rep_type = {
        "hostelreps": "HR",
        "studentcouncil": "Student Council",
        "senate": "Senate",
        "classreps": "CR",
    }
    const { reptype } = useParams();
    const userAuthData = useContext(AuthContext);
    const [teamMembers, setTeamMembers] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const getTeamMembers = async () => {
        setIsLoading(true);
        const res = await fetchRepresentativeData(rep_type[reptype], userAuthData);
        if (res.success && res.data) {
            setTeamMembers(res.data);
        } else {
            setTeamMembers([]);
        }
        setIsLoading(false);
    };

    useEffect(() => {
        getTeamMembers();
    }, [reptype, userAuthData]);

    if (isLoading) {
        return <div className="loading-container card"><div className="box"></div></div>
    }

    if (teamMembers && teamMembers.length) {
        return (
            <div id="cca">
                <div className="card">
                    <div className="container">
                        <div className="cca-main">
                            <div className="cca-members">
                                <div className="heading">
                                    {rep_type[reptype] === "HR" ? "Hostel Representatives" : rep_type[reptype] === "CR" ? "Class Representatives" : rep_type[reptype]}
                                </div>
                                <div className="members rep-members">
                                    {
                                        teamMembers && sortTeamMembers(teamMembers).map((member) => {
                                            return <MemberCard id={member.peopleid} name={member.display_name} label={member.rep_position} />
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
        <h1>There is no data!</h1>
        <p className="text">
            Data is not available because the elections have not happened yet. Please check back later.
        </p>
        {/* <p className="error-message">{error}</p> */}
        <Link className="cta-btn" to="../../">Go back to home</Link>
    </div>;
}
