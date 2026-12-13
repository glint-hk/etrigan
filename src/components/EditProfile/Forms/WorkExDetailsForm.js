import { useContext } from 'react';
import Accordion from "../../../common/Accordion/Accordion";
import FormContext from "../../../context/FormContext";
import FormInput from '../../../common/FormComponents/FormInput/FormInput';
import FormSelect from '../../../common/FormComponents/FormSelect/FormSelect';
import FormTextArea from '../../../common/FormComponents/FormTextArea/FormTextArea';
import Button from '../../../common/Input/Button/Button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleXmark } from '@fortawesome/free-solid-svg-icons';
import { funcAreaOptions, industryOptions } from '../../constants';

export default function WorkExDetailsForm({isExpanded = false}) {

    const { workExFormData, handleWorkExFormChange, handleWorkExFormSubmit } = useContext(FormContext);

    const onInputChange = (name, value) => {
        handleWorkExFormChange(name, value);
    };

    const onFormSubmit = (e) => {
        e.preventDefault();
        handleWorkExFormSubmit();
    };

    const workExperienceEntries = Array.isArray(workExFormData.workExperienceEntries) 
        ? workExFormData.workExperienceEntries 
        : [];

    const addOrganization = () => {
        // Only 5 entries allowed
        if (workExFormData.workExperienceEntries.length >= 5) {
            alert("A maximum of five work experience entries can be added.");
            return;
        }

        const newOrganization = {
            industry: '',
            company: '',
            functional_area: '',
            // targetIndustry: '',
            designation: '',
            // jobPosition: '',
            duration_months: '',
            from_date: '',
            to_date: '',
            awards: ''
        };

        handleWorkExFormChange('workExperienceEntries', [...workExFormData.workExperienceEntries, newOrganization]);
    };

    const removeOrganization = (index) => {
        const filteredOrganizations = workExFormData.workExperienceEntries.filter((_, orgIndex) => orgIndex !== index);
        handleWorkExFormChange('workExperienceEntries', filteredOrganizations);
    };

    const handleChange = (e, index, field) => {
        const updatedOrganizations = workExFormData?.workExperienceEntries.map((org, orgIndex) => {
            if (index === orgIndex) {
                return { ...org, [field]: e };
            }
            return org;
        });
        handleWorkExFormChange('workExperienceEntries', updatedOrganizations);
    };

	return (
		<form className="workex-details pd-25 card" onSubmit={onFormSubmit}>
			<Accordion title="Work Ex. Details" isExpanded={isExpanded}>
				<div className="column-container">
					<FormInput
						label="Total Work Ex. Duration (in Months):"
						type="number"
						name="workExDuration"
                        placeholder="0"
						value={workExFormData.workExDuration}
						onChange={onInputChange}
						disabled={true}
					/>
				</div>
                {workExperienceEntries.map((organization, index) => (
                   
                    <div key={index}>
                        <div className="heading-container">
                            <h3 className="heading">Details of Organization {index + 1}</h3>
                            {index !== 0 && (
                                <button 
                                    type="button" 
                                    className="btn"
                                    onClick={() => removeOrganization(index)}
                                >
                                    <FontAwesomeIcon icon={faCircleXmark} />
                                </button>
                            )}
                        </div>
                        <div className="column-container">
                            <div className="column">
                                <FormSelect
                                    label="Industry:"
                                    name="industry"
                                    value={organization?.industry}
                                    onChange={(name, value) => handleChange(value, index, name)}
                                    options={industryOptions}
                                    required={true}
                                />
                                <FormInput
                                    label="Full Name of the Organization:"
                                    type="text"
                                    name="company"
                                    value={organization?.company}
                                    onChange={(name, value) => handleChange(value, index, name)}
                                    placeholder="Organization Name"
                                    required={true}
                                />
                                <FormSelect
                                    label="Functional Area:"
                                    name="functional_area"
                                    value={organization?.functional_area}
                                    onChange={(name, value) => handleChange(value, index, name)}
                                    options={funcAreaOptions}
                                />
                                <FormInput
                                    label="Designation:"
                                    type="text"
                                    name="designation"
                                    value={organization?.designation}
                                    onChange={(name, value) => handleChange(value, index, name)}
                                    placeholder="Designation"
                                    required={true}
                                />
                                {/* <FormInput
                                    label="Job Position:"
                                    type="text"
                                    name="jobPosition"
                                    value={organization.jobPosition}
                                    onChange={(e) => handleChange(e, index, 'jobPosition')}
                                    placeholder="Internal Role within Team"
                                /> */}
                            </div>
                            <div className="column">
                                {/* <FormInput
                                    label="Target Industry of the Projects (e.g. a person making financial software for TCS should mention 'Finance' here)"
                                    type="text"
                                    name="targetIndustry"
                                    value={organization.targetIndustry}
                                    onChange={(e) => handleChange(e, index, 'targetIndustry')}
                                    placeholder="None"
                                    required={true}
                                /> */}
                                <FormInput
                                    label="Duration (in Months)"
                                    type="number"
                                    name="duration_months"
                                    value={organization?.duration_months}
                                    onChange={(name, value) => handleChange(value, index, name)}
                                    placeholder="e.g. 13"
                                    required={true}
                                />
                                <FormInput
                                    label="From:"
                                    type="date"
                                    name="from_date"
                                    value={organization?.from_date}
                                    onChange={(name, value) => handleChange(value, index, name)}
                                    required={true}
                                />
                                <FormInput
                                    label="To:"
                                    type="date"
                                    name="to_date"
                                    value={organization?.to_date}
                                    onChange={(name, value) => handleChange(value, index, name)}
                                    required={true}
                                />
                            </div> 
                            <FormTextArea
                                label="Work Ex. Awards / Achievements* - (Enter 'None' if nothing present):"
                                name="awards"
                                value={organization?.awards}
                                onChange={(name, value) => handleChange(value, index, name)}
                                placeholder="e.g. Employee of the Year"
                                // required={true}
                            />                  
                        </div>
                    </div>
                ))}
                <div style={{textAlign: 'center'}}>
                    <button type="button" 
                        className="btn"
                        onClick={addOrganization}
                    >Add New Details of Organization</button>
                </div>
				<Button label="Submit" type="submit" />
			</Accordion>
		</form>
	);
}
