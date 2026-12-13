import "./Button.scss"

export default function Button(props) {
const {label, type} = props
  return (
    // <RouterProvider router={router} />
    <>
      <div className="button-container">
        <button type={type || "button"}>{label}</button>
      </div>

    </>
  );
}
