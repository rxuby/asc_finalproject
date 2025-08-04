import { Link } from 'react-router-dom';

const NotFound = () => (
    <div className="text-center mt-10">
        <h1 className="text-2xl font-bold text-red-500">404 - Page Not Found</h1>
        <p className="text-gray-600 mt-4">The page you are looking for does not exist.</p>
        <Link to="/" className="text-blue-500 mt-4">
            Back to Home
        </Link>
    </div>
);

export default NotFound;
