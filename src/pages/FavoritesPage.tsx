import { useContext } from 'react';
import Navbar from '../components/Navbar';
import PostGrid from '../components/PostGrid';
import UserContext from '../context/UserContext';
import { Navigate } from 'react-router-dom';

const FavoritesPage = () => {
  const { isAuthenticated } = useContext(UserContext);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Your Favorite Stories</h1>
        <PostGrid 
          endpoint="/api/posts/saved"
          showSearch={false}
        />
      </div>
    </div>
  );
};

export default FavoritesPage;