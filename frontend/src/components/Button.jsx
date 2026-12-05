import { Link } from "react-router-dom";
import PropTypes from "prop-types";

const Button = ({ text, onClick, url, customStyles = "" }) => {
  // Shares its look with the .btn-primary class in index.css
  const buttonStyles = `btn-primary ${customStyles}`;

  if (url) {
    return (
      <Link to={url} className={buttonStyles}>
        {text}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={buttonStyles}>
      {text}
    </button>
  );
};

Button.propTypes = {
  text: PropTypes.string.isRequired,
  onClick: PropTypes.func,
  url: PropTypes.string,
  customStyles: PropTypes.string,
};

export default Button;
