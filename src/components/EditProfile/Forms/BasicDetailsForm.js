import { useContext } from 'react';
import Accordion from "../../../common/Accordion/Accordion";
import FormContext from "../../../context/FormContext";
import FormInput from '../../../common/FormComponents/FormInput/FormInput';
import FormSelect from '../../../common/FormComponents/FormSelect/FormSelect';
import FormTextArea from '../../../common/FormComponents/FormTextArea/FormTextArea';
import Button from '../../../common/Input/Button/Button';
import { stateOptions } from '../../constants';

export default function BasicDetailsForm({isExpanded = false}) {

    const { basicFormData, handleBasicFormChange, handleBasicFormSubmit } = useContext(FormContext);

    const onInputChange = (name, value) => {
        handleBasicFormChange(name, value);
    };

    const onFormSubmit = (e) => {
        e.preventDefault();
        handleBasicFormSubmit();
    };

    const batchOptions = [
        { value: '0', label: 'Select' },
        { value: 'faculty', label: 'Faculty' },
        { value: 'fpm', label: 'FPM' },
        { value: 'exchange', label: 'Exchange' },
        { value: 'wmp', label: 'WMP' },
        { value: 'ipmx', label: 'IPMX' },
        { value: 'pgpsm', label: 'PGPSM' },
        { value: 'abm', label: 'ABM' },
        { value: 'pgp', label: 'PGP' }
    ];

    const genderOptions = [
        { value: '0', label: 'Select' },
        { value: 'Male', label: 'Male' },
        { value: 'Female', label: 'Female' },
        { value: 'Other', label: 'Other' },
    ]; 
    
    const maritalStatusOptions = [
        { value: '0', label: 'Select' },
        { value: 'Single', label: 'Single' },
        { value: 'Married', label: 'Married' }
    ]; 

    const getBatch = (batch) => {
        if(!batch) return '0'
        if(batch.includes('faculty')) return 'faculty';
        else if(batch.includes('wmp')) return 'wmp';
        else if(batch.includes('exchange')) return 'exchange';
        else if(batch.includes('fpm')) return 'fpm';
        else if(batch.includes('ipmx')) return 'ipmx';
        else if(batch.includes('pgpsm')) return 'pgpsm';
        else if(batch.includes('abm')) return 'abm';
        else if(batch.includes('pgp')) return 'pgp';
        else return '0'
    }

	return (
		<form className="basic-details pd-25 card" onSubmit={onFormSubmit}>
			<Accordion title="Personal Details" isExpanded={isExpanded}>
                <div className="column-container">
                    <div className="column">
                        <FormInput
                            label="First Name:"
                            type="text"
                            name="firstName"
                            value={basicFormData.firstName}
                            onChange={onInputChange}
                            placeholder="First Name"
                            required={true}
                        />
                        <FormInput
                            label="Middle Name:"
                            type="text"
                            name="middleName"
                            value={basicFormData.middleName}
                            onChange={onInputChange}
                            placeholder="Middle Name"
                        />
                        <FormInput
                            label="Last Name:"
                            type="text"
                            name="lastName"
                            value={basicFormData.lastName}
                            onChange={onInputChange}
                            placeholder="Last Name"
                            required={true}
                        />
                        <FormInput
                            label="Official Date of Birth (for official purposes):"
                            type="date"
                            name="officialDOB"
                            value={basicFormData.officialDOB}
                            onChange={onInputChange}
                            required={true}
                        />
                    </div>
                    <div className="column">
                        <FormSelect
                            label="Batch:"
                            name="batch"
                            value={getBatch(basicFormData.batch)}
                            onChange={onInputChange}
                            options={batchOptions}
                            required={true}
                        />
                        <FormSelect
                            label="Gender:"
                            name="gender"
                            value={basicFormData.gender ? basicFormData.gender : '0'}
                            onChange={onInputChange}
                            options={genderOptions}
                            required={true}
                        />
                        <FormSelect
                            label="Marital Status:"
                            name="maritalStatus"
                            value={basicFormData.maritalStatus ? basicFormData.maritalStatus : '0'}
                            onChange={onInputChange}
                            options={maritalStatusOptions}
                            required={false}
                        />
                        <FormInput
                            label="Actual Date of Birth (if Different from official):"
                            type="date"
                            name="actualDOB"
                            value={basicFormData.actualDOB}
                            onChange={onInputChange}
                        />
                    </div>
                </div>
                <h3 className="heading">Contact Details</h3>
				<div className="column-container">
                    <div className="column">  
                        <FormTextArea
                            label="Permanent Address:"
                            name="permanentAddress"
                            value={basicFormData.permanentAddress}
                            onChange={onInputChange}
                            placeholder="Permanent Address"
                            required
                        />
                        <FormInput
                            label="City:"
                            type="text"
                            name="city"
                            value={basicFormData.city}
                            onChange={onInputChange}
                            placeholder="City"
                            required={true}
                        />
                        <FormInput
                            label="Pincode:"
                            type="number"
                            name="pincode"
                            value={basicFormData.pincode}
                            onChange={onInputChange}
                            placeholder="Pincode"
                            required={true}
                        />
                        <FormSelect
                            label="State:"
                            name="state"
                            value={basicFormData.state}
                            onChange={onInputChange}
                            options={stateOptions}
                            required={true}
                        />
                    </div>
                    <div className="column">
                        <FormInput
                            label="Country:"
                            type="text"
                            name="country"
                            value={basicFormData.country}
                            onChange={onInputChange}
                            placeholder="Country"
                            required={true}
                        />
                        <FormInput
                            label="Residence Mobile No.:"
                            type="tel"
                            name="residencePhone"
                            value={basicFormData.residencePhone}
                            onChange={onInputChange}
                            placeholder="e.g. 8299258697"
                            pattern="\d{10}"
                            // required={true}
                        />
                        <FormInput
                            label="Personal E-mail Id (not Insti Mail Id):"
                            type="email"
                            name="personalEmail"
                            value={basicFormData.personalEmail}
                            onChange={onInputChange}
                            placeholder="e.g. abcxyz@gmail.com"
                            required={true}
                        />
                        <FormInput
                            label="Your Mobile No:"
                            type="tel"
                            name="mobileNo"
                            value={basicFormData.mobileNo}
                            onChange={onInputChange}
                            placeholder="e.g. 8299258697"
                            pattern="\d{10}"
                            required={true}
                        />
                        <FormInput
                            label="Hostel Room No:"
                            type="number"
                            name="hostelRoomNo"
                            value={basicFormData.hostelRoomNo}
                            onChange={onInputChange}
                            placeholder="e.g. 16053"
                            required={true}
                        />  
                    </div>
				</div>
                <h3 className="heading">Emergency Contact Details</h3>
                <div className="column-container">
                    <div className="column">
                        <FormInput
                            label="In case of Emergency, Contact:"
                            type="text"
                            name="emergencyContactName"
                            value={basicFormData.emergencyContactName}
                            onChange={onInputChange}
                            placeholder="Name of IIML friend"
                            required={true}
                        />
                    </div>
                    <div className="column">
                        <FormInput
                            label="Phone no. of Emergency Contact:"
                            type="tel"
                            name="emergencyContactPhone"
                            value={basicFormData.emergencyContactPhone}
                            onChange={onInputChange}
                            placeholder="e.g. 8299258697"
                            pattern="\d{10}"
                            required={true}
                        />
                    </div>
                </div>
                <Button label="Submit" type="submit" />
			</Accordion>
		</form>
	);
}
