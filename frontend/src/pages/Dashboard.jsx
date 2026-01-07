import { useEffect, useState, useContext, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../api/axios';
import MaterialList from '../components/MaterialList';
import { toast } from 'react-toastify';
import { FaSearch, FaFilter, FaSortAmountDown, FaBookOpen, FaUserCircle } from 'react-icons/fa';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [materials, setMaterials] = useState([]);
  const [filteredMaterials, setFilteredMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLecturer, setSelectedLecturer] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('newest');

  const fetchMaterials = async (pageNum = 1, reset = false) => {
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      const response = await API.get(`/materials?page=${pageNum}&limit=10`);
      const { data, meta } = response.data;

      setMaterials(prev => reset ? data : [...prev, ...data]);
      setHasMore(pageNum < meta.totalPages);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch materials');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchMaterials(1, true);
  }, []);

  const handleLoadMore = () => {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchMaterials(nextPage);
  };

  const lecturers = useMemo(() => {
      const uniqueIds = new Set();
      const list = [];
      materials.forEach(m => {
          if (m.lecturer && !uniqueIds.has(m.lecturer.id)) {
              uniqueIds.add(m.lecturer.id);
              list.push(m.lecturer);
          }
      });
      return list;
  }, [materials]);

  useEffect(() => {
    let result = [...materials];
    if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        result = result.filter(material => 
            material.title.toLowerCase().includes(query) ||
            (material.description && material.description.toLowerCase().includes(query)) ||
            (material.content && material.content.toLowerCase().includes(query))
        );
    }
    if (selectedLecturer !== 'ALL') {
        result = result.filter(material => material.lecturerId === selectedLecturer);
    }
    result.sort((a, b) => {
        const dateA = new Date(a.createdAt);
        const dateB = new Date(b.createdAt);
        return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
    setFilteredMaterials(result);
  }, [searchQuery, selectedLecturer, sortOrder, materials]);

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20">
        {/* Minimalist Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30">
            <div className="container mx-auto px-8 py-5 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-4 animate-fade-in">
                    <div className="bg-slate-100 p-3 rounded-xl">
                        <FaUserCircle className="text-slate-400 text-3xl" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                            {user?.name || (user?.role === 'ADMIN' ? 'Admin' : 'User')}
                        </h1>
                        <p className="text-slate-500 text-sm font-medium uppercase tracking-widest">{user?.role} Dashboard</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-4 py-2 rounded-lg text-slate-600 text-sm font-semibold shadow-sm">
                    <FaBookOpen className="text-emerald-500" />
                    <span>{filteredMaterials.length} Resources Available</span>
                </div>
            </div>
        </header>

        <main className="container mx-auto px-8 pt-10">
            {/* Action Bar */}
            <div className="flex flex-col lg:flex-row gap-4 mb-12 animate-slide-up">
                {/* Search */}
                <div className="flex-1 relative">
                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 transition-all shadow-sm"
                        placeholder="Search educational resources..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="flex gap-3">
                    <div className="relative">
                        <select
                            className="pl-4 pr-10 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-700 font-medium focus:outline-none focus:ring-4 focus:ring-emerald-500/5 appearance-none cursor-pointer shadow-sm min-w-[200px]"
                            value={selectedLecturer}
                            onChange={(e) => setSelectedLecturer(e.target.value)}
                        >
                            <option value="ALL">All Sources</option>
                            {lecturers.map(l => (
                                <option key={l.id} value={l.id}>{l.name || l.email}</option>
                            ))}
                        </select>
                        <FaFilter className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs" />
                    </div>

                    <div className="relative">
                        <select
                            className="pl-4 pr-10 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-700 font-medium focus:outline-none focus:ring-4 focus:ring-emerald-500/5 appearance-none cursor-pointer shadow-sm"
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                        >
                            <option value="newest">Recent</option>
                            <option value="oldest">Oldest</option>
                        </select>
                        <FaSortAmountDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs" />
                    </div>
                </div>
            </div>

            {/* Grid Content */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
                    {[1,2,3,4].map(i => (
                        <div key={i} className="bg-white h-64 rounded-3xl border border-slate-100 shadow-sm"></div>
                    ))}
                </div>
            ) : (
                <div className="max-w-6xl mx-auto">
                    {filteredMaterials.length > 0 ? (
                        <>
                            <div className="animate-slide-up animation-delay-200">
                                <MaterialList materials={filteredMaterials} fetchMaterials={() => fetchMaterials(1, true)} />
                            </div>
                            
                            {hasMore && !searchQuery && selectedLecturer === 'ALL' && (
                                <div className="flex justify-center mt-16">
                                    <button 
                                        onClick={handleLoadMore}
                                        disabled={loadingMore}
                                        className="bg-slate-900 text-white px-10 py-4 rounded-2xl hover:bg-slate-800 font-bold tracking-wide transition-all shadow-xl shadow-slate-200 disabled:opacity-50 active:scale-95"
                                    >
                                        {loadingMore ? 'Syncing...' : 'Load More Content'}
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="text-center py-32 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                            <div className="bg-slate-50 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-300">
                                <FaSearch size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">No matching resources</h3>
                            <p className="text-slate-500">Refine your search or check back later.</p>
                        </div>
                    )}
                </div>
            )}
        </main>
    </div>
  );
};

export default Dashboard;
