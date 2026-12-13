import './../FormComponent.scss';
import './FormTextArea.scss';

export default function FormTextArea(props) {
	const { label, name, value, onChange, placeholder, required, maxLength } =
		props;
	return (
		<div className="form-element-container">
			<div className="textarea-element form-element">
				<label>
					{label} {required ? <span>*</span> : ''}
				</label>
				<div>
					<textarea
						className="basic"
						name={name ? name : 'textAreaInput'}
						value={value ? value : ''}
						onChange={(e) => onChange(name, e.target.value)}
						placeholder={placeholder || 'Enter text here'}
						required={required ? required : false}
						maxLength={maxLength}
					></textarea>
				</div>
			</div>
		</div>
	);
}
