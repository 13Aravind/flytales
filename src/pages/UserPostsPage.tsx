import { useContext } from 'react';
import Navbar from '../components/Navbar';
import PostGrid from '../components/PostGrid';
import UserContext from '../context/UserContext';
import { Navigate } from 'react-router-dom';

const UserPostsPage = () => {
  const { user, isAuthenticated } = useContext(UserContext);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">My Tales</h1>
        <PostGrid 
  tile=""
  endpoint={`/api/posts/user/${user?._id}`}
  showSearch={false}
  emptyMessage="You haven't posted anything yet."
/>

      </div>
    </div>
  );
};

export default UserPostsPage;