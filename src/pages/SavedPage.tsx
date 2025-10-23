import { useState, useEffect, useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import UserContext from '../context/UserContext';
import axios from 'axios';
import { API_URL } from '../config';

interface Post {
  _id: string;
  title: string;
  content: string;
  coverImage: string;
  location: string;
  createdAt: string;
  likes: string[];
  comments: any[];
  user: {
    _id: string;
    name: string;
    profileImage: string;
  };
}

const SavedPage = () => {
  const { isAuthenticated } = useContext(UserContext);
  const [savedPosts, setSavedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      fetchSavedPosts();
    }
  }, [isAuthenticated]);

  const fetchSavedPosts = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_URL}/api/posts/saved`);
      setSavedPosts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching saved posts:', error);
      setError('Failed to load saved posts');
    } finally {
      setLoading(false);
    }
  };

  const handlePostRemoved = (postId: string) => {
    setSavedPosts(prev => prev.filter(post => post._id !== postId));
  };

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center h-[calc(100vh-64px)]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-teal-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchSavedPosts}
            className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition duration-300"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center mb-8">
          <Bookmark className="h-8 w-8 text-teal-600 mr-3" />
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Saved Stories</h1>
            <p className="text-gray-600 mt-2">
              Stories you've saved for later reading and inspiration ({savedPosts.length} saved)
            </p>
          </div>
        </div>

        {savedPosts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
            <Bookmark className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-600 mb-2">No saved stories yet</h2>
            <p className="text-gray-500 mb-6">
              Start exploring and save stories that inspire you for your next adventure!
            </p>
            <a
              href="/explore"
              className="inline-flex items-center px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition duration-300"
            >
              <Bookmark className="h-5 w-5 mr-2" />
              Explore Stories
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedPosts.map((post) => (
              <PostCard 
                key={post._id} 
                post={post} 
                onDelete={handlePostRemoved}
                showSaveButton={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedPage;