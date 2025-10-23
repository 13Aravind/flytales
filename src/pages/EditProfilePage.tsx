import { useState, useEffect, useContext } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { MapPin, Tag, X, MapPinIcon, Target, Plus, Trash2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import UserContext from '../context/UserContext';
import { toast } from 'react-toastify';

interface BucketListItem {
  _id?: string;
  name: string;
  location: string;
  completed: boolean;
}

const EditProfilePage = () => {
  const { user, isAuthenticated, updateUserProfile, refreshUserProfile } = useContext(UserContext);
  const [loading, setLoading] = useState(false);
  
  // Original data for comparison
  const [originalData, setOriginalData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    profileTags: user?.profileTags || [],
    bucketList: user?.bucketList || []
  });

  // Current form data
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    profileTags: user?.profileTags || []
  });

  const [bucketList, setBucketList] = useState<BucketListItem[]>(user?.bucketList || []);
  const [newBucketItem, setNewBucketItem] = useState({ name: '', location: '' });
  const [newTag, setNewTag] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [locationDetecting, setLocationDetecting] = useState(false);

  useEffect(() => {
    if (user) {
      const initialData = {
        name: user.name,
        bio: user.bio,
        location: user.location,
        profileTags: user.profileTags || [],
        bucketList: user.bucketList || []
      };
      
      setFormData({
        name: user.name,
        bio: user.bio,
        location: user.location,
        profileTags: user.profileTags || []
      });
      
      setBucketList(user.bucketList || []);
      setOriginalData(initialData);
    }
  }, [user]);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear username error when user starts typing
    if (name === 'name') {
      setUsernameError('');
      // Simulate username availability check
      if (value.trim() && value !== user?.name) {
        setIsCheckingUsername(true);
        setTimeout(() => {
          setIsCheckingUsername(false);
          // Simulate random availability check
          if (Math.random() > 0.8) {
            setUsernameError('Username is already taken');
          }
        }, 1000);
      }
    }
  };

  const detectLocation = async () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by this browser');
      return;
    }

    setLocationDetecting(true);
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          // In a real app, you'd use a geocoding service like Google Maps API
          // For demo purposes, we'll simulate a location
          const mockLocations = [
            'Barcelona, Spain',
            'Tokyo, Japan',
            'New York, USA',
            'Paris, France',
            'Sydney, Australia'
          ];
          
          const randomLocation = mockLocations[Math.floor(Math.random() * mockLocations.length)];
          
          setFormData(prev => ({
            ...prev,
            location: randomLocation
          }));
          
          toast.success('Location detected! Click "Save Changes" to save.');
        } catch (error) {
          toast.error('Failed to get location details');
        } finally {
          setLocationDetecting(false);
        }
      },
      (error) => {
        setLocationDetecting(false);
        toast.error('Failed to detect location. Please enter manually.');
      }
    );
  };

  const addTag = (tag: string) => {
    if (!formData.profileTags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        profileTags: [...prev.profileTags, tag]
      }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      profileTags: prev.profileTags.filter(tag => tag !== tagToRemove)
    }));
  };

  const addCustomTag = () => {
    if (newTag.trim() && !formData.profileTags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        profileTags: [...prev.profileTags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const addBucketListItem = () => {
    if (newBucketItem.name.trim() && newBucketItem.location.trim()) {
      const newItem: BucketListItem = {
        // Don't include _id - let MongoDB generate it
        name: newBucketItem.name.trim(),
        location: newBucketItem.location.trim(),
        completed: false
      };
      setBucketList(prev => [...prev, newItem]);
      setNewBucketItem({ name: '', location: '' });
    }
  };

  const removeBucketListItem = (index: number) => {
    setBucketList(prev => prev.filter((_, i) => i !== index));
  };

  const updateBucketListItem = (index: number, field: 'name' | 'location', value: string) => {
    setBucketList(prev => prev.map((item, i) => 
      i === index ? { ...item, [field]: value } : item
    ));
  };

  const toggleBucketListCompletion = (index: number) => {
    setBucketList(prev => prev.map((item, i) => 
      i === index ? { ...item, completed: !item.completed } : item
    ));
  };

  // Check if any changes have been made
  const hasChanges = () => {
    const formChanged = 
      formData.name !== originalData.name ||
      formData.bio !== originalData.bio ||
      formData.location !== originalData.location ||
      JSON.stringify(formData.profileTags.sort()) !== JSON.stringify(originalData.profileTags.sort());

    const bucketListChanged = 
      JSON.stringify(bucketList.map(item => ({ name: item.name, location: item.location, completed: item.completed }))) !== 
      JSON.stringify(originalData.bucketList.map(item => ({ name: item.name, location: item.location, completed: item.completed })));

    return formChanged || bucketListChanged;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate username
    if (!formData.name.trim()) {
      setUsernameError('Username is required');
      return;
    }

    if (usernameError) {
      toast.error('Please fix the username error before saving');
      return;
    }

    try {
      setLoading(true);
      
      // Prepare bucket list data without client-generated IDs
      const cleanBucketList = bucketList.map(item => ({
        name: item.name,
        location: item.location,
        completed: item.completed
      }));
      
      // Update user profile with all data including bucket list and tags
      await updateUserProfile({
        name: formData.name,
        bio: formData.bio,
        location: formData.location,
        profileTags: formData.profileTags,
        bucketList: cleanBucketList
      });

      // Refresh user profile to get the latest data from backend with proper MongoDB IDs
      await refreshUserProfile();

      // Update original data to match saved state
      setOriginalData({
        name: formData.name,
        bio: formData.bio,
        location: formData.location,
        profileTags: [...formData.profileTags],
        bucketList: [...cleanBucketList]
      });

      toast.success('All changes saved successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to save changes');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const changesDetected = hasChanges();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">Edit Your Travel Profile</h1>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Profile Info */}
            <div className="bg-white rounded-xl shadow-sm p-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-6">Basic Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Username */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Username *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500">@</span>
                    </div>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={`pl-8 w-full py-3 px-4 border ${usernameError ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500`}
                      placeholder="your_username"
                    />
                    {isCheckingUsername && (
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-teal-600"></div>
                      </div>
                    )}
                  </div>
                  {usernameError && (
                    <p className="mt-1 text-sm text-red-600">{usernameError}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">This will be your unique identifier</p>
                </div>
              </div>

              {/* Bio */}
              <div className="mt-6">
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
                  Bio / About Me
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows={4}
                  className="w-full py-3 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Share a bit about your travel style or blogging journey!"
                />
              </div>

              {/* Location */}
              <div className="mt-6">
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      className="pl-10 w-full py-3 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                      
                    />
                  </div>
                  <button
                    type="button"
                    onClick={detectLocation}
                    disabled={locationDetecting}
                    className="px-4 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-75 transition duration-300 flex items-center"
                  >
                    {locationDetecting ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
                    ) : (
                      <MapPinIcon className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="mt-1 text-xs text-gray-500">Based in [City, Country]</p>
              </div>
            </div>

            {/* Bucket List Section */}
            <div className="bg-white rounded-xl shadow-sm p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                  <Target className="h-5 w-5 mr-2 text-amber-600" />
                  Bucket List
                </h3>
                <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-sm font-medium">
                  {bucketList.length} items
                </span>
              </div>

              {/* Add New Item */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Add New Bucket List Item</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Experience name (e.g., Northern Lights)"
                    value={newBucketItem.name}
                    onChange={(e) => setNewBucketItem(prev => ({ ...prev, name: e.target.value }))}
                    className="py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <input
                    type="text"
                    placeholder="Location (e.g., Iceland)"
                    value={newBucketItem.location}
                    onChange={(e) => setNewBucketItem(prev => ({ ...prev, location: e.target.value }))}
                    className="py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={addBucketListItem}
                  className="mt-3 inline-flex items-center px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition duration-300"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </button>
              </div>

              {/* Bucket List Items */}
              <div className="space-y-3">
                {bucketList.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Target className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>No bucket list items yet. Add your first travel goal above!</p>
                  </div>
                ) : (
                  bucketList.map((item, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border-2 transition duration-300 ${
                        item.completed
                          ? 'bg-green-50 border-green-200'
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => toggleBucketListCompletion(index)}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => updateBucketListItem(index, 'name', e.target.value)}
                            className={`py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                              item.completed ? 'line-through text-gray-500' : ''
                            }`}
                            placeholder="Experience name"
                          />
                          <input
                            type="text"
                            value={item.location}
                            onChange={(e) => updateBucketListItem(index, 'location', e.target.value)}
                            className={`py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                              item.completed ? 'line-through text-gray-500' : ''
                            }`}
                            placeholder="Location"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeBucketListItem(index)}
                          className="text-red-500 hover:text-red-700 transition duration-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Profile Tags */}
            <div className="bg-white rounded-xl shadow-sm p-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-6">Profile Tags</h3>
              
              {/* Selected Tags */}
              {formData.profileTags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {formData.profileTags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-teal-100 text-teal-800"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-1.5 inline-flex items-center justify-center"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Custom Tag Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Add a tag (e.g., Photographer, Hiker, Foodie)"
                  className="flex-1 py-2 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomTag();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={addCustomTag}
                  className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition duration-300"
                >
                  <Tag className="h-4 w-4" />
                </button>
              </div>
              
              {formData.profileTags.length === 0 && (
                <div className="text-center py-6 text-gray-500">
                  <Tag className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p>No tags added yet. Add tags to describe your travel style!</p>
                </div>
              )}
            </div>

            {/* Change Detection Notice */}
            {changesDetected && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-amber-800">
                      You have unsaved changes. Click "Save Changes" to apply them.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex justify-end space-x-4">
              <Link
                to={`/user/${user?._id}`}
                className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition duration-300"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading || !changesDetected || usernameError !== ''}
                className={`px-6 py-3 rounded-lg transition duration-300 ${
                  changesDetected && !usernameError
                    ? 'bg-teal-600 text-white hover:bg-teal-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {loading ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditProfilePage;