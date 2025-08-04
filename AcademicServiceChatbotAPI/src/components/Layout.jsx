import NavBar from "./NavBar";
import { Outlet, Navigate } from "react-router-dom";
import PropTypes from "prop-types";

function Layout({ role, setRole }) {
  if (!role) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="flex h-screen">
      <NavBar role={role} setRole={setRole} />
      <Outlet />
    </div>
  );
}

Layout.propTypes = {
  role: PropTypes.string.isRequired,
  setRole: PropTypes.func.isRequired,
};

export default Layout;
