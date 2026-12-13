import { Link } from "react-router-dom";
import "./BirthdaySection.scss";
import React from 'react';
import { useContext, useEffect, useState } from "react";
import ProfileCarousel from "../Profile/ProfileComponents/ProfileCarousel/ProfileCarousel";
import { fetchBirthdays } from "../../apis";
import AuthContext from "../../context/AuthContext";

export default function BirthdaySection(props) {

    const userAuthData = useContext(AuthContext)

    const [birthdayList, setBirthdayList] = useState([]);
    const [birthdayThisMonth, setBirthdayThisMonth] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const formatBirthdayObj = (obj) => {
        let curr = [];
        const monthMap = {
            "jan": "January",
            "feb": "February",
            "mar": "March",
            "apr": "April",
            "may": "May",
            "jun": "June",
            "jul": "July",
            "aug": "August",
            "sep": "September",
            "oct": "October",
            "nov": "November",
            "dec": "December",
        }
        for (let i = 0; i < obj.length;) {
            let j;
            const date = obj[i].actual_dob;
            const m = monthMap[date.slice(0, 3).toLowerCase()];
            const d = date.slice(4);
            let stu = [];
            let o = {
                date_heading: d + " " + m,
                students: []
            }
            for (j = i; j < obj.length; j++) {

                if (obj[i].actual_dob !== obj[j].actual_dob) {
                    break;
                }

                stu.push({
                    name: obj[j].display_name,
                    studentid: obj[j].studentid
                })
            }
            i = j;
            o.students = stu;
            curr.push(o);
        }

        return curr;
    }

    const getNextNBirthdays = async (days) => {
        setIsLoading(true);
        const res = await fetchBirthdays(days, userAuthData);
        if (res.success && res.data) {
            let obj = [];
            res.data.forEach((stu) => {
                obj.push({
                    people_id: stu.studentid,
                    display_name: stu.display_name
                })
            })
            setBirthdayList(obj);
        }
        setIsLoading(false);
    }

    const getBirthdaysNextMonth = async () => {
        setIsLoading(true);
        const res = await fetchBirthdays(15, userAuthData);
        if (res.success && res.data) {
            setBirthdayThisMonth(formatBirthdayObj(res.data));
        }
        setIsLoading(false);
    }

    useEffect(() => {
        birthdayList.length === 0 && getNextNBirthdays(0);
        birthdayThisMonth.length === 0 && getBirthdaysNextMonth();
    },[])

    if(isLoading) {
        return <div className="loading-container card"><div className="box"></div></div>
    }

    if ((birthdayList?.length || birthdayThisMonth?.length)) {
        
        return (
            <div id="birthdaySection" className={"card "} >
                <div>
                    {birthdayList?.length ? <div className="birthday-section mb-20">
                        <div className="heading">
                            Birthdays
                        </div>
                        <div className="carousal-section">
                            <ProfileCarousel profileList={birthdayList} hideDots />
                        </div>
                    </div> : <></>}
                    {birthdayThisMonth?.length > 0 ? <div className="birthday-section">
                        <div className="heading">
                            Birthdays This Month
                        </div>
                        <div className="birthdays-next">

                            {
                                birthdayThisMonth?.map((nextDate, index) => {

                                    return <React.Fragment key={`birthday_${index}`}><div className="date" key={`date_${index}`}>
                                        {nextDate.date_heading}
                                    </div>
                                        <div className="name">
                                            {nextDate.students.map((stu) => {
                                                return <Link key={`student_${stu.studentid}`} to={`/profile/${stu.studentid}`}><div>{stu.name}</div></Link>
                                            })}
                                        </div>
                                    </React.Fragment>
                                })
                            }

                        </div>
                    </div> : <></>}
                </div>
            </div>
        );
    }

    return <></>
}
