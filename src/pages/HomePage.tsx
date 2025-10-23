import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import PostGrid from '../components/PostGrid';
import { Compass, Map, PenSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const HomePage = () => {
  const [heroImage, setHeroImage] = useState('');
  
  useEffect(() => {
    // Set a default hero image from Pexels
    setHeroImage('https://images.pexels.com/photos/2325446/pexels-photo-2325446.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2');
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative h-[70vh] overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-black opacity-20"></div>
        </div>
        
        <div className="relative container mx-auto px-4 h-full flex flex-col justify-center items-center text-center text-white z-10">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight"
          >
            Share Your Journey,<br />Inspire The World
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-lg md:text-xl max-w-2xl mb-8"
          >
            Discover amazing destinations and stories from fellow travelers around the globe.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4"
          >
            <Link
              to="/explore"
              className="bg-teal-600 text-white px-6 py-3 rounded-full font-medium hover:bg-teal-700 transition duration-300 flex items-center justify-center"
            >
              <Compass className="h-5 w-5 mr-2" />
              Explore Stories
            </Link>
            <Link
              to="/create-post"
              className="bg-white text-gray-800 px-6 py-3 rounded-full font-medium hover:bg-gray-100 transition duration-300 flex items-center justify-center"
            >
              <PenSquare className="h-5 w-5 mr-2" />
              Share Your Story
            </Link>
          </motion.div>
        </div>
      </div>
      
      {/* Features Section */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 text-gray-800">Why Choose FlyTales?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="bg-teal-100 w-14 h-14 rounded-full flex items-center justify-center mb-4 mx-auto">
                <PenSquare className="h-6 w-6 text-teal-600" />
              </div>
              <h3 className="text-xl font-semibold text-center mb-3">Share Your Adventures</h3>
              <p className="text-gray-600 text-center">
                Document your journeys, upload beautiful photos, and share tips with fellow travelers around the world.
              </p>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="bg-amber-100 w-14 h-14 rounded-full flex items-center justify-center mb-4 mx-auto">
                <Compass className="h-6 w-6 text-amber-600" />
              </div>
              <h3 className="text-xl font-semibold text-center mb-3">Discover New Places</h3>
              <p className="text-gray-600 text-center">
                Explore unique destinations and hidden gems through authentic stories from our global community.
              </p>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="bg-coral-100 w-14 h-14 rounded-full flex items-center justify-center mb-4 mx-auto">
                <Map className="h-6 w-6 text-coral-600" />
              </div>
              <h3 className="text-xl font-semibold text-center mb-3">Plan Your Next Trip</h3>
              <p className="text-gray-600 text-center">
                Save your favorite stories and locations to create a personalized bucket list for future adventures.
              </p>
            </div>
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <Compass className="h-8 w-8 text-teal-500 mr-2" />
              <span className="text-xl font-bold">FlyTales</span>
            </div>
            
            <div className="text-sm text-gray-400">
              &copy; {new Date().getFullYear()} FlyTales Travel Blog. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;