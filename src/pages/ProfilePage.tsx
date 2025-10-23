import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Calendar, Edit, Heart, Target, Tag, Activity } from 'lucide-react';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import UserContext from '../context/UserContext';
import axios from 'axios';
import { API_URL } from '../config';
import { motion } from 'framer-motion';

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  bio: string;
  location: string;
  createdAt: string;
  bucketList?: BucketListItem[];
  profileTags?: string[];
}

interface BucketListItem {
  _id?: string;
  name: string;
  location: string;
  completed: boolean;
}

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
  };
}

const ProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser } = useContext(UserContext);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [likedPosts, setLikedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`${API_URL}/api/users/${id}`);
        
        // Use current user data if viewing own profile for real-time updates
        if (currentUser && currentUser._id === id) {
          setProfile({
            ...data,
            bucketList: currentUser.bucketList || [],
            profileTags: currentUser.profileTags || []
          });
        } else {
          setProfile({
            ...data,
            bucketList: data.bucketList || [],
            profileTags: data.profileTags || []
          });
        }
        
        // Fetch liked posts
        await fetchLikedPosts(data._id);
      } catch (error) {
        console.error('Error fetching profile:', error);
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProfile();
    }
  }, [id, currentUser?.bucketList, currentUser?.profileTags]);

  const fetchLikedPosts = async (userId: string) => {
    try {
      const { data } = await axios.get(`${API_URL}/api/posts/liked/${userId}`);
      setLikedPosts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching liked posts:', error);
      setLikedPosts([]);
    }
  };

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

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error || 'Profile not found'}</p>
          <Link
            to="/"
            className="inline-block bg-teal-600 text-white px-6 py-2 rounded-md hover:bg-teal-700 transition duration-300"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
    });
  };

  const isOwnProfile = currentUser && currentUser._id === profile._id;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-lg p-8 mb-8"
        >
          <div className="flex flex-col lg:flex-row items-center lg:items-center justify-between">
            {/* Profile Info */}
            <div className="text-center lg:text-left">
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-2">
                {profile.name}
              </h1>
              <p className="text-lg text-gray-500 mb-3">@{profile.name.toLowerCase().replace(/\s+/g, '')}</p>
              
              <div className="flex flex-wrap justify-center lg:justify-start gap-4 mb-4">
                <div className="inline-flex items-center px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-sm font-medium">
                  <Calendar className="h-4 w-4 mr-2" />
                  Joined {formatDate(profile.createdAt)}
                </div>
                
                {profile.location && (
                  <div className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    <MapPin className="h-4 w-4 mr-2" />
                    Based in {profile.location}
                  </div>
                )}
              </div>
            </div>
            
            {/* Edit Profile Button */}
            {isOwnProfile && (
              <Link
                to="/edit-profile"
                className="mt-4 lg:mt-0 inline-flex items-center px-6 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition duration-300 shadow-lg hover:shadow-xl"
              >
                <Edit className="h-5 w-5 mr-2" />
                Edit Profile
              </Link>
            )}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Bio and Bucket List */}
          <div className="lg:col-span-2 space-y-6">
            {/* Bio Section */}
            {profile.bio && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <h2 className="text-xl font-semibold mb-4 text-gray-800">About Me</h2>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{profile.bio}</p>
              </motion.div>
            )}

            {/* Bucket List Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                  <Target className="h-6 w-6 mr-2 text-amber-600" />
                  Bucket List
                </h2>
                <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-sm font-medium">
                  {profile.bucketList?.length || 0} items
                </span>
              </div>
              
              {!profile.bucketList || profile.bucketList.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Target className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>{isOwnProfile ? "You haven't added any bucket list items yet." : `${profile.name} hasn't shared their bucket list yet.`}</p>
                  {isOwnProfile && (
                    <Link
                      to="/edit-profile"
                      className="inline-block mt-3 text-teal-600 hover:text-teal-700 font-medium"
                    >
                      Add your first travel goal →
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {profile.bucketList.map((item, index) => (
                    <div
                      key={item._id || index}
                      className={`p-4 rounded-lg border-2 transition duration-300 ${
                        item.completed
                          ? 'bg-green-50 border-green-200'
                          : 'bg-gray-50 border-gray-200 hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className={`font-medium ${item.completed ? 'text-green-800 line-through' : 'text-gray-800'}`}>
                            {item.name}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1 flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {item.location}
                          </p>
                        </div>
                        {item.completed && (
                          <div className="ml-2">
                            <span className="text-green-600 text-xl">✓</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Profile Tags */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h2 className="text-xl font-semibold mb-4 text-gray-800">Travel Style</h2>
              
              {!profile.profileTags || profile.profileTags.length === 0 ? (
                <div className="text-center py-6 text-gray-500">
                  <Tag className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p>{isOwnProfile ? "You haven't added any tags yet." : `${profile.name} hasn't added any tags yet.`}</p>
                  {isOwnProfile && (
                    <Link
                      to="/edit-profile"
                      className="inline-block mt-2 text-teal-600 hover:text-teal-700 font-medium"
                    >
                      Add tags to describe your travel style →
                    </Link>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {profile.profileTags.map((tag, index) => {
                    const colors = [
                      'bg-teal-100 text-teal-800',
                      'bg-blue-100 text-blue-800',
                      'bg-purple-100 text-purple-800',
                      'bg-amber-100 text-amber-800',
                      'bg-rose-100 text-rose-800',
                      'bg-emerald-100 text-emerald-800'
                    ];
                    return (
                      <span
                        key={index}
                        className={`px-4 py-2 rounded-full text-sm font-medium ${colors[index % colors.length]} shadow-sm`}
                      >
                        {tag}
                      </span>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </div>

          {/* Right Column - Platform Activity */}
          <div className="space-y-6">
            {/* Platform Activity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h2 className="text-xl font-semibold mb-6 text-gray-800 flex items-center">
                <Activity className="h-6 w-6 mr-2 text-teal-600" />
                Platform Activity
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-amber-50 rounded-xl">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                      <Target className="h-5 w-5 text-amber-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-gray-600">Bucket List Items</p>
                      <p className="text-2xl font-bold text-amber-600">{profile.bucketList?.length || 0}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                      <Heart className="h-5 w-5 text-red-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-gray-600">Stories Liked</p>
                      <p className="text-2xl font-bold text-red-600">{likedPosts.length}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-teal-50 rounded-xl">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                      <Tag className="h-5 w-5 text-teal-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-gray-600">Profile Tags</p>
                      <p className="text-2xl font-bold text-teal-600">{profile.profileTags?.length || 0}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* Liked Posts Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-12"
        >
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <Heart className="h-6 w-6 mr-3 text-red-600" />
              Liked Posts ({likedPosts.length})
            </h2>
            <p className="text-gray-600 mt-2">Stories that {profile.name} has liked</p>
          </div>

          {likedPosts.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
              <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-xl text-gray-600">No liked posts yet</p>
              <p className="text-gray-500 mt-2">
                {isOwnProfile ? "Start exploring and like some stories!" : `${profile.name} hasn't liked any stories yet.`}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {likedPosts.map((post) => (
                <PostCard key={post._id} post={post} showSaveButton={false} />
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ProfilePage;