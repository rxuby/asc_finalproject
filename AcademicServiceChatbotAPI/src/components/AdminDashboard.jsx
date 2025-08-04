import { Link } from "react-router-dom";

const AdminDashboard = () => {
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <nav>
        <ul>
          <li>
            <Link to="/manage-intents">Intents</Link>
          </li>
          <li>
            <Link to="homepage/Entities">Entities</Link>
          </li>
          <li>
            <Link to="/addOfficer">Add Officer Email</Link>
          </li>
          <li>
            <Link to="/history">View History</Link>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default AdminDashboard;
