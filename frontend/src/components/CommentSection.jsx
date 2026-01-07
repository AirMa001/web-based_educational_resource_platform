import { useState, useEffect, useContext } from 'react';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { FaPaperPlane, FaTrash, FaUserCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';

const CommentSection = ({ materialId }) => {
  const { user } = useContext(AuthContext);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchComments = async () => {
    try {
      const response = await API.get(`/comments/${materialId}`);
      setComments(response.data);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [materialId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setLoading(true);
    try {
      const response = await API.post(`/comments/${materialId}`, { content: newComment });
      setComments([response.data, ...comments]); // Prepend new comment
      setNewComment('');
    } catch (error) {
      toast.error('Failed to post comment');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await API.delete(`/comments/item/${commentId}`);
      setComments(comments.filter(c => c.id !== commentId));
      toast.success('Comment deleted');
    } catch (error) {
      toast.error('Failed to delete comment');
    }
  };

  return (
    <div className="mt-6 pt-6 border-t border-gray-100">
      <h4 className="text-lg font-semibold text-gray-800 mb-4">Comments ({comments.length})</h4>
      
      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-3 mb-6">
        <input
          type="text"
          className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
          placeholder="Write a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        <button 
          type="submit" 
          disabled={loading || !newComment.trim()}
          className="bg-emerald-600 text-white p-2.5 rounded-full hover:bg-emerald-700 disabled:opacity-50 transition"
        >
          <FaPaperPlane className="text-sm" />
        </button>
      </form>

      {/* List */}
      <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
        {comments.length === 0 ? (
            <p className="text-sm text-gray-400 text-center italic">No comments yet. Be the first!</p>
        ) : (
            comments.map(comment => (
                <div key={comment.id} className="flex gap-3 group">
                    <div className="mt-1">
                        <FaUserCircle className="text-gray-300 text-2xl" />
                    </div>
                    <div className="flex-1 bg-gray-50 rounded-2xl px-4 py-2 relative">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold text-gray-700">
                                {comment.student?.name || comment.student?.email || 'User'} 
                                {comment.student?.role === 'LECTURER' && <span className="ml-1 text-[10px] bg-purple-100 text-purple-600 px-1.5 rounded-full">Lecturer</span>}
                            </span>
                            <span className="text-[10px] text-gray-400">
                                {new Date(comment.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                        <p className="text-sm text-gray-600">{comment.content}</p>
                        
                        {(user?.id === comment.studentId || user?.role === 'ADMIN') && (
                            <button 
                                onClick={() => handleDelete(comment.id)}
                                className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition"
                                title="Delete"
                            >
                                <FaTrash className="text-xs" />
                            </button>
                        )}
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  );
};

export default CommentSection;
