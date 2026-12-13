import { useContext } from 'react';
import Accordion from "../../../common/Accordion/Accordion";
import FormContext from "../../../context/FormContext";
import FormInput from '../../../common/FormComponents/FormInput/FormInput';
import FormSelect from '../../../common/FormComponents/FormSelect/FormSelect';
import Button from '../../../common/Input/Button/Button';
import { clubOptions, committeeAIGOptions, electedRepOptions, CROptions, HROptions, funcAreaOptions, interestOptions, specOptions, stexOptions } from '../../constants';

export default function IIMLSpecificForm({isExpanded = false}) {

    const { instiFormData, handleInstiFormChange, handleInstiFormSubmit } = useContext(FormContext);

    // const onInputChange = (name, value) => {
	// 	const noneValue = 'None';
	
	// 	// Check for Secretary selection
	// 	if (name === 'councilSec' && value !== noneValue) {
	// 		handleInstiFormChange('HRRep', noneValue);
	// 		handleInstiFormChange('CRRep', noneValue);
	// 		handleInstiFormChange('club1', noneValue);
	// 		handleInstiFormChange('club2', noneValue);
	// 		handleInstiFormChange('committeeAIG', noneValue);
	// 	}
	// 	if(name === 'committeeAIG' && value !== noneValue) {
	// 		handleInstiFormChange('councilSec', noneValue);
	// 		handleInstiFormChange('club2', noneValue);
	// 	}
	// 	if (name === 'CRRep') {
	// 		handleInstiFormChange('HRRep', noneValue);
	// 	}
	// 	if (name === 'HRRep') {
	// 		handleInstiFormChange('CRRep', noneValue);
	// 	}
	// 	// Check for Club 1 or Club 2 selection
	// 	if ((name === 'club1' || name === 'club2') && value !== noneValue) {
	// 		handleInstiFormChange('councilSec', noneValue);
	// 		if(name === 'club2') handleInstiFormChange('committeeAIG', noneValue)
	// 	}

	// 	handleInstiFormChange(name, value);
	// };
	const onInputChange = (name, value) => {
		const none = 'None';

		// Current state snapshot for decisions
		const { committeeAIG, club1, club2, CRRep, HRRep } = instiFormData;

		// Start by writing the changed field
		handleInstiFormChange(name, value);

		// --- Enforce base rules ---

		// (A) HR & CR cannot both be selected (keep your existing intent)
		if (name === 'HRRep' && value !== none && CRRep && CRRep !== none) {
			handleInstiFormChange('CRRep', none);
		}
		if (name === 'CRRep' && value !== none && HRRep && HRRep !== none) {
			handleInstiFormChange('HRRep', none);
		}

		// (B) CRRep exception:
		//  - If CRRep is selected => allow MAX ONE student body: EITHER 1 club OR 1 committee/AIG.
		//    (We treat Committee and AIG as the same “student body” bucket for this rule.)
		const isCR = (name === 'CRRep' ? value !== none : (CRRep && CRRep !== none));
		if (isCR) {
			// If user just set a club, force committee/AIG to None and keep only ONE club.
			if ((name === 'club1' || name === 'club2') && value !== none) {
			handleInstiFormChange('committeeAIG', none);
			// Ensure only one club total
			if (name === 'club1' && club2 && club2 !== none) handleInstiFormChange('club2', none);
			if (name === 'club2' && club1 && club1 !== none) handleInstiFormChange('club1', none);
			}
			// If user just set committee/AIG, drop both clubs.
			if (name === 'committeeAIG' && value !== none) {
			handleInstiFormChange('club1', none);
			handleInstiFormChange('club2', none);
			}
			// If CRRep got selected now (from None → some value), also normalize existing picks:
			if (name === 'CRRep' && value !== none) {
			// Prefer committee/AIG if already set; else keep first non-None club.
			const hasCA = committeeAIG && committeeAIG !== none;
			const c1 = club1 && club1 !== none;
			const c2 = club2 && club2 !== none;
			if (hasCA) {
				handleInstiFormChange('club1', none);
				handleInstiFormChange('club2', none);
			} else if (c1 && c2) {
				// keep club1, clear club2
				handleInstiFormChange('club2', none);
			}
			}
		} else {
			// (C) Non-CR students:
			// 1) Committee vs AIG are already unified in a single select, so “not both” is naturally enforced.

			// 2) If Committee/AIG is selected -> allow MAX ONE club total.
			const ca = (name === 'committeeAIG' ? value : committeeAIG);
			const caOn = ca && ca !== none;
			if (caOn) {
			// If user is trying to add a second club, keep the one they just picked and clear the other.
			if (name === 'club1' && value !== none && club2 && club2 !== none) {
				handleInstiFormChange('club2', none);
			}
			if (name === 'club2' && value !== none && club1 && club1 !== none) {
				handleInstiFormChange('club1', none);
			}
			} else {
			// 3) If NO Committee/AIG -> allow up to TWO clubs, but never duplicates.
			if (name === 'club1' && value !== none && value === club2) {
				handleInstiFormChange('club2', none);
			}
			if (name === 'club2' && value !== none && value === club1) {
				handleInstiFormChange('club1', none);
			}
			}
		}

		// (D) Never touch councilSec here (it’s disabled + backend-driven)
		};


    const onFormSubmit = (e) => {
        e.preventDefault();
        handleInstiFormSubmit();
    };

    return (
        <form className="insti-details pd-25 card" onSubmit={onFormSubmit}>
			<Accordion title="IIML Specific Details" isExpanded={isExpanded}>
                <div className="column-container">
                    <div className="column">
                        <FormSelect
							label="Specialization 1:"
							name="specialization1"
							value={instiFormData.specialization1}
							onChange={onInputChange}
							options={specOptions}
						/>
                        <FormSelect
							label="Specialization 2:"
							name="specialization2"
							value={instiFormData.specialization2}
							onChange={onInputChange}
							options={specOptions}
						/>
                    </div>
                    <div className="column">
                        <FormSelect
							label="Specialization 3:"
							name="specialization3"
							value={instiFormData.specialization3}
							onChange={onInputChange}
							options={specOptions}
						/>
                        <FormSelect
							label="Area of Interest:"
							name="interest"
							value={instiFormData.interest}
							onChange={onInputChange}
							options={interestOptions}
                            required={true}
						/>
                    </div>
                </div>
				<FormSelect
							label="Student Exchange University:"
							name="stex"
							value={instiFormData.stex}
							onChange={onInputChange}
							options={stexOptions}
				/>
                <h3 className="heading">Placement Details</h3>
                <div className="column-container">
                    <div className="column">
                        <FormInput
							label="Summers' Company Name:"
							type="text"
							name="summers"
							value={instiFormData.summers}
							onChange={onInputChange}
							placeholder="e.g. Microsoft"
						/>
                        <FormSelect
							label="Summers' Functional Area:"
							name="summersArea"
							value={instiFormData.summersArea}
							onChange={onInputChange}
							options={funcAreaOptions}
						/>
                    </div>
                    <div className="column">
                        <FormInput
							label="Finals' Company Name:"
							type="text"
							name="finals"
							value={instiFormData.finals}
							onChange={onInputChange}
							placeholder="e.g. Microsoft"
						/>
                        <FormSelect
							label="Finals' Functional Area:"
							name="finalsArea"
							value={instiFormData.finalsArea}
							onChange={onInputChange}
							options={funcAreaOptions}
						/>
                    </div>
                </div>
				<h3 className="heading">Membership Details</h3>
                <div className="column-container">
                    <div className="column">
                        <FormSelect
							label="Committee/AIG:"
							name="committeeAIG"
							value={instiFormData.committeeAIG}
							onChange={onInputChange}
							options={committeeAIGOptions}
						/>
						<FormSelect
							label="Club 1:"
							name="club1"
							value={instiFormData.club1}
							onChange={onInputChange}
							options={clubOptions}
						/>
						<FormSelect
							label="Club 2:"
							name="club2"
							value={instiFormData.club2}
							onChange={onInputChange}
							options={clubOptions}
						/>
                    </div>
                    <div className="column">
						<FormSelect
							label="Class Representative:"
							name="CRRep"
							value={instiFormData.CRRep}
							onChange={onInputChange}
							options={CROptions}
						/>
						<FormSelect
							label="Hostel Reprsentative:"
							name="HRRep"
							value={instiFormData.HRRep}
							onChange={onInputChange}
							options={HROptions}
						/>
						<FormSelect
							label="Student Council/Senate:"
							name="councilSec"
							value={instiFormData.councilSec}
							onChange={onInputChange}
							options={electedRepOptions}
							disabled={true}
						/>
                    </div>
                </div>
                <Button label="Submit" type="submit" />
            </Accordion>
        </form>
    );
}