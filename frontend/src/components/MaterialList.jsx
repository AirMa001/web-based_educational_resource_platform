import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { FaTrash, FaFilePdf, FaImage, FaVideo, FaDownload, FaEye, FaCommentAlt, FaBookmark, FaRegBookmark } from 'react-icons/fa';
import CommentSection from './CommentSection';

const MaterialList = ({ materials, fetchMaterials }) => {
  const { user } = useContext(AuthContext);
  const [expandedText, setExpandedText] = useState({});
  const [activeComments, setActiveComments] = useState({});
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());

  useEffect(() => {
      const fetchBookmarks = async () => {
          try {
              const response = await API.get('/bookmarks/ids');
              setBookmarkedIds(new Set(response.data));
          } catch (error) {
              console.error('Failed to fetch bookmarks', error);
          }
      };
      if (user) fetchBookmarks();
  }, [user]);

  const toggleBookmark = async (materialId) => {
      const isCurrentlyBookmarked = bookmarkedIds.has(materialId);
      setBookmarkedIds(prev => {
          const newSet = new Set(prev);
          if (isCurrentlyBookmarked) newSet.delete(materialId);
          else newSet.add(materialId);
          return newSet;
      });
      try {
          await API.post(`/bookmarks/${materialId}`);
      } catch (error) {
          setBookmarkedIds(prev => {
              const newSet = new Set(prev);
              if (isCurrentlyBookmarked) newSet.add(materialId);
              else newSet.delete(materialId);
              return newSet;
          });
          toast.error('Failed to update bookmark');
      }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this material?')) return;
    try {
      await API.delete(`/materials/${id}`);
      toast.success('Material deleted');
      fetchMaterials();
    } catch (error) {
      toast.error('Failed to delete material');
    }
  };

  const toggleText = (id) => {
      setExpandedText(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleComments = (id) => {
      setActiveComments(prev => ({ ...prev, [id]: !prev[id] }));
  };
  
  const getDownloadUrl = (url) => {
      if (!url) return '#';
      if (url.includes('cloudinary.com') && url.includes('/upload/')) {
          return url.replace('/upload/', '/upload/fl_attachment/');
      }
      return url;
  };

  const getPreviewUrl = (file) => {
      if (!file.url) return null;
      let previewUrl = null;
      if (file.type === 'IMAGE') previewUrl = file.url;
      else if (file.type === 'PDF' && file.url.includes('cloudinary.com')) {
           previewUrl = file.url.endsWith('.pdf') ? file.url.replace('.pdf', '.jpg') : file.url;
      }
      else if (file.type === 'VIDEO' && file.url.includes('cloudinary.com')) {
           const extIndex = file.url.lastIndexOf('.');
           if (extIndex !== -1) previewUrl = file.url.substring(0, extIndex) + '.jpg';
      }
      if (previewUrl && previewUrl.includes('/upload/') && !previewUrl.includes('/f_auto,q_auto/')) {
          return previewUrl.replace('/upload/', '/upload/f_auto,q_auto,w_600/');
      }
      return previewUrl;
  };

  return (
    <div className="space-y-10">
      {materials.map((material) => (
        <article key={material.id} className="bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500 overflow-hidden group">
          {/* Main Card Content */}
          <div className="p-8 md:p-10">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md">Resource</span>
                        <span className="text-slate-400 text-xs font-medium">{new Date(material.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 leading-tight mb-2 group-hover:text-emerald-600 transition-colors">{material.title}</h3>
                    <p className="text-slate-500 text-sm font-semibold flex items-center gap-2">
                        By <span className="text-slate-900">{material.lecturer?.name || material.lecturer?.email}</span>
                    </p>
                </div>
                
                <div className="flex gap-2">
                    <button onClick={() => toggleBookmark(material.id)} className="text-slate-300 hover:text-yellow-500 transition-all p-2 bg-slate-50 rounded-xl">
                        {bookmarkedIds.has(material.id) ? <FaBookmark className="text-yellow-500" /> : <FaRegBookmark />}
                    </button>
                    {(user?.role === 'ADMIN' || (user?.role === 'LECTURER' && material.lecturerId === user.id)) && (
                        <button onClick={() => handleDelete(material.id)} className="text-slate-300 hover:text-red-500 transition-all p-2 bg-slate-50 rounded-xl">
                            <FaTrash />
                        </button>
                    )}
                </div>
            </div>

            {material.description && (
                <p className="text-slate-600 leading-relaxed mb-8 text-lg">{material.description}</p>
            )}

            {material.content && (
                <div className="bg-slate-50/50 p-6 rounded-2xl text-slate-800 mb-8 border border-slate-100 italic">
                    <div className={`whitespace-pre-wrap ${!expandedText[material.id] && material.content.length > 300 ? 'line-clamp-4' : ''}`}>
                        "{material.content}"
                    </div>
                    {material.content.length > 300 && (
                        <button onClick={() => toggleText(material.id)} className="text-emerald-600 text-sm font-bold mt-4 hover:underline">
                            {expandedText[material.id] ? 'Show Less' : 'Read Full Text'}
                        </button>
                    )}
                </div>
            )}

            {/* Files Grid */}
            {material.files && material.files.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {material.files.map(file => {
                        const previewUrl = getPreviewUrl(file);
                        return (
                            <div key={file.id} className="relative bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-emerald-200 transition-all duration-300 group/file overflow-hidden">
                                <div className="h-48 bg-slate-100 flex items-center justify-center overflow-hidden relative">
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Preview" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover/file:scale-110" />
                                    ) : (
                                        <div className="text-slate-300">
                                            {file.type === 'PDF' && <FaFilePdf size={48} />}
                                            {file.type === 'VIDEO' && <FaVideo size={48} />}
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-slate-900/0 group-hover/file:bg-slate-900/40 transition-all flex items-center justify-center gap-4 opacity-0 group-hover/file:opacity-100">
                                        <a href={file.url} target="_blank" rel="noopener noreferrer" className="bg-white p-3 rounded-full text-slate-900 hover:scale-110 transition-transform"><FaEye /></a>
                                        <a href={getDownloadUrl(file.url)} download className="bg-emerald-500 p-3 rounded-full text-white hover:scale-110 transition-transform"><FaDownload /></a>
                                    </div>
                                </div>
                                <div className="p-4 flex items-center gap-3">
                                    <div className="text-emerald-500">
                                        {file.type === 'PDF' && <FaFilePdf />}
                                        {file.type === 'IMAGE' && <FaImage />}
                                        {file.type === 'VIDEO' && <FaVideo />}
                                    </div>
                                    <p className="text-xs font-bold text-slate-700 truncate flex-1">{file.publicId?.split('/').pop() || 'Document'}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="mt-8 pt-8 border-t border-slate-100">
                <button onClick={() => toggleComments(material.id)} className={`flex items-center gap-3 text-sm font-bold transition-all px-6 py-3 rounded-xl ${activeComments[material.id] ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                    <FaCommentAlt /> {activeComments[material.id] ? 'Close Discussion' : 'Discussion'}
                </button>
            </div>

            {activeComments[material.id] && (
                <div className="mt-6 animate-fade-in">
                    <CommentSection materialId={material.id} />
                </div>
            )}
          </div>
        </article>
      ))}
    </div>
  );
};

export default MaterialList;
