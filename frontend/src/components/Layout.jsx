import { useContext } from "react";
import { Navigate, Outlet, matchPath, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import AuthContext from "../context/AuthContext";

// Pages with a full-bleed image at the top sit under the transparent header;
// everything else gets pushed down by its height.
const fullBleed = ["/", "/movies/:id"];

const Layout = () => {
  const { isAdminUser } = useContext(AuthContext);
  const location = useLocation();

  if (isAdminUser) {
    return <Navigate to="/admin" replace />;
  }

  const underHeader = fullBleed.some((p) => matchPath(p, location.pathname));

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className={`flex-1 ${underHeader ? "" : "pt-20 md:pt-24"}`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
