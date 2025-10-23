import { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Share2, MapPin, Calendar, Edit, Trash2, X, User } from 'lucide-react';
import Navbar from '../components/Navbar';
import ImageCarousel from '../components/ImageCarousel';
import UserContext from '../context/UserContext';
import axios from 'axios';
import { API_URL } from '../config';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

interface Comment {
  _id: string;
  text: string;
  user: {
    _id: string;
    name: string;
  };
  createdAt: string;
}

interface Post {
  _id: string;
  title: string;
  content: string;
  coverImage: string;
  images?: string[];
  location: string;
  tags: string[];
  likes: string[];
  comments: Comment[];
  createdAt: string;
  user: {
    _id: string;
    name: string;
  };
}

const PostDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [generatedLink, setGeneratedLink] = useState('');
  
  useEffect(() => {
    fetchPost();
  }, [id]);
  
  const fetchPost = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_URL}/api/posts/${id}`);
      setPost(data);
    } catch (error) {
      console.error('Error fetching post:', error);
      setError('Failed to load post');
    } finally {
      setLoading(false);
    }
  };
  
  const handleLike = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    try {
      const { data } = await axios.put(`${API_URL}/api/posts/${id}/like`);
      setPost(prev => prev ? { ...prev, likes: data.likes } : null);
    } catch (error) {
      console.error('Error liking post:', error);
      toast.error('Failed to like post');
    }
  };
  
  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (!comment.trim()) return;
    
    try {
      setIsSubmitting(true);
      await axios.post(`${API_URL}/api/posts/${id}/comments`, { text: comment });
      
      // Fetch the updated post to get the complete comment data with user info
      await fetchPost();
      setComment('');
      toast.success('Comment added successfully');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    
    try {
      await axios.delete(`${API_URL}/api/posts/${id}`);
      toast.success('Post deleted successfully');
      navigate('/');
    } catch (error) {
      console.error('Error deleting post:', error);
      toast.error('Failed to delete post');
    }
  };

  const handleShare = (platform: string) => {
    const url = window.location.href;
    const title = post?.title || 'Check out this travel story';
    const text = `${title} - ${post?.content.substring(0, 100)}...`;
    const shareData = {
      title: title,
      text: text,
      url: url
    };

    switch (platform) {
      case 'whatsapp':
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${title}\n\n${text}\n\nRead more: ${url}`)}`;
        setGeneratedLink(whatsappUrl);
        setShowLinkModal(true);
        break;
      case 'twitter':
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        setGeneratedLink(twitterUrl);
        setShowLinkModal(true);
        break;
      case 'instagram':
        const instagramText = `${title}\n\n${text}\n\nRead more: ${url}`;
        setGeneratedLink(instagramText);
        setShowLinkModal(true);
        break;
      case 'facebook':
        const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
        setGeneratedLink(facebookUrl);
        setShowLinkModal(true);
        break;
      case 'linkedin':
        const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}&summary=${encodeURIComponent(text)}`;
        setGeneratedLink(linkedinUrl);
        setShowLinkModal(true);
        break;
      case 'email':
        const emailUrl = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n\nRead more: ${url}`)}`;
        setGeneratedLink(emailUrl);
        setShowLinkModal(true);
        break;
      case 'copy':
        const copyText = `${title}\n\n${text}\n\nRead more: ${url}`;
        navigator.clipboard.writeText(copyText);
        toast.success('Link copied to clipboard!');
        setShowShareModal(false);
        return;
      default:
        // Use native share API if available
        if (navigator.share) {
          navigator.share(shareData);
        } else {
          navigator.clipboard.writeText(url);
          toast.success('Link copied to clipboard!');
        }
        setShowShareModal(false);
        return;
    }
  };

  const handleOpenLink = () => {
    if (generatedLink) {
      if (generatedLink.startsWith('mailto:') || generatedLink.startsWith('https://')) {
        window.open(generatedLink, '_blank');
      } else {
        // For Instagram text, copy to clipboard
        navigator.clipboard.writeText(generatedLink);
        toast.success('Text copied to clipboard! You can now paste it on Instagram.');
      }
      setShowLinkModal(false);
      setShowShareModal(false);
    }
  };

  const copyLinkToClipboard = () => {
    if (generatedLink) {
      navigator.clipboard.writeText(generatedLink);
      toast.success('Link copied to clipboard!');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center h-[calc(100vh-64px)]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-teal-600 border-opacity-50"></div>
        </div>
      </div>
    );
  }
  
  if (error || !post) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error || 'Post not found'}</p>
          <Link
            to="/"
            className="inline-block bg-teal-600 text-white px-6 py-2 rounded-md hover:bg-teal-700 transition duration-300"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const isLiked = user ? post.likes.includes(user._id) : false;
  const isAuthor = user && user._id === post.user._id;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <article className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <header className="mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">{post.title}</h1>
            
            <div className="flex items-center justify-between mb-6">
              <Link to={`/user/${post.user._id}`} className="flex items-center">
                <div className="w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center border-2 border-white shadow-md">
                  <User className="w-6 h-6 text-teal-600" />
                </div>
                <div className="ml-3">
                  <h3 className="font-medium text-gray-800">{post.user.name}</h3>
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>{formatDate(post.createdAt)}</span>
                  </div>
                </div>
              </Link>
              
              {isAuthor && (
                <div className="flex space-x-2">
                  <Link
                    to={`/edit-post/${post._id}`}
                    className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition duration-300"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Link>
                  <button
                    onClick={handleDelete}
                    className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition duration-300"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          </header>
          
          {/* Image Carousel */}
          <div className="mb-8">
            <ImageCarousel
              images={post.images && post.images.length > 0 ? post.images : [post.coverImage]}
              alt={post.title}
              showThumbnails={true}
              className="shadow-xl"
            />
            
            {/* Location Info */}
            <div className="mt-4 flex items-center text-gray-600">
              <MapPin className="h-5 w-5 mr-2" />
              <span className="text-lg font-medium">{post.location}</span>
            </div>
          </div>
          
          {/* Content */}
          <div className="prose max-w-none mb-8">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{post.content}</p>
          </div>
          
          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {post.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-sm font-medium"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
          
          {/* Interaction Buttons */}
          <div className="flex items-center space-x-6 mb-8 border-t border-b border-gray-200 py-4">
            <button
              onClick={handleLike}
              className={`flex items-center space-x-2 ${
                isLiked ? 'text-red-500' : 'text-gray-600 hover:text-red-500'
              }`}
            >
              <Heart className={`h-6 w-6 ${isLiked ? 'fill-current' : ''}`} />
              <span>{post.likes.length}</span>
            </button>
            
            <button className="flex items-center space-x-2 text-gray-600">
              <MessageCircle className="h-6 w-6" />
              <span>{post.comments.length}</span>
            </button>
            
            <button 
              onClick={() => setShowShareModal(true)}
              className="flex items-center space-x-2 text-gray-600 hover:text-teal-600"
            >
              <Share2 className="h-6 w-6" />
              <span>Share</span>
            </button>
          </div>
          
          {/* Comments Section */}
          <section className="mt-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Comments</h2>
            
            {user ? (
              <form onSubmit={handleComment} className="mb-8">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts..."
                  className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                  rows={3}
                />
                <button
                  type="submit"
                  disabled={isSubmitting || !comment.trim()}
                  className="mt-2 px-6 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 disabled:opacity-75 transition duration-300"
                >
                  {isSubmitting ? 'Posting...' : 'Post Comment'}
                </button>
              </form>
            ) : (
              <div className="bg-gray-100 p-4 rounded-lg mb-8">
                <p className="text-gray-700">
                  Please{' '}
                  <Link to="/login" className="text-teal-600 hover:underline">
                    sign in
                  </Link>{' '}
                  to leave a comment.
                </p>
              </div>
            )}
            
            <div className="space-y-6">
              {post.comments.map((comment) => (
                <motion.div
                  key={comment._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-4 rounded-lg shadow-sm"
                >
                  <div className="flex items-start space-x-3">
                    <Link to={`/user/${comment.user._id}`}>
                      <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center">
                        <User className="w-5 h-5 text-teal-600" />
                      </div>
                    </Link>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <Link
                          to={`/user/${comment.user._id}`}
                          className="font-medium text-gray-800 hover:text-teal-600"
                        >
                          {comment.user.name}
                        </Link>
                        <span className="text-sm text-gray-500">
                          {formatDate(comment.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2 text-gray-700">
                       {comment.text}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {post.comments.length === 0 && (
                <p className="text-center text-gray-500 py-8">
                  No comments yet. Be the first to share your thoughts!
                </p>
              )}
            </div>
          </section>
        </motion.div>
      </article>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg p-6 max-w-sm w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Share this story</h3>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={() => handleShare('whatsapp')}
                  className="w-full flex items-center justify-between p-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition duration-300"
                >
                  <div className="flex items-center">
                    <span className="text-xl mr-3">📱</span>
                    <span>Share on WhatsApp</span>
                  </div>
                  <span className="text-sm opacity-75">Generate Link</span>
                </button>
                
                <button
                  onClick={() => handleShare('twitter')}
                  className="w-full flex items-center justify-between p-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition duration-300"
                >
                  <div className="flex items-center">
                    <span className="text-xl mr-3">🐦</span>
                    <span>Share on Twitter</span>
                  </div>
                  <span className="text-sm opacity-75">Generate Link</span>
                </button>
                
                <button
                  onClick={() => handleShare('instagram')}
                  className="w-full flex items-center justify-between p-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition duration-300"
                >
                  <div className="flex items-center">
                    <span className="text-xl mr-3">📷</span>
                    <span>Share on Instagram</span>
                  </div>
                  <span className="text-sm opacity-75">Generate Text</span>
                </button>

                <button
                  onClick={() => handleShare('facebook')}
                  className="w-full flex items-center justify-between p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300"
                >
                  <div className="flex items-center">
                    <span className="text-xl mr-3">📘</span>
                    <span>Share on Facebook</span>
                  </div>
                  <span className="text-sm opacity-75">Generate Link</span>
                </button>

                <button
                  onClick={() => handleShare('linkedin')}
                  className="w-full flex items-center justify-between p-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition duration-300"
                >
                  <div className="flex items-center">
                    <span className="text-xl mr-3">💼</span>
                    <span>Share on LinkedIn</span>
                  </div>
                  <span className="text-sm opacity-75">Generate Link</span>
                </button>

                <button
                  onClick={() => handleShare('email')}
                  className="w-full flex items-center justify-between p-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition duration-300"
                >
                  <div className="flex items-center">
                    <span className="text-xl mr-3">📧</span>
                    <span>Share via Email</span>
                  </div>
                  <span className="text-sm opacity-75">Generate Link</span>
                </button>

                <button
                  onClick={() => handleShare('copy')}
                  className="w-full flex items-center justify-between p-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition duration-300"
                >
                  <div className="flex items-center">
                    <span className="text-xl mr-3">📋</span>
                    <span>Copy Link</span>
                  </div>
                  <span className="text-sm opacity-75">Direct Copy</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Link Display Modal */}
      <AnimatePresence>
        {showLinkModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowLinkModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Generated Share Link</h3>
                <button
                  onClick={() => setShowLinkModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Share Link/Text:
                </label>
                <div className="bg-gray-50 p-3 rounded-lg border">
                  <p className="text-sm text-gray-800 break-all whitespace-pre-wrap">
                    {generatedLink}
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleOpenLink}
                  className="flex-1 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition duration-300 flex items-center justify-center"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  {generatedLink.startsWith('mailto:') || generatedLink.startsWith('https://') ? 'Open Link' : 'Copy Text'}
                </button>
                
                <button
                  onClick={copyLinkToClipboard}
                  className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition duration-300 flex items-center justify-center"
                >
                  <X className="h-4 w-4 mr-2" />
                  Copy to Clipboard
                </button>
              </div>
              
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Tip:</strong> Click "Open Link" to share directly, or "Copy to Clipboard" to paste elsewhere.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PostDetailPage;