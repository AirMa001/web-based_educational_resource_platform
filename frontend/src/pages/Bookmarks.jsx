import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../api/axios';
import MaterialList from '../components/MaterialList';
import { toast } from 'react-toastify';
import { FaBookmark } from 'react-icons/fa';

const Bookmarks = () => {
  const { user } = useContext(AuthContext);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = async () => {
    try {
      const response = await API.get('/bookmarks');
      setMaterials(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch bookmarks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
          <FaBookmark className="text-3xl text-emerald-600" />
          <h1 className="text-3xl font-bold text-gray-800">My Bookmarks</h1>
      </div>
      
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 animate-pulse">
            <div className="h-4 w-48 bg-gray-200 rounded mb-4"></div>
            <div className="h-3 w-32 bg-gray-200 rounded"></div>
        </div>
      ) : (
        <div className="max-w-5xl mx-auto">
             {materials.length > 0 ? (
                 <MaterialList materials={materials} fetchMaterials={fetchBookmarks} />
             ) : (
                 <div className="text-center py-20 bg-gray-50 rounded-lg border border-gray-200">
                     <p className="text-gray-500 text-lg">You haven't bookmarked any materials yet.</p>
                 </div>
             )}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
