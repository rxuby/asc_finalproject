import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';

const App = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      localStorage.removeItem('role');
      navigate('/login');
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <div>
      <ErrorBoundary>
        <button onClick={handleLogout}>Logout</button>
        <Outlet />
      </ErrorBoundary>
    </div>
  );
};

export default App;
