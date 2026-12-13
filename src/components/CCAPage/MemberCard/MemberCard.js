import { Link } from "react-router-dom";
import "./MemberCard.scss";
import { useContext } from "react";
import SearchContext from "../../../context/SearchContext";
import ProfileCard from "../../Profile/ProfileComponents/ProfileCard/ProfileCard";

export default function MemberCard(props) {
    const { id, name, label } = props;
    const searchData = useContext(SearchContext)
    return (
        <Link to={`/profile/${id}`}>
        <div className="member" title={name} onClick={() => searchData.setRecentVisits([...searchData?.recentVisits, {people_id : id, display_name : name }])}>
            <div className="member-item">
                <ProfileCard pgpid={id} name={name} />
            </div>

            { label ? <div className="label">{label}  </div> : <></>}
        </div>
        </Link>
    );
}
