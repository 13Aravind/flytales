import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-md">
        <Compass className="h-16 w-16 text-teal-600 mx-auto mb-6" />
        <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mb-6">Page Not Found</h2>
        <p className="text-gray-600 mb-8">
          Oops! You’ve taken a wrong turn on your FlyTales adventure.
          The page you're looking for doesn’t exist or might have flown away.
        </p>
        <Link 
          to="/" 
          className="inline-flex items-center px-5 py-3 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition duration-300"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Homepage
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;