
import { useContext, useState } from "react";
import FormInput from "../../common/FormComponents/FormInput/FormInput";
import FormSelect from "../../common/FormComponents/FormSelect/FormSelect";
import Button from "../../common/Input/Button/Button";
import { ReactComponent as Close } from "./../../assets/cross.svg";
import * as options from '../constants';
import "./SearchModal.scss"
import { advancedSearch } from "../../apis";
import AuthContext from "../../context/AuthContext";
import SearchContext from "../../context/SearchContext";
import { useNavigate } from "react-router-dom";
import { validateIfKeysAreEmpty } from "../utilities";
import { motion } from 'framer-motion';
import { toast } from "react-toastify";
import { logEvent } from "../../ga";

export default function SearchModal(props) {

    const navigate = useNavigate();
    const { closeModal } = props;
    const userAuthData = useContext(AuthContext);
    const searchData = useContext(SearchContext)

    const [searchQuery, setSearchQuery] = useState(options.searchQueryInit);
    // const searchQuery = 

    const onInputChange = (name, value) => {
        // handleProfileFormChange(name, value);
        console.log(name, value);
        setSearchQuery(prev =>
            ({ ...prev, [name]: value })
        )
    };

    const closeModalAfterResults = () => {
        closeModal && closeModal();
        navigate('searchresults');
    }

    const onSubmit = async (e) => {
        e.preventDefault();
        logEvent('AdvancedSearch', 'Submit', 'Advanced search form submitted');
        if(!validateIfKeysAreEmpty(searchQuery)) {
            alert('All fieds are empty');
            return
        }
        const res = await advancedSearch({data : searchQuery}, userAuthData);
        if(res.success && res.data) {
            searchData.setSearchData(res.data, closeModalAfterResults);
        } else if(res.success && !res.data) {  
            toast.info("No results found !");
        } else {
            toast.error("Unexpected Error Occurred. Please refresh.")
        }
    }

    const containerVariants = {
        hidden: { opacity: 0, scale: 0.9 },
        visible: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.9 },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: -20 },
        visible: { opacity: 1, y: 0 },
    };

    return (
        // <RouterProvider router={router} />
        <motion.div 
            id="searchModal"
            className="modal"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={containerVariants}
            transition={{ duration: 0.2 }}
        >
                <div className="container">
                    <div className="close-button" > <Close width={30} height={30} onClick={closeModal} /> </div>
                    <div className="search-container">
                        <form onSubmit={onSubmit}>
                            <div className="column-container">
                                <motion.div className="column" variants={itemVariants}>
                                    <FormInput
                                        label="Name : "
                                        type="text"
                                        name="name"
                                        value={searchQuery.name}
                                        onChange={onInputChange}
                                        placeholder="Name"
                                    // maxLength={15}
                                    />

                                    <FormSelect
                                        label="Summers Functional Area"
                                        name="summers_functional_area"
                                        value={searchQuery.summers_functional_area}
                                        onChange={onInputChange}
                                        options={options.funcAreaOptions}
                                    // required={true}
                                    />

                                    <FormInput
                                        label="Summer Intern :"
                                        type="text"
                                        name="summers"
                                        value={searchQuery.summers}
                                        onChange={onInputChange}
                                        placeholder="e.g. Walmart"
                                        maxLength={250}
                                    />
                                    
                                    <FormInput
                                        label="Graduation Institute"
                                        type="text"
                                        name="gradinsti"
                                        value={searchQuery.gradinsti}
                                        onChange={onInputChange}
                                        placeholder="e.g. Some University"
                                    // maxLength={250}
                                    />
                                    <FormSelect
                                        label="Hostel"
                                        name="hostel"
                                        value={searchQuery.hostel}
                                        onChange={onInputChange}
                                        options={options.hostelOptions}
                                    // required={true}
                                    />
                                    <FormSelect
                                        label="State"
                                        name="state"
                                        value={searchQuery.state}
                                        onChange={onInputChange}
                                        options={options.stateOptions}
                                    // required={true}
                                    />
                                    <div className="inline">
                                        <FormSelect
                                            label="Specialization 1"
                                            name="spec1"
                                            value={searchQuery.spec1}
                                            onChange={onInputChange}
                                            options={options.specOptions}
                                        // required={true}
                                        />
                                        <FormSelect
                                            label="Specialization 2"
                                            name="spec2"
                                            value={searchQuery.spec2}
                                            onChange={onInputChange}
                                            options={options.specOptions}
                                        // required={true}
                                        />
                                    </div>

                                </motion.div>
                                <motion.div className="column" variants={itemVariants}>
                                    <FormInput
                                        label="City :"
                                        type="text"
                                        name="city"
                                        value={searchQuery.city}
                                        onChange={onInputChange}
                                        placeholder="Lucknow"
                                    />

                                    <FormSelect
                                        label="Work Experience :"
                                        name="workex"
                                        value={searchQuery.workex}
                                        onChange={onInputChange}
                                        options={options.workExOptions}
                                    // required={true}
                                    />
                                    
                                    <FormInput
                                        label="Contact Details :"
                                        name="mobile"
                                        value={searchQuery.mobile}
                                        onChange={onInputChange}
                                        placeholder="Mobile Number"
                                        maxLength={250}
                                    />
                            
                                    <FormInput
                                        label="Roll No :"
                                        type="text"
                                        name="roll"
                                        value={searchQuery.roll}
                                        onChange={onInputChange}
                                        placeholder="For eg : PGP40XXX"
                                    // maxLength={250}
                                    />
                                    <FormInput
                                        label="Room No : "
                                        type="text"
                                        name="room"
                                        value={searchQuery.room}
                                        onChange={onInputChange}
                                        placeholder="e.g. 1416"
                                    // maxLength={250}
                                    />

                                    <div className="inline">
                                        <FormSelect
                                            label="Birthday :"
                                            // type="number"
                                            name="day_dob"
                                            // placeholder="Date"
                                            value={searchQuery.day_dob}
                                            onChange={onInputChange}
                                            options={options.dayOptions}
                                            // required={true}
                                            // maxValue={31}
                                        />
                                        <FormSelect
                                            label=" "
                                            // type="number"
                                            name="month_dob"
                                            // placeholder="Month"
                                            value={searchQuery.month_dob}
                                            onChange={onInputChange}
                                            options={options.monthOptions}
                                            // required={true}
                                            // maxValue={12}
                                        />
                                        
                                    </div>
                                    
                                </motion.div>
                            </div>
                            <motion.div
                            variants={itemVariants}
                            transition={{ delay: 0.2 }}
                            >
                                <Button type="submit" label="Search" />
                            </motion.div>
                        </form>
                    </div>
                </div>
                {/* <div id='temp'>
                </div>

                <button onClick={printData}>Click</button> */}
        </motion.div>
    );
}
