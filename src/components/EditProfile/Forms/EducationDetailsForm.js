import { useState, useContext } from 'react';
import Accordion from "../../../common/Accordion/Accordion";
import FormContext from "../../../context/FormContext";
import FormInput from '../../../common/FormComponents/FormInput/FormInput';
import FormSelect from '../../../common/FormComponents/FormSelect/FormSelect';
import FormTextArea from '../../../common/FormComponents/FormTextArea/FormTextArea';
import Button from '../../../common/Input/Button/Button';
import { degreeOptions, fieldOfEduOptions, gradSpecializationOptions, monthOptions, yearOptions } from '../../constants';

export default function EducationDetailsForm({isExpanded = false}) {

    const [showPostGradForm, setShowPostGradForm] = useState(true);
    const { educationFormData, handleEducationFormChange, handleEducationFormSubmit } = useContext(FormContext);

    const onInputChange = (name, value) => {
        handleEducationFormChange(name, value);
    };

    const onFormSubmit = (e) => {
        e.preventDefault();
        handleEducationFormSubmit();
    };

	const togglePostGradForm = () => {
		setShowPostGradForm(!showPostGradForm);
	
		if (showPostGradForm) {
			// Reset post-graduation details when the form is hidden
			handleEducationFormChange('postGradDegree', '');
			handleEducationFormChange('postGradSpecialization', '');
			handleEducationFormChange('postGradField', '0');
			handleEducationFormChange('postGradInstitute', '');
			handleEducationFormChange('postGradInstituteLocation', '');
			handleEducationFormChange('postGradDuration', '');
			handleEducationFormChange('postGradStartMonth', '0');
			handleEducationFormChange('postGradStartYear', '0');
			handleEducationFormChange('postGradEndMonth', '0');
			handleEducationFormChange('postGradEndYear', '0');
			handleEducationFormChange('postGradMarks', '');
			handleEducationFormChange('postGradMaxMarks', '');
		}
	};

    const certOptions = [
		{ value: '0', label: 'Select' },
        { value: 'CFA', label: 'CFA' },
        { value: 'FRM', label: 'FRM' },
        { value: 'NCFM', label: 'NCFM' },
		{ value: 'NISM', label: 'NISM' },
        { value: 'Other', label: 'Other' }
    ];

	return (
		<form className="education-details pd-25 card" onSubmit={onFormSubmit}>
			<Accordion title="Education Details" isExpanded={isExpanded}>
				<div className="column-container">
					<div className="column">
						<FormInput
							label="CAT Percentile:"
							type="number"
							name="catPercentile"
							value={educationFormData.catPercentile}
							onChange={onInputChange}
							placeholder="e.g. 97.76"
							required={true}
						/>
					</div>
					<div className="column">
						<FormInput
							label="Marks in 10th (out of 100):"
							type="number"
							name="marks10th"
							value={educationFormData.marks10th}
							onChange={onInputChange}
							placeholder="e.g. 97.76"
							required={true}
						/>
						<FormInput
							label="Marks in 12th (out of 100):"
							type="number"
							name="marks12th"
							value={educationFormData.marks12th}
							onChange={onInputChange}
							placeholder="e.g. 97.76"
							required={true}
						/>
					</div>
				</div>
				<h3 className="heading">Graduation Details</h3>
				<div className="column-container">
					<div className="column">
						<FormSelect
							label="Graduation Degree:"
							name="gradDegree"
							value={educationFormData.gradDegree}
							onChange={onInputChange}
							options={degreeOptions}
							required={true}
						/>
						<FormSelect
							label="Graduation Specialization:"
							name="gradSpecialization"
							value={educationFormData.gradSpecialization}
							onChange={onInputChange}
							options={gradSpecializationOptions}
							required={true}
						/>
						<FormSelect
							label="Graduation Field of Education:"
							name="gradField"
							value={educationFormData.gradField}
							onChange={onInputChange}
							options={fieldOfEduOptions}
							required={true}
						/>
						<FormInput
							label="Graduation Institute (Full Name):"
							type="text"
							name="gradInstitute"
							value={educationFormData.gradInstitute}
							onChange={onInputChange}
							placeholder="Graduation Institute"
							required={true}
						/>
						<FormInput
							label="Graduation Institute Location:"
							type="text"
							name="gradInstituteLocation"
							value={educationFormData.gradInstituteLocation}
							onChange={onInputChange}
							placeholder="Institute Location"
							required={true}
						/>
						<FormInput
							label="Graduation Duration (in Years):"
							type="number"
							name="gradDuration"
							value={educationFormData.gradDuration}
							onChange={onInputChange}
							placeholder="e.g. 4"
							required={true}
						/>
					</div>
					<div className="column">
						<FormSelect
							label="Graduation Start Month:"
							name="gradStartMonth"
							value={educationFormData.gradStartMonth}
							onChange={onInputChange}
							options={monthOptions}
							required={true}
						/>
						<FormSelect
							label="Graduation Start Year:"
							name="gradStartYear"
							value={educationFormData.gradStartYear}
							onChange={onInputChange}
							options={yearOptions}
							required={true}
						/>
						<FormSelect
							label="Graduation End Month:"
							name="gradEndMonth"
							value={educationFormData.gradEndMonth}
							onChange={onInputChange}
							options={monthOptions}
							required={true}
						/>
						<FormSelect
							label="Graduation End Year:"
							name="gradEndYear"
							value={educationFormData.gradEndYear}
							onChange={onInputChange}
							options={yearOptions}
							required={true}
						/>
						<FormInput
							label="Graduation Obtained Marks:"
							type="number"
							name="gradMarks"
							value={educationFormData.gradMarks}
							onChange={onInputChange}
							placeholder="Obtained Marks"
							required={true}
						/>
						<FormInput
							label="Graduation Maximum Marks:"
							type="number"
							name="gradMaxMarks"
							value={educationFormData.gradMaxMarks}
							onChange={onInputChange}
							placeholder="Maximum Marks"
							required={true}
						/>
					</div>
				</div>
				<label className="toggle-Btn">
					<input
						type="checkbox"
						checked={showPostGradForm}
						onChange={togglePostGradForm}
					/>
					{showPostGradForm ? "Remove" : "Add"} Post Graduation Details
					<span className="checkmark"></span>
				</label>
				{showPostGradForm && (
					<>
						<h3 className="heading">Post - Graduation Details</h3>
						<div className="column-container">
							<div className="column">
								<FormInput
									label="Post Graduation Degree:"
									type="text"
									name="postGradDegree"
									value={educationFormData.postGradDegree}
									onChange={onInputChange}
									placeholder="Degree Name"
								/>
								<FormInput
									label="Post Graduation Specialization:"
									type="text"
									name="postGradSpecialization"
									value={educationFormData.postGradSpecialization}
									onChange={onInputChange}
									placeholder="Specialization"
								/>
								<FormSelect
									label="Post Graduation Field of Specialization:"
									name="postGradField"
									value={educationFormData.postGradField}
									onChange={onInputChange}
									options={fieldOfEduOptions}
								/>
								<FormInput
									label="Post Graduation Institute (Full Name):"
									type="text"
									name="postGradInstitute"
									value={educationFormData.postGradInstitute}
									onChange={onInputChange}
									placeholder="Institute Name"
								/>
								<FormInput
									label="Post Graduation Institute Location:"
									type="text"
									name="postGradInstituteLocation"
									value={educationFormData.postGradInstituteLocation}
									onChange={onInputChange}
									placeholder="Institute Location"
								/>
								<FormInput
									label="Graduation Duration (in Years):"
									type="number"
									name="postGradDuration"
									value={educationFormData.postGradDuration}
									onChange={onInputChange}
									placeholder="e.g. 2"
								/>
							</div>
							<div className="column">
								<FormSelect
									label="Post Graduation Start Month:"
									name="postGradStartMonth"
									value={educationFormData.postGradStartMonth}
									onChange={onInputChange}
									options={monthOptions}
								/>
								<FormSelect
									label="Post Graduation Start Year:"
									name="postGradStartYear"
									value={educationFormData.postGradStartYear}
									onChange={onInputChange}
									options={yearOptions}
								/>
								<FormSelect
									label="Post Graduation End Month:"
									name="postGradEndMonth"
									value={educationFormData.postGradEndMonth}
									onChange={onInputChange}
									options={monthOptions}
								/>
								<FormSelect
									label="Post Graduation End Year:"
									name="postGradEndYear"
									value={educationFormData.postGradEndYear}
									onChange={onInputChange}
									options={yearOptions}
								/>
								<FormInput
									label="Post Graduation Obtained Marks:"
									type="number"
									name="postGradMarks"
									value={educationFormData.postGradMarks}
									onChange={onInputChange}
									placeholder="Obtained Marks"
								/>
								<FormInput
									label="Post Graduation Maximum Marks:"
									type="number"
									name="postGradMaxMarks"
									value={educationFormData.postGradMaxMarks}
									onChange={onInputChange}
									placeholder="Maximum Marks"
								/>
							</div>
						</div>
					</>
				)}
				<h3 className="heading">Certification Details</h3>
				<div className="column-container">
					<div className="column">
						<FormSelect
							label="Certification:"
							name="certification"
							value={educationFormData.certification}
							onChange={onInputChange}
							options={certOptions}
						/>
						<FormInput
							label={`Certification (Other) - [Enter if anything apart from the field above]:`}
							type="text"
							name="certOther"
							value={educationFormData.certOther}
							onChange={onInputChange}
							placeholder="Others"
						/>
					</div>
					<div className="column">
						<FormTextArea
							label="Additional Academic Information:"
							name="additionalAcadInfo"
							value={educationFormData.additionalAcadInfo}
							onChange={onInputChange}
							placeholder="Type here.."
						/>
					</div>
				</div>
				<Button label="Submit" type="submit" />
			</Accordion>
		</form>
	);
}
