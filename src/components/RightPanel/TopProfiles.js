import "./BirthdaySection";
import { useContext, useEffect, useState } from "react";
import ProfileCarousel from "../Profile/ProfileComponents/ProfileCarousel/ProfileCarousel";
import { fetchTopProfiles } from "../../apis";
import AuthContext from "../../context/AuthContext";

export default function TopProfiles(props) {

    const userAuthData = useContext(AuthContext);
    const [topProfiles, setTopProfiles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const getTopProfiles = async () => {
        setIsLoading(true);
        const res = await fetchTopProfiles(userAuthData);
        if (res.success && res.data) {
            const obj = res.data.map((stu) => ({
                people_id: stu.people_id,
                display_name: stu.display_name
            }));
            setTopProfiles(obj);
        }
        setIsLoading(false);
    }

    useEffect(() => {
        topProfiles.length === 0 && getTopProfiles();
    },[])

    if (isLoading) {
        return <div className="loading-container card"><div className="box"></div></div>
    }

    if (topProfiles?.length) {
        return <div id="topProfiles" className="card">
            <div>
                {topProfiles?.length ? <div className="birthday-section">
                    <div className="heading">
                        MOST VIEWED PROFILES
                    </div>
                    <div className="carousal-section">
                        <ProfileCarousel profileList={topProfiles} hideDots />
                    </div>
                </div> : <></>}
            </div>
        </div>
    }
}
