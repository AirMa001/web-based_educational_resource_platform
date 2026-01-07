import UploadForm from '../components/UploadForm';
import { useNavigate } from 'react-router-dom';

const UploadMaterial = () => {
  const navigate = useNavigate();

  const handleUploadSuccess = () => {
    // Redirect to dashboard to see the new file
    navigate('/');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Upload New Material</h1>
      <UploadForm onUploadSuccess={handleUploadSuccess} />
    </div>
  );
};

export default UploadMaterial;
