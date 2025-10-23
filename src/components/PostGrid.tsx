import { useEffect, useState } from 'react';
import axios from 'axios';
import PostCard from './PostCard';
import { API_URL } from '../config';
import { toast } from 'react-toastify';
import SearchBar from './SearchBar';
import Spinner from './Spinner';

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

interface PostGridProps {
  tile?: string;
  endpoint: string;
  showSearch?: boolean;
  emptyMessage?: string;
}

const PostGrid = ({
  tile = 'Stories Around the World',
  endpoint,
  showSearch = false,
  emptyMessage = 'No posts found.', // <-- Default fallback
}: PostGridProps) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchPosts = async () => {
    try {
      const res = await axios.get(`${API_URL}${endpoint}`);
      const fetchedPosts = Array.isArray(res.data) ? res.data : res.data.posts;

      if (!Array.isArray(fetchedPosts)) {
        throw new Error('Invalid posts data structure');
      }

      const validPosts = fetchedPosts.filter(
        (p): p is Post =>
          p &&
          typeof p._id === 'string' &&
          typeof p.title === 'string' &&
          typeof p.content === 'string' &&
          typeof p.coverImage === 'string' &&
          typeof p.location === 'string' &&
          typeof p.createdAt === 'string' &&
          Array.isArray(p.likes) &&
          Array.isArray(p.comments) &&
          p.user &&
          typeof p.user._id === 'string' &&
          typeof p.user.name === 'string'
      );

      if (validPosts.length !== fetchedPosts.length) {
        console.warn('Some invalid posts were removed:', fetchedPosts.length - validPosts.length);
      }

      setPosts(validPosts);
    } catch (err) {
      console.error('Failed to load posts', err);
      toast.error('Error loading posts');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [endpoint]);

  const handleDelete = (postId: string) => {
    setPosts((prev) => prev.filter((post) => post._id !== postId));
  };

  const filteredPosts = posts.filter((post) =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto max-w-6xl">
      <h2 className="text-xl font-semibold text-gray-700 mb-6">{tile}</h2>

      {showSearch && (
        <SearchBar
          placeholder="Search posts by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      )}

      {loading ? (
        <Spinner />
      ) : filteredPosts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => (
            <PostCard key={post._id} post={post} onDelete={handleDelete} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-center py-12">{emptyMessage}</p> // ← FIXED HERE
      )}
    </div>
  );
};

export default PostGrid;
