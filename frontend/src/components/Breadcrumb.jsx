import PropTypes from "prop-types";
import { Link } from "react-router-dom";

const Breadcrumb = ({ pageTitle = "", breadcrumbNav = [] }) => (
  <div className="mb-10">
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-2 text-sm text-paper/50">
        {breadcrumbNav.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {item.current ? (
              <span aria-current="page" className="text-paper/80">
                {item.label}
              </span>
            ) : (
              <Link to={item.link} className="hover:text-amber-400">
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
    <h1 className="mt-3 font-heading text-6xl font-black uppercase leading-none md:text-7xl">
      {pageTitle}
    </h1>
  </div>
);

Breadcrumb.propTypes = {
  pageTitle: PropTypes.string,
  breadcrumbNav: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      link: PropTypes.string,
      current: PropTypes.bool,
    })
  ),
};

export default Breadcrumb;
