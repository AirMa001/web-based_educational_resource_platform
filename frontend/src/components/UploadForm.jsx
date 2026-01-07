import { useState } from 'react';
import API from '../api/axios';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaCloudUploadAlt, FaFileAlt, FaTimes } from 'react-icons/fa';

// Client-side Cloudinary settings
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'your_cloud_name_here';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_PRESET || 'educational_platform_unsigned';

const UploadForm = ({ onUploadSuccess }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isTextPost, setIsTextPost] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  /**
   * Helper to map browser files to the backend schema FileType
   */
  const determineFileType = (file) => {
    if (file.type.startsWith('image/')) return 'IMAGE';
    if (file.type.startsWith('video/')) return 'VIDEO';
    return 'PDF';
  };

  /**
   * Validates file size before allowing selection
   */
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB limit

    const oversizedFiles = files.filter(file => file.size > MAX_SIZE);
    
    if (oversizedFiles.length > 0) {
      toast.error(`File too large! Max 10MB. (${oversizedFiles[0].name} is too big)`);
      e.target.value = null; 
      return;
    }

    // Accumulate files in local state
    setSelectedFiles(prev => [...prev, ...files]);
    e.target.value = null; 
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  /**
   * Directly uploads binary file to Cloudinary Unsigned API.
   * This prevents large file transfers from saturating the application server.
   */
  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);
    formData.append('folder', 'educational-platform'); 

    const resourceType = file.type.startsWith('video/') ? 'video' : 'image';

    try {
        const response = await axios.post(
            `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`,
            formData
        );
        // Extract the unique identifier and secure URL
        return {
            url: response.data.secure_url,
            publicId: response.data.public_id,
            type: determineFileType(file)
        };
    } catch (error) {
        console.error('Cloudinary Upload Error:', error);
        throw new Error(`Failed to upload ${file.name}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isTextPost && !content) return toast.error('Enter content for announcement');
    if (!isTextPost && selectedFiles.length === 0) return toast.error('Select at least one file');

    setUploading(true);
    setUploadProgress(0);

    try {
        let uploadedFilesData = [];

        // 1. Process all file uploads in parallel
        if (!isTextPost && selectedFiles.length > 0) {
            const totalFiles = selectedFiles.length;
            let completed = 0;

            const uploadPromises = selectedFiles.map(async (file) => {
                const data = await uploadToCloudinary(file);
                completed++;
                setUploadProgress(Math.round((completed / totalFiles) * 100));
                return data;
            });

            uploadedFilesData = await Promise.all(uploadPromises);
        }

        // 2. Submit the collected metadata (URLs) to our server
        const payload = {
            title,
            description,
            content: isTextPost ? content : null,
            files: uploadedFilesData
        };

        await API.post('/materials', payload); // Backend handles database persistence

        toast.success('Material posted successfully!');
        
        setTitle('');
        setDescription('');
        setContent('');
        setSelectedFiles([]);
        setUploadProgress(0);
        if (onUploadSuccess) onUploadSuccess();

    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
      {/* ... UI logic ... */}
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <FaCloudUploadAlt className="text-emerald-600" /> Create New Material
      </h2>
      
      <div className="flex gap-4 mb-4">
          <button 
            type="button" 
            onClick={() => setIsTextPost(false)}
            className={`px-4 py-2 rounded text-sm font-semibold transition ${!isTextPost ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
              Upload Files
          </button>
          <button 
            type="button" 
            onClick={() => setIsTextPost(true)}
            className={`px-4 py-2 rounded text-sm font-semibold transition ${isTextPost ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
              Text Announcement
          </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-gray-700 font-medium mb-1">Title</label>
          <input
            type="text"
            className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="e.g., Lecture Notes"
          />
        </div>
        
        <div>
          <label className="block text-gray-700 font-medium mb-1">Description <span className="text-gray-400 font-normal text-xs">(Optional)</span></label>
          <input
            type="text"
            className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief overview..."
          />
        </div>

        {isTextPost ? (
            <div>
              <label className="block text-gray-700 font-medium mb-1">Content</label>
              <textarea
                className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500 h-32"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                placeholder="Enter content..."
              ></textarea>
            </div>
        ) : (
            <div>
              <label className="block text-gray-700 font-medium mb-1">Attach Files <span className="text-xs text-gray-400 font-normal">(Max 10MB per file)</span></label>
              <input
                type="file"
                multiple 
                className="w-full text-gray-700 border border-gray-300 rounded p-1 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                onChange={handleFileChange}
                accept=".pdf,image/*,video/*"
              />
              
              {selectedFiles.length > 0 && (
                  <div className="mt-3 space-y-2 max-h-40 overflow-y-auto pr-1">
                      {selectedFiles.map((file, idx) => (
                          <div key={idx} className="flex items-center justify-between bg-gray-50 p-2 rounded border border-gray-200 animate-fade-in">
                              <div className="flex items-center gap-2 overflow-hidden">
                                  <FaFileAlt className="text-emerald-500 flex-shrink-0" />
                                  <span className="text-xs text-gray-600 truncate">{file.name}</span>
                                  <span className="text-[10px] text-gray-400 italic">({Math.round(file.size / 1024)} KB)</span>
                              </div>
                              <button type="button" onClick={() => removeFile(idx)} className="text-red-500 hover:text-red-700 p-1">
                                  <FaTimes />
                              </button>
                          </div>
                      ))}
                  </div>
              )}
            </div>
        )}

        <button
          type="submit"
          disabled={uploading}
          className={`w-full text-white font-bold py-2 px-4 rounded transition ${
            uploading ? 'bg-gray-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'
          }`}
        >
          {uploading ? `Uploading ${selectedFiles.length} file(s)... ${uploadProgress}%` : 'Post Material'}
        </button>
      </form>
    </div>
  );
};

export default UploadForm;