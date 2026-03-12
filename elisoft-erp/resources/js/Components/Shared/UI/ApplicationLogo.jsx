export default function ApplicationLogo(props) {
    return (
        <img
            {...props}
            src="/elisoft.jpeg"
            alt="Elisoft ERP Logo"
            className={`${props.className || ''} rounded shadow-sm border border-gray-100 object-cover`}
        />
    );
}
