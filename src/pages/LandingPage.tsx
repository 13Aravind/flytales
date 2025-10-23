import { useContext } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { motion } from 'framer-motion';
import UserContext from '../context/UserContext';

const LandingPage = () => {
  const { isAuthenticated } = useContext(UserContext);

  // If user is logged in, redirect to homepage
  if (isAuthenticated) {
    return <Navigate to="/home" />;
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: "url('https://images.pexels.com/photos/31999005/pexels-photo-31999005.jpeg')" 
        }}
      >
        {/* Dark overlay for better text readability */}
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
      </div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 text-center text-white max-w-md w-full"
      >
        {/* Logo */}
        <div className="flex items-center justify-center mb-8">
          <Compass className="h-16 w-16 text-white mr-4" />
          <h1 className="text-4xl font-bold">FlyTales</h1>
        </div>

        {/* Tagline */}
        <p className="text-xl mb-12 opacity-90">
          Share Your Journey, Inspire The World
        </p>

        {/* Buttons */}
        <div className="space-y-4">
          <Link
            to="/login"
            className="w-full bg-white text-gray-800 py-3 px-6 rounded-full font-semibold text-lg hover:bg-gray-100 transition duration-300 block shadow-lg"
          >
            Sign In
          </Link>
          
          <Link
            to="/register"
            className="w-full bg-transparent border-2 border-white text-white py-3 px-6 rounded-full font-semibold text-lg hover:bg-white hover:text-gray-800 transition duration-300 block backdrop-blur-sm"
          >
            Register
          </Link>
        </div>

        {/* Footer text */}
        <p className="mt-8 text-sm opacity-75">
          Join our community of travelers
        </p>
      </motion.div>
    </div>
  );
};

export default LandingPage;