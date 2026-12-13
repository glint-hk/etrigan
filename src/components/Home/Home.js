import RightPanel from "../RightPanel/RightPanel.js";
import Downloads from "./Downloads/Downloads.js";
import Essentials from "./Essentials/Essentials.js";
import EventsCarousal from "./EventsCarousel/EventsCarousel.js";
import "./Home.scss"
import { API_URL } from "../../apis.js";

export default function Home() {

    const images = [
    API_URL + '/serve/images/carousal/launching_etrigan3.jpg',

    ];

    return (
        <>
            <div className="middle-panel-home">
                <div className="events-carousal">
                    <EventsCarousal images={images} />
                </div>
                <div className="essentials card">
                    <Essentials />
                </div>
                <div className="downloads card">
                   <Downloads />
                </div>
                {/* <div className="feed-container">
                    <Feed/>
                </div> */}
            </div>
            <div className="right-panel-home ">
                <div>
                    <RightPanel />
                </div>
            </div>

        </>
    );
}
