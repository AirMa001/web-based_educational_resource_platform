import { FaTrash, FaUserTie, FaUserGraduate, FaEdit } from 'react-icons/fa';

const UserList = ({ users, onDelete, onEdit, title }) => {
  if (!users.length) return <p className="text-gray-500 italic">No users found.</p>;

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden h-full">
        <h3 className="bg-gray-50 px-4 py-3 text-lg font-semibold text-gray-700 border-b flex justify-between items-center">
            {title}
            <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">{users.length}</span>
        </h3>
        <ul className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
            {users.map(user => (
                <li key={user.id} className="px-4 py-4 flex items-center justify-between hover:bg-gray-50 transition group">
                    <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-full flex-shrink-0 ${user.role === 'LECTURER' ? 'bg-purple-100 text-purple-600' : 'bg-emerald-100 text-emerald-600'}`}>
                            {user.role === 'LECTURER' ? <FaUserTie className="text-lg" /> : <FaUserGraduate className="text-lg" />}
                        </div>
                        <div>
                            <p className="font-bold text-gray-800">{user.name || 'Unnamed User'}</p>
                            <p className="text-sm text-gray-600">{user.email}</p>
                            
                            {/* Role Specific Details */}
                            <div className="text-xs text-gray-500 mt-1">
                                {user.role === 'LECTURER' && (
                                    <span>{user.department} • {user.course}</span>
                                )}
                                {user.role === 'STUDENT' && (
                                    <span>Class: {user.studentClass}</span>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                            onClick={() => onEdit(user)}
                            className="text-blue-400 hover:text-blue-600 p-2 rounded-full hover:bg-blue-50 transition"
                            title="Edit User"
                        >
                            <FaEdit />
                        </button>
                        <button 
                            onClick={() => onDelete(user.id)}
                            className="text-gray-300 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition"
                            title="Delete User"
                        >
                            <FaTrash />
                        </button>
                    </div>
                </li>
            ))}
        </ul>
    </div>
  );
};

export default UserList;
