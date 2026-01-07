import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import UserList from '../components/UserList';
import { FaUserPlus, FaUserEdit, FaTimes } from 'react-icons/fa';
import { toast } from 'react-toastify';

const ManageUsers = () => {
  const { user, createUser, getUsers, deleteUser, updateUser } = useContext(AuthContext);
  
  // Form State
  const [role, setRole] = useState('LECTURER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [department, setDepartment] = useState('');
  const [course, setCourse] = useState('');
  
  // UI State
  const [lecturers, setLecturers] = useState([]);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingUser, setEditingUser] = useState(null); // Track user being edited

  const fetchData = async () => {
      setIsLoading(true);
      try {
          if (user && user.role !== 'ADMIN') {
             toast.error("Access Denied: You are not an admin.");
             return;
          }

          const allLecturers = await getUsers('LECTURER');
          const allStudents = await getUsers('STUDENT');
          
          setLecturers(allLecturers || []);
          setStudents(allStudents || []);
      } catch (error) {
          console.error("Error in ManageUsers fetchData:", error);
          toast.error("Failed to load users.");
      } finally {
          setIsLoading(false);
      }
  };

  useEffect(() => {
      if (user) fetchData();
  }, [user]);

  const handleEdit = (userToEdit) => {
      setEditingUser(userToEdit);
      setRole(userToEdit.role);
      setEmail(userToEdit.email);
      setName(userToEdit.name || '');
      setPassword(''); // Don't populate password
      
      if (userToEdit.role === 'STUDENT') {
          setStudentClass(userToEdit.studentClass || '');
          setDepartment('');
          setCourse('');
      } else {
          setDepartment(userToEdit.department || '');
          setCourse(userToEdit.course || '');
          setStudentClass('');
      }
      
      // Scroll to form
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
      setEditingUser(null);
      resetForm();
  };

  const resetForm = () => {
      setEmail('');
      setPassword('');
      setName('');
      setStudentClass('');
      setDepartment('');
      setCourse('');
      // Keep role as is
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = { 
        email, 
        role, 
        name,
        studentClass: role === 'STUDENT' ? studentClass : undefined,
        department: role === 'LECTURER' ? department : undefined,
        course: role === 'LECTURER' ? course : undefined
    };

    if (password) formData.password = password; // Only send password if changed

    let success = false;
    if (editingUser) {
        success = await updateUser(editingUser.id, formData);
    } else {
        if (!password) {
            toast.error('Password is required for new users');
            setIsSubmitting(false);
            return;
        }
        success = await createUser({ ...formData, password });
    }

    setIsSubmitting(false);

    if (success) {
      resetForm();
      setEditingUser(null);
      fetchData(); 
    }
  };

  const handleDelete = async (id) => {
      if(window.confirm('Are you sure you want to delete this user?')) {
          const success = await deleteUser(id);
          if(success) fetchData();
      }
  };

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading users...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">User Management</h1>

      {/* Create/Edit User Section */}
      <div className={`bg-white p-6 rounded-xl shadow-md mb-10 border-l-4 ${editingUser ? 'border-blue-500' : 'border-emerald-500'}`}>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2 text-gray-700">
                {editingUser ? <FaUserEdit className="text-blue-500" /> : <FaUserPlus className="text-emerald-500" />} 
                {editingUser ? 'Edit User' : 'Create New User'}
            </h2>
            {editingUser && (
                <button onClick={handleCancelEdit} className="text-gray-500 hover:text-red-500 flex items-center gap-1 text-sm font-semibold">
                    <FaTimes /> Cancel
                </button>
            )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
                <label className="block text-gray-600 font-medium mb-1 text-sm">Role</label>
                <select 
                    className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    disabled={!!editingUser} // Prevent role change during edit for simplicity
                >
                    <option value="LECTURER">Lecturer</option>
                    <option value="STUDENT">Student</option>
                </select>
            </div>
            
            <div>
                <label className="block text-gray-600 font-medium mb-1 text-sm">Full Name</label>
                <input
                    type="text"
                    className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="John Doe"
                />
            </div>

            <div>
                <label className="block text-gray-600 font-medium mb-1 text-sm">Email</label>
                <input
                    type="email"
                    className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="user@example.com"
                />
            </div>
            
            <div>
                <label className="block text-gray-600 font-medium mb-1 text-sm">Password {editingUser && '(Leave blank to keep)'}</label>
                <input
                    type="password"
                    className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required={!editingUser}
                    placeholder={editingUser ? "Unchanged" : "••••••••"}
                />
            </div>

            {role === 'LECTURER' && (
                <>
                    <div>
                        <label className="block text-gray-600 font-medium mb-1 text-sm">Department</label>
                        <input
                            type="text"
                            className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            required
                            placeholder="e.g. Computer Science"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-600 font-medium mb-1 text-sm">Course Teaching</label>
                        <input
                            type="text"
                            className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            value={course}
                            onChange={(e) => setCourse(e.target.value)}
                            required
                            placeholder="e.g. Intro to AI"
                        />
                    </div>
                </>
            )}

            {role === 'STUDENT' && (
                <div>
                    <label className="block text-gray-600 font-medium mb-1 text-sm">Class / Grade</label>
                    <input
                        type="text"
                        className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        value={studentClass}
                        onChange={(e) => setStudentClass(e.target.value)}
                        required
                        placeholder="e.g. Grade 10-A"
                    />
                </div>
            )}

            <div className="md:col-span-2 lg:col-span-3 mt-2">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`${editingUser ? 'bg-blue-600 hover:bg-blue-700' : 'bg-emerald-600 hover:bg-emerald-700'} text-white font-bold py-2 px-8 rounded transition w-full md:w-auto ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                    {isSubmitting ? (editingUser ? 'Updating...' : 'Creating...') : (editingUser ? 'Update User' : 'Create User')}
                </button>
            </div>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <UserList title="Lecturers" users={lecturers} onDelete={handleDelete} onEdit={handleEdit} />
          <UserList title="Students" users={students} onDelete={handleDelete} onEdit={handleEdit} />
      </div>
    </div>
  );
};

export default ManageUsers;