// src/components/MR/MyDoctors.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Eye, Mail, ChevronLeft, ChevronRight, Pencil, UserPlus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
// 1. Import your Medical Image Uploader component here
import MedicalImageUploader from '../ui/MedicalImageUploader';

const MyDoctors = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDoctors, setTotalDoctors] = useState(0);
  const itemsPerPage = 20;

  // State to manage which doctor's uploader is open
  const [activeUploadDoctorId, setActiveUploadDoctorId] = useState(null);

  // Doctor whose images are being viewed (eye button)
  const [viewDoctor, setViewDoctor] = useState(null);
  const getImageUrl = (img) => img.filePath?.startsWith('http') ? img.filePath : `${window.location.origin}/${String(img.filePath || '').replace(/\\/g, '/')}`;

  // ── Add Doctor form state ─────────────────────────────
  const [addForm, setAddForm] = useState({
    name: '', specialty: '', qualification: '', registrationNo: '',
    email: '', mobile: '', clinic: '', city: '', state: '', address: '', campaignId: ''
  });
  const [campaigns, setCampaigns] = useState([]);
  const [adding, setAdding] = useState(false);
  const [addMsg, setAddMsg] = useState('');
  const [addError, setAddError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('mrToken');
    axios.get('/api/mr/campaigns', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setCampaigns(res.data.data || []))
      .catch(() => {});
  }, []);

  const handleAddChange = (e) => setAddForm({ ...addForm, [e.target.name]: e.target.value });

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setAdding(true); setAddMsg(''); setAddError('');
    try {
      const token = localStorage.getItem('mrToken');
      await axios.post('/api/mr/doctors', addForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAddMsg('Doctor added successfully');
      setAddForm({ name: '', specialty: '', qualification: '', registrationNo: '', email: '', mobile: '', clinic: '', city: '', state: '', address: '', campaignId: '' });
      fetchDoctors();
    } catch (err) {
      setAddError(err.response?.data?.error || 'Failed to add doctor');
    } finally {
      setAdding(false);
    }
  };

  const inputCls = "w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

  // ── Server-side pagination: fetch only this page's 20 ──
  const fetchDoctors = async () => {
    try {
      const token = localStorage.getItem('mrToken');
      const response = await axios.get('/api/mr/doctors', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page: currentPage,
          limit: itemsPerPage,
          search: searchTerm,
          consentStatus: statusFilter
        }
      });
      setDoctors(response.data.data || []);
      setTotalPages(response.data.pagination?.totalPages ?? 1);
      setTotalDoctors(response.data.pagination?.total ?? response.data.data.length);
    } catch (err) {
      console.error('Failed to fetch doctors', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch when the page changes
  useEffect(() => {
    fetchDoctors();
  }, [currentPage]);

  // Search / status change goes back to page 1 (page change above then fetches;
  // if already on page 1, fetch directly)
  useEffect(() => {
    if (currentPage === 1) fetchDoctors();
    else setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const handleSendConsent = (doctorId) => {
    navigate('/mr/send-consent', { state: { selectedDoctorId: doctorId } });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      accepted: { color: 'bg-green-100 text-green-800', label: 'Accepted' },
      sent: { color: 'bg-yellow-100 text-yellow-800', label: 'Sent' },
      not_sent: { color: 'bg-gray-100 text-gray-800', label: 'Not Sent' },
      expired: { color: 'bg-red-100 text-red-800', label: 'Expired' }
    };
    const config = statusConfig[status] || statusConfig.not_sent;
    return <span className={`px-2 py-1 text-xs rounded-full ${config.color}`}>{config.label}</span>;
  };

  // Pagination display numbers (server-side: doctors holds only this page)
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDoctors = doctors;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">My Doctors</h1>
        <p className="text-gray-600 mt-1">Manage and track consent status of your assigned doctors</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <div className="w-full lg:w-3/4 min-w-0">

          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, specialty or city..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="accepted">Accepted</option>
                  <option value="sent">Sent</option>
                  <option value="not_sent">Not Sent</option>
                  <option value="expired">Expired</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
            </div>
          </div>

          {/* Doctors Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specialty</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedDoctors.map((doctor) => (
                    <tr key={doctor._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{doctor.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500">{doctor.specialty || '—'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500">{doctor.email || '—'}</div>
                        <div className="text-xs text-gray-400">{doctor.mobile || '—'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500">{doctor.city || '—'}</div>
                        <div className="text-xs text-gray-400">{doctor.state || '—'}</div>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(doctor.consentStatus)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => navigate(`/mr/doctors/${doctor._id}`)}
                            className="p-1 text-blue-600 hover:text-blue-800"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => setActiveUploadDoctorId(doctor._id)}
                            className="p-1 text-green-600 hover:text-green-800"
                            title="Edit Doctor Records"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {doctor.consentStatus !== 'accepted' && (
                            <button
                              onClick={() => handleSendConsent(doctor._id)}
                              className="p-1 text-green-600 hover:text-green-800"
                              title="Send Consent"
                            >
                              <Mail className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {paginatedDoctors.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-sm text-gray-500">
                        No doctors found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalDoctors > 0 && (
              <div className="px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-sm text-gray-600">
                  Showing {startIndex + 1}–{startIndex + doctors.length} of {totalDoctors} doctors
                </span>

                {totalPages > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-8 h-8 text-sm rounded-lg ${
                          page === currentPage
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Add Doctor — right side, 25% */}
        <aside className="w-full lg:w-1/4 shrink-0 bg-white rounded-xl shadow-sm border border-gray-100 p-4 lg:sticky lg:top-6">
          <div className="flex items-center gap-2 mb-4">
            <UserPlus className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-gray-800">Add Doctor</h2>
          </div>

          {addMsg && <p className="mb-3 text-xs text-green-700 bg-green-100 rounded-lg px-3 py-2">{addMsg}</p>}
          {addError && <p className="mb-3 text-xs text-red-700 bg-red-100 rounded-lg px-3 py-2">{addError}</p>}

          <form onSubmit={handleAddDoctor} className="space-y-3">
            <input name="name" value={addForm.name} onChange={handleAddChange} required placeholder="Doctor Name *" className={inputCls} />
            <input name="email" type="email" value={addForm.email} onChange={handleAddChange} required placeholder="Email *" className={inputCls} />
            <input name="mobile" value={addForm.mobile} onChange={handleAddChange} placeholder="Mobile" className={inputCls} />
            <input name="specialty" value={addForm.specialty} onChange={handleAddChange} placeholder="Specialty" className={inputCls} />
            <input name="qualification" value={addForm.qualification} onChange={handleAddChange} placeholder="Qualification (MBBS, MD)" className={inputCls} />
            <input name="registrationNo" value={addForm.registrationNo} onChange={handleAddChange} placeholder="Registration No." className={inputCls} />
            <input name="clinic" value={addForm.clinic} onChange={handleAddChange} placeholder="Clinic / Hospital" className={inputCls} />
            <input name="city" value={addForm.city} onChange={handleAddChange} placeholder="City" className={inputCls} />
            <input name="state" value={addForm.state} onChange={handleAddChange} placeholder="State" className={inputCls} />
            <textarea name="address" value={addForm.address} onChange={handleAddChange} placeholder="Address" rows={2} className={inputCls} />
            <select name="campaignId" value={addForm.campaignId} onChange={handleAddChange} className={inputCls}>
              <option value="">Select Campaign</option>
              {campaigns.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <button type="submit" disabled={adding} className="w-full py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50">
              {adding ? 'Adding...' : 'Add Doctor'}
            </button>
          </form>
        </aside>
      </div>

      {/* VIEW IMAGES POPUP */}
      {viewDoctor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
          onClick={() => setViewDoctor(null)}
        >
          <div
            className="w-full max-w-3xl bg-white rounded-2xl shadow-xl p-6 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800">{viewDoctor.name} — Images</h2>
              <button onClick={() => setViewDoctor(null)} className="p-1 text-gray-500 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {viewDoctor.imageFilePath?.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {viewDoctor.imageFilePath.map((img, i) => (
                  <a key={i} href={getImageUrl(img)} target="_blank" rel="noreferrer">
                    <img src={getImageUrl(img)} alt={img.fileName} className="w-full h-40 object-cover rounded-lg border border-gray-200" />
                    <p className="text-xs text-gray-500 mt-1 truncate">{img.fileName}</p>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-10">No images uploaded for this doctor yet.</p>
            )}
          </div>
        </div>
      )}

      {/* 3. DYNAMIC MODAL OVERLAY: Shows when an activeUploadDoctorId is present */}
      {activeUploadDoctorId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-200"
          onClick={() => setActiveUploadDoctorId(null)}
        >
          <div
            className="w-full max-w-2xl transform transition-transform"
            onClick={(e) => e.stopPropagation()}
          >
            <MedicalImageUploader
              doctorId={activeUploadDoctorId}
              onClose={() => setActiveUploadDoctorId(null)}
            />
          </div>
        </div>
      )}

    </div>
  );
};

export default MyDoctors;
