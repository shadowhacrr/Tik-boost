import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router';
import { 
  LogOut, Crown, Users, Plus, Trash2, Package,
  Star, AlertTriangle, 
  DollarSign, Settings, ChevronDown, ChevronUp, Loader2,
  Phone, Activity
} from 'lucide-react';
import { toast } from 'sonner';

interface Admin {
  id: number;
  username: string;
  paymentMethod: string;
  accountNumber: string;
  accountName: string;
  uniqueLink: string;
  createdAt: string;
}

interface Order {
  id: number;
  tiktokUsername: string;
  service: string;
  quantity: number;
  totalPrice: number;
  status: string;
  transactionId: string;
  adminId: number;
  adminUsername: string;
  createdAt: string;
}

interface Review {
  id: number;
  orderId: number;
  adminId: number;
  adminUsername: string;
  rating: number;
  comment: string;
  userName: string;
  createdAt: string;
}

interface Complaint {
  id: number;
  orderId: number;
  adminId: number;
  adminUsername: string;
  message: string;
  userName: string;
  userPhone: string;
  status: string;
  createdAt: string;
}

interface AdminStat {
  adminId: number;
  username: string;
  pending: number;
  completed: number;
  total: number;
}

export default function OwnerDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('admins');
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [stats, setStats] = useState<AdminStat[]>([]);
  const [pricing, setPricing] = useState({ followers: 0, likes: 0, comments: 0, shares: 0 });
  const [newAdmin, setNewAdmin] = useState({ username: '', password: '', paymentMethod: 'jazzcash', accountNumber: '', accountName: '' });
  const [newPricing, setNewPricing] = useState({ followers: 0, likes: 0, comments: 0, shares: 0 });
  const [newCredentials, setNewCredentials] = useState({ username: '', password: '' });
  const [newWhatsapp, setNewWhatsapp] = useState('');
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);
  const [showWhatsapp, setShowWhatsapp] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('ownerLoggedIn');
    if (!isLoggedIn) {
      navigate('/owner');
      return;
    }
    fetchAllData();
    const interval = setInterval(fetchAllData, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchAllData = async () => {
    fetchAdmins();
    fetchOrders();
    fetchReviews();
    fetchComplaints();
    fetchStats();
    fetchPricing();
  };

  const fetchAdmins = async () => {
    try {
      const res = await fetch('/api/owner/admins');
      const data = await res.json();
      if (data.success) setAdmins(data.admins);
    } catch (e) {}
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/owner/orders');
      const data = await res.json();
      if (data.success) setOrders(data.orders);
    } catch (e) {}
  };

  const fetchReviews = async () => {
    try {
      const res = await fetch('/api/owner/reviews');
      const data = await res.json();
      if (data.success) setReviews(data.reviews);
    } catch (e) {}
  };

  const fetchComplaints = async () => {
    try {
      const res = await fetch('/api/owner/complaints');
      const data = await res.json();
      if (data.success) setComplaints(data.complaints);
    } catch (e) {}
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/owner/stats');
      const data = await res.json();
      if (data.success) setStats(data.stats);
    } catch (e) {}
  };

  const fetchPricing = async () => {
    try {
      const res = await fetch('/api/owner/pricing');
      const data = await res.json();
      if (data.success) {
        setPricing(data.pricing);
        setNewPricing(data.pricing);
      }
    } catch (e) {}
  };

  const addAdmin = async () => {
    if (!newAdmin.username || !newAdmin.password) {
      toast.error('Username and password required');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/owner/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAdmin)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Admin added!');
        setNewAdmin({ username: '', password: '', paymentMethod: 'jazzcash', accountNumber: '', accountName: '' });
        setShowAddAdmin(false);
        fetchAdmins();
        fetchStats();
      } else {
        toast.error(data.message);
      }
    } catch (e) {
      toast.error('Failed to add admin');
    }
    setLoading(false);
  };

  const removeAdmin = async (id: number) => {
    if (!confirm('Are you sure you want to remove this admin?')) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/owner/admins/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Admin removed!');
        fetchAdmins();
        fetchStats();
      }
    } catch (e) {
      toast.error('Failed to remove admin');
    }
    setLoading(false);
  };

  const updatePricing = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/owner/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPricing)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Pricing updated!');
        setPricing(data.pricing);
        setShowPricing(false);
      }
    } catch (e) {
      toast.error('Failed to update pricing');
    }
    setLoading(false);
  };

  const updateCredentials = async () => {
    if (!newCredentials.username || !newCredentials.password) {
      toast.error('Both fields required');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/owner/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCredentials)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Credentials updated!');
        setNewCredentials({ username: '', password: '' });
        setShowCredentials(false);
      }
    } catch (e) {
      toast.error('Failed to update credentials');
    }
    setLoading(false);
  };

  const updateWhatsapp = async () => {
    if (!newWhatsapp) return;
    setLoading(true);
    try {
      const res = await fetch('/api/owner/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ number: newWhatsapp })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('WhatsApp number updated!');
        setNewWhatsapp('');
        setShowWhatsapp(false);
      }
    } catch (e) {
      toast.error('Failed to update WhatsApp');
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('ownerLoggedIn');
    navigate('/owner');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'paid': return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20';
      case 'pending': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
    }
  };

  const tabs = [
    { id: 'admins', label: 'Admins', icon: Users },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'live', label: 'Live Monitor', icon: Activity },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'complaints', label: 'Complaints', icon: AlertTriangle },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-amber-500 flex items-center justify-center">
              <Crown className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gradient">Owner Dashboard</h1>
              <p className="text-sm text-gray-400">Master Control Center</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all text-sm flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </motion.div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                  activeTab === tab.id 
                    ? 'bg-gradient-to-r from-yellow-500 to-amber-500 text-white' 
                    : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* Admins Tab */}
        {activeTab === 'admins' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Manage Admins</h2>
              <button
                onClick={() => setShowAddAdmin(!showAddAdmin)}
                className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-amber-500 text-white rounded-xl text-sm font-medium flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Admin
              </button>
            </div>

            <AnimatePresence>
              {showAddAdmin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 overflow-hidden"
                >
                  <div className="glass-card rounded-2xl p-6">
                    <h3 className="font-bold mb-4">New Admin</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        value={newAdmin.username}
                        onChange={(e) => setNewAdmin({...newAdmin, username: e.target.value})}
                        placeholder="Username"
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/50"
                      />
                      <input
                        type="password"
                        value={newAdmin.password}
                        onChange={(e) => setNewAdmin({...newAdmin, password: e.target.value})}
                        placeholder="Password"
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/50"
                      />
                      <select
                        value={newAdmin.paymentMethod}
                        onChange={(e) => setNewAdmin({...newAdmin, paymentMethod: e.target.value})}
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-yellow-500/50"
                      >
                        <option value="jazzcash">JazzCash</option>
                        <option value="easypaisa">EasyPaisa</option>
                      </select>
                      <input
                        type="text"
                        value={newAdmin.accountNumber}
                        onChange={(e) => setNewAdmin({...newAdmin, accountNumber: e.target.value})}
                        placeholder="Account Number"
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/50"
                      />
                      <input
                        type="text"
                        value={newAdmin.accountName}
                        onChange={(e) => setNewAdmin({...newAdmin, accountName: e.target.value})}
                        placeholder="Account Name"
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/50 md:col-span-2"
                      />
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={addAdmin}
                        disabled={loading}
                        className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-amber-500 text-white rounded-xl text-sm font-medium disabled:opacity-50"
                      >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Add Admin'}
                      </button>
                      <button
                        onClick={() => setShowAddAdmin(false)}
                        className="px-4 py-2 bg-white/5 text-gray-400 rounded-xl text-sm hover:bg-white/10"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid gap-3">
              {admins.map((admin) => (
                <motion.div
                  key={admin.id}
                  layout
                  className="glass-card rounded-xl p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold">@{admin.username}</p>
                    <p className="text-sm text-gray-400">
                      {admin.paymentMethod} • {admin.accountNumber}
                    </p>
                    <code className="text-xs text-cyan-400 bg-black/50 px-2 py-1 rounded mt-1 inline-block">
                      {`${window.location.origin}/?admin=${admin.username}`}
                    </code>
                  </div>
                  <button
                    onClick={() => removeAdmin(admin.id)}
                    disabled={loading}
                    className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-all disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
              {admins.length === 0 && (
                <div className="text-center py-8 text-gray-500">No admins yet. Add your first admin!</div>
              )}
            </div>
          </motion.div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-lg font-bold mb-4">All Orders</h2>
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="divide-y divide-white/5">
                {orders.map((order) => (
                  <div key={order.id} className="p-4 hover:bg-white/5 transition-colors">
                    <div 
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
                    >
                      <div>
                        <p className="font-medium">Order #{order.id} • <span className="text-gray-400">@{order.adminUsername}</span></p>
                        <p className="text-sm text-gray-400">@{order.tiktokUsername} • {order.service} • {order.quantity}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize border ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                        <span className="text-sm font-bold">PKR {order.totalPrice}</span>
                        {selectedOrder?.id === order.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                    <AnimatePresence>
                      {selectedOrder?.id === order.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 overflow-hidden"
                        >
                          <div className="bg-white/5 rounded-lg p-3 text-sm space-y-1">
                            <p><span className="text-gray-400">Transaction ID:</span> {order.transactionId || 'N/A'}</p>
                            <p><span className="text-gray-400">Created:</span> {new Date(order.createdAt).toLocaleString()}</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
                {orders.length === 0 && <div className="p-8 text-center text-gray-500">No orders yet</div>}
              </div>
            </div>
          </motion.div>
        )}

        {/* Live Monitor Tab */}
        {activeTab === 'live' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400 animate-pulse" />
              Live Monitoring
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stats.map((stat) => (
                <motion.div
                  key={stat.adminId}
                  layout
                  className="glass-card rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold">@{stat.username}</h3>
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-white/5 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-white">{stat.total}</p>
                      <p className="text-xs text-gray-400">Total</p>
                    </div>
                    <div className="bg-amber-500/10 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-amber-400">{stat.pending}</p>
                      <p className="text-xs text-gray-400">Pending</p>
                    </div>
                    <div className="bg-emerald-500/10 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-emerald-400">{stat.completed}</p>
                      <p className="text-xs text-gray-400">Completed</p>
                    </div>
                  </div>
                  <div className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${stat.total > 0 ? (stat.completed / stat.total) * 100 : 0}%` }}
                      transition={{ duration: 1 }}
                    />
                  </div>
                </motion.div>
              ))}
              {stats.length === 0 && (
                <div className="col-span-full text-center py-8 text-gray-500">No admin data available</div>
              )}
            </div>
          </motion.div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-lg font-bold mb-4">Customer Reviews</h2>
            <div className="grid gap-3">
              {reviews.map((review) => (
                <div key={review.id} className="glass-card rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-500 to-amber-500 flex items-center justify-center text-white text-sm font-bold">
                        {review.userName[0]?.toUpperCase() || 'U'}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{review.userName}</p>
                        <p className="text-xs text-gray-400">via @{review.adminUsername}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} className={`w-4 h-4 ${s <= review.rating ? 'text-yellow-400 fill-current' : 'text-gray-600'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm">{review.comment}</p>
                </div>
              ))}
              {reviews.length === 0 && <div className="text-center py-8 text-gray-500">No reviews yet</div>}
            </div>
          </motion.div>
        )}

        {/* Complaints Tab */}
        {activeTab === 'complaints' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-lg font-bold mb-4">Complaints</h2>
            <div className="grid gap-3">
              {complaints.map((complaint) => (
                <div key={complaint.id} className="glass-card rounded-xl p-4 border-l-2 border-red-500">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-red-400" />
                      <span className="font-medium text-sm">Order #{complaint.orderId}</span>
                      <span className="text-xs text-gray-400">via @{complaint.adminUsername}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs ${complaint.status === 'open' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                      {complaint.status}
                    </span>
                  </div>
                  <p className="text-gray-300 text-sm mb-2">{complaint.message}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>{complaint.userName}</span>
                    <span>{complaint.userPhone}</span>
                  </div>
                </div>
              ))}
              {complaints.length === 0 && <div className="text-center py-8 text-gray-500">No complaints yet</div>}
            </div>
          </motion.div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Pricing Settings */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-yellow-500" />
                  Pricing Configuration
                </h3>
                <button
                  onClick={() => setShowPricing(!showPricing)}
                  className="text-sm text-yellow-400 hover:text-yellow-300"
                >
                  {showPricing ? 'Cancel' : 'Edit'}
                </button>
              </div>
              {showPricing ? (
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(newPricing).map(([key, value]) => (
                    <div key={key}>
                      <label className="text-sm text-gray-400 capitalize">{key} (PKR/unit)</label>
                      <input
                        type="number"
                        value={value}
                        onChange={(e) => setNewPricing({...newPricing, [key]: parseFloat(e.target.value) || 0})}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-yellow-500/50"
                      />
                    </div>
                  ))}
                  <button
                    onClick={updatePricing}
                    disabled={loading}
                    className="col-span-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-amber-500 text-white rounded-xl font-medium disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Save Pricing'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(pricing).map(([key, value]) => (
                    <div key={key} className="bg-white/5 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-gradient">PKR {value}</p>
                      <p className="text-xs text-gray-400 capitalize">per {key.slice(0, -1)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Owner Credentials */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold flex items-center gap-2">
                  <Settings className="w-5 h-5 text-cyan-500" />
                  Owner Credentials
                </h3>
                <button
                  onClick={() => setShowCredentials(!showCredentials)}
                  className="text-sm text-cyan-400 hover:text-cyan-300"
                >
                  {showCredentials ? 'Cancel' : 'Change'}
                </button>
              </div>
              {showCredentials && (
                <div className="grid gap-4">
                  <input
                    type="text"
                    value={newCredentials.username}
                    onChange={(e) => setNewCredentials({...newCredentials, username: e.target.value})}
                    placeholder="New Username"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
                  />
                  <input
                    type="password"
                    value={newCredentials.password}
                    onChange={(e) => setNewCredentials({...newCredentials, password: e.target.value})}
                    placeholder="New Password"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
                  />
                  <button
                    onClick={updateCredentials}
                    disabled={loading}
                    className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl font-medium disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Update Credentials'}
                  </button>
                </div>
              )}
            </div>

            {/* WhatsApp Number */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold flex items-center gap-2">
                  <Phone className="w-5 h-5 text-emerald-500" />
                  WhatsApp Number
                </h3>
                <button
                  onClick={() => setShowWhatsapp(!showWhatsapp)}
                  className="text-sm text-emerald-400 hover:text-emerald-300"
                >
                  {showWhatsapp ? 'Cancel' : 'Change'}
                </button>
              </div>
              {showWhatsapp && (
                <div className="grid gap-4">
                  <input
                    type="text"
                    value={newWhatsapp}
                    onChange={(e) => setNewWhatsapp(e.target.value)}
                    placeholder="+923001234567"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50"
                  />
                  <button
                    onClick={updateWhatsapp}
                    disabled={loading}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl font-medium disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Update WhatsApp'}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
