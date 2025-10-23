import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Share2, MoreVertical, Trash2, Bookmark, User } from 'lucide-react';
import ImageCarousel from './ImageCarousel';
import UserContext from '../context/UserContext';
import axios from 'axios';
import { API_URL } from '../config';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

interface PostCardProps {
  post: {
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
  };
  onDelete?: (postId: string) => void;
  showSaveButton?: boolean;
}

const PostCard = ({ post, onDelete, showSaveButton = true }: PostCardProps) => {
  const { user } = useContext(UserContext);
  const [showOptions, setShowOptions] = useState(false);
  const [likes, setLikes] = useState(post.likes);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const navigate = useNavigate();
  const isLiked = user ? likes.includes(user._id) : false;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const truncateContent = (content: string, maxLength: number) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  const handleLike = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setIsLiking(true);
      const { data } = await axios.put(`${API_URL}/api/posts/${post._id}/like`);
      setLikes(data.likes);
      toast.success(isLiked ? 'Post unliked' : 'Post liked!');
    } catch (error) {
      console.error('Error liking post:', error);
      toast.error('Failed to like post');
    } finally {
      setIsLiking(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setIsSaving(true);
      const { data } = await axios.put(`${API_URL}/api/posts/${post._id}/save`);
      setIsSaved(data.saved);
      toast.success(data.saved ? 'Post saved successfully!' : 'Post removed from saved');
      
      // If this is on the saved page and post was unsaved, remove it from the list
      if (!data.saved && onDelete) {
        onDelete(post._id);
      }
    } catch (error) {
      console.error('Error saving post:', error);
      toast.error('Failed to save post');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    
    try {
      await axios.delete(`${API_URL}/api/posts/${post._id}`);
      toast.success('Post deleted successfully');
      if (onDelete) onDelete(post._id);
    } catch (error) {
      console.error('Error deleting post:', error);
      toast.error('Failed to delete post');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300"
    >
      <Link to={`/post/${post._id}`}>
        <div className="relative h-48 md:h-64 overflow-hidden rounded-t-lg">
          {post.images && post.images.length > 1 ? (
            <ImageCarousel
              images={post.images}
              alt={post.title}
              showThumbnails={false}
              className="h-full rounded-none"
            />
          ) : (
            <img 
              src={post.coverImage} 
              alt={post.title} 
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
          )}
          
          {/* Overlay for title and location */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-white pointer-events-none">
            <h3 className="text-lg md:text-xl font-bold">{post.title}</h3>
            <p className="text-sm">{post.location}</p>
          </div>
        </div>
      </Link>
      
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <Link to={`/user/${post.user._id}`} className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center mr-2">
              <User className="w-5 h-5 text-teal-600" />
            </div>
            <span className="text-sm font-medium text-gray-800">{post.user.name}</span>
          </Link>
          <div className="text-xs text-gray-500">{formatDate(post.createdAt)}</div>
        </div>
        
        <p className="text-gray-700 mb-4">{truncateContent(post.content, 150)}</p>
        
        <div className="flex justify-between items-center">
          <div className="flex space-x-4">
            {/* Like Button */}
            <button 
              onClick={handleLike} 
              disabled={isLiking}
              className={`flex items-center text-sm ${isLiked ? 'text-red-500' : 'text-gray-500'} hover:text-red-500 transition-colors duration-200 disabled:opacity-50`}
            >
              <Heart className={`h-5 w-5 mr-1 ${isLiked ? 'fill-current' : ''}`} />
              <span>{likes.length}</span>
            </button>
            
            {/* Comments */}
            <Link to={`/post/${post._id}`} className="flex items-center text-sm text-gray-500 hover:text-gray-700 transition-colors duration-200">
              <MessageCircle className="h-5 w-5 mr-1" />
              <span>{post.comments.length}</span>
            </Link>
            
            {/* Save Button */}
            {showSaveButton && (
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className={`flex items-center text-sm ${isSaved ? 'text-teal-600' : 'text-gray-500'} hover:text-teal-600 transition-colors duration-200 disabled:opacity-50`}
              >
                <Bookmark className={`h-5 w-5 mr-1 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaving ? '...' : 'Save'}</span>
              </button>
            )}
            
            {/* Share Button */}
            <button className="flex items-center text-sm text-gray-500 hover:text-gray-700 transition-colors duration-200">
              <Share2 className="h-5 w-5 mr-1" />
            </button>
          </div>
          
          {user && user._id === post.user._id && (
            <div className="relative">
              <button 
                onClick={() => setShowOptions(!showOptions)}
                className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
              >
                <MoreVertical className="h-5 w-5" />
              </button>
              
              {showOptions && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 py-1 border border-gray-200">
                  <button 
                    onClick={handleDelete}
                    className="flex items-center w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Post
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default PostCard;