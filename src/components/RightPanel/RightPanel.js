import "./RightPanel.scss";
// import { useContext } from "react";
import BirthdaySection from "./BirthdaySection";
import TopProfiles from "./TopProfiles";
// import SearchContext from "../../context/SearchContext";

export default function RightPanel(props) {

    // const searchData = useContext(SearchContext);

    // console.log(searchData?.recentVisits, 9999999999);
    return <div id="rightPanel">
        <TopProfiles />
        <BirthdaySection />
    </div>
}
