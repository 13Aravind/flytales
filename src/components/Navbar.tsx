import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, PenSquare, LogOut, BookOpen, Bookmark, User, Menu, X } from 'lucide-react';
import UserContext from '../context/UserContext';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useContext(UserContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/home" className="flex-shrink-0 flex items-center">
              <Compass className="h-8 w-8 text-teal-600" />
              <span className="ml-2 text-xl font-bold text-gray-800">FlyTales</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex md:items-center md:space-x-4">
            <Link to="/explore" className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
              <Compass className="h-5 w-5 mr-1" />
              <span>Explore</span>
            </Link>

            {isAuthenticated ? (
              <>
                <Link to="/create-post" className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                  <PenSquare className="h-5 w-5 mr-1" />
                  <span>Add Story</span>
                </Link>
                <Link to="/my-posts" className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                  <BookOpen className="h-5 w-5 mr-1" />
                  <span>Your Posts</span>
                </Link>
                <Link to="/saved" className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                  <Bookmark className="h-5 w-5 mr-1" />
                  <span>Saved</span>
                </Link>
                <Link to={`/user/${user?._id}`} className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                  <User className="h-5 w-5 mr-1" />
                  <span>Profile</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="ml-2 text-gray-500 hover:text-gray-700"
                  aria-label="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium">
                  Login
                </Link>
                <Link to="/register" className="bg-teal-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-teal-700 transition duration-300">
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-teal-600 focus:outline-none"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-white shadow-lg overflow-hidden"
          >
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link to="/explore" className="text-gray-700 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium" onClick={() => setIsMenuOpen(false)}>
                <div className="flex items-center">
                  <Compass className="h-5 w-5 mr-2" />
                  <span>Explore</span>
                </div>
              </Link>

              {isAuthenticated ? (
                <>
                  <Link to="/create-post" className="text-gray-700 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium" onClick={() => setIsMenuOpen(false)}>
                    <div className="flex items-center">
                      <PenSquare className="h-5 w-5 mr-2" />
                      <span>Add Story</span>
                    </div>
                  </Link>
                  <Link to="/my-posts" className="text-gray-700 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium" onClick={() => setIsMenuOpen(false)}>
                    <div className="flex items-center">
                      <BookOpen className="h-5 w-5 mr-2" />
                      <span>Your Posts</span>
                    </div>
                  </Link>
                  <Link to="/saved" className="text-gray-700 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium" onClick={() => setIsMenuOpen(false)}>
                    <div className="flex items-center">
                      <Bookmark className="h-5 w-5 mr-2" />
                      <span>Saved</span>
                    </div>
                  </Link>
                  <Link to={`/user/${user?._id}`} className="text-gray-700 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium" onClick={() => setIsMenuOpen(false)}>
                    <div className="flex items-center">
                      <User className="h-5 w-5 mr-2" />
                      <span>Profile</span>
                    </div>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-gray-700 hover:bg-gray-100 w-full text-left px-3 py-2 rounded-md text-base font-medium"
                  >
                    <div className="flex items-center">
                      <LogOut className="h-5 w-5 mr-2" />
                      <span>Logout</span>
                    </div>
                  </button>
                </>
              ) : (
                <div className="flex flex-col space-y-2 px-3 py-2">
                  <Link to="/login" className="text-gray-700 hover:bg-gray-100 px-3 py-2 rounded-md text-base font-medium" onClick={() => setIsMenuOpen(false)}>
                    Login
                  </Link>
                  <Link to="/register" className="bg-teal-600 text-white px-4 py-2 rounded-md text-base font-medium hover:bg-teal-700 transition duration-300" onClick={() => setIsMenuOpen(false)}>
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
