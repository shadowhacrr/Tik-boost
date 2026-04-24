import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router';
import { 
  LogOut, Package, CheckCircle, Clock, DollarSign,
  CreditCard, Send,
  ChevronDown, ChevronUp, Settings, Shield
} from 'lucide-react';
import { toast } from 'sonner';

interface Order {
  id: number;
  tiktokUsername: string;
  service: string;
  quantity: number;
  totalPrice: number;
  status: string;
  transactionId: string;
  paymentScreenshot: string;
  customerName: string;
  customerPhone: string;
  adminMessage: string;
  createdAt: string;
}

interface Stats {
  total: number;
  pending: number;
  completed: number;
}

export default function AdminDashboard() {
  const { adminId } = useParams<{ adminId: string }>();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, pending: 0, completed: 0 });
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [customMessage, setCustomMessage] = useState('');
  const [showPaymentSetup, setShowPaymentSetup] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('jazzcash');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [loading, setLoading] = useState(false);
  const [adminData, setAdminData] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem('adminData');
    if (!stored) {
      navigate('/');
      return;
    }
    const parsed = JSON.parse(stored);
    if (parsed.id !== parseInt(adminId || '0')) {
      navigate('/');
      return;
    }
    setAdminData(parsed);
    setPaymentMethod(parsed.paymentMethod || 'jazzcash');
    setAccountNumber(parsed.accountNumber || '');
    setAccountName(parsed.accountName || '');
    fetchOrders();
    fetchStats();
    const interval = setInterval(() => {
      fetchOrders();
      fetchStats();
    }, 10000);
    return () => clearInterval(interval);
  }, [adminId]);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`/api/admin/orders/${adminId}`);
      const data = await res.json();
      if (data.success) setOrders(data.orders);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`/api/admin/stats/${adminId}`);
      const data = await res.json();
      if (data.success) setStats(data.stats);
    } catch (e) {
      console.error(e);
    }
  };

  const updateOrderStatus = async (orderId: number, status: string, message?: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, message })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Order ${status}!`);
        fetchOrders();
        fetchStats();
        setSelectedOrder(null);
      }
    } catch (e) {
      toast.error('Failed to update order');
    }
    setLoading(false);
  };

  const sendMessage = async (orderId: number) => {
    if (!customMessage.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, message: customMessage })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Message sent!');
        setCustomMessage('');
        fetchOrders();
      }
    } catch (e) {
      toast.error('Failed to send message');
    }
    setLoading(false);
  };

  const updatePaymentDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          adminId: parseInt(adminId || '0'), 
          paymentMethod, 
          accountNumber, 
          accountName 
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Payment details updated!');
        const updated = { ...adminData, paymentMethod, accountNumber, accountName };
        localStorage.setItem('adminData', JSON.stringify(updated));
        setShowPaymentSetup(false);
      }
    } catch (e) {
      toast.error('Failed to update payment details');
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminData');
    navigate('/');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'paid': return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20';
      case 'pending': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
    }
  };

  if (!adminData) return null;

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Admin Dashboard</h1>
              <p className="text-sm text-gray-400">@{adminData.username}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPaymentSetup(!showPaymentSetup)}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all text-sm flex items-center gap-2"
            >
              <Settings className="w-4 h-4" /> Payment Setup
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all text-sm flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </motion.div>

        {/* Payment Setup Panel */}
        <AnimatePresence>
          {showPaymentSetup && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-cyan-500" />
                  Payment Setup
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                    >
                      <option value="jazzcash">JazzCash</option>
                      <option value="easypaisa">EasyPaisa</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Account Number</label>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="03XX-XXXXXXX"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Account Name</label>
                    <input
                      type="text"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>
                </div>
                <button
                  onClick={updatePaymentDetails}
                  disabled={loading}
                  className="mt-4 px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl font-medium transition-all disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Payment Details'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Orders', value: stats.total, icon: Package, color: 'from-purple-500 to-pink-500' },
            { label: 'Pending', value: stats.pending, icon: Clock, color: 'from-amber-500 to-orange-500' },
            { label: 'Completed', value: stats.completed, icon: CheckCircle, color: 'from-emerald-500 to-teal-500' },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-5"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${stat.color} flex items-center justify-center`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-2xl font-bold">{stat.value}</span>
                </div>
                <p className="text-sm text-gray-400">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Unique Link */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card rounded-2xl p-4 mb-8"
        >
          <p className="text-sm text-gray-400 mb-1">Your Unique User Link</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 bg-black/50 rounded-lg px-3 py-2 text-sm text-cyan-400 font-mono">
              {`${window.location.origin}/?admin=${adminData.username}`}
            </code>
            <button
              onClick={() => {
                navigator.clipboard.writeText(`${window.location.origin}/?admin=${adminData.username}`);
                toast.success('Link copied!');
              }}
              className="px-3 py-2 bg-cyan-500/20 text-cyan-400 rounded-lg text-sm hover:bg-cyan-500/30 transition-all"
            >
              Copy
            </button>
          </div>
        </motion.div>

        {/* Orders List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl overflow-hidden"
        >
          <div className="p-6 border-b border-white/10">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Package className="w-5 h-5 text-pink-500" />
              Orders
            </h2>
          </div>
          <div className="divide-y divide-white/5">
            {orders.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No orders yet. Share your unique link to get orders!
              </div>
            ) : (
              orders.map((order) => (
                <motion.div
                  key={order.id}
                  layout
                  className="p-4 hover:bg-white/5 transition-colors"
                >
                  <div 
                    className="flex items-center justify-between cursor-pointer"
                    onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        order.status === 'completed' ? 'bg-emerald-500/20' :
                        order.status === 'paid' ? 'bg-cyan-500/20' :
                        'bg-amber-500/20'
                      }`}>
                        {order.status === 'completed' ? <CheckCircle className="w-5 h-5 text-emerald-400" /> :
                         order.status === 'paid' ? <DollarSign className="w-5 h-5 text-cyan-400" /> :
                         <Clock className="w-5 h-5 text-amber-400" />}
                      </div>
                      <div>
                        <p className="font-medium">Order #{order.id}</p>
                        <p className="text-sm text-gray-400">@{order.tiktokUsername} • {order.service} • {order.quantity}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                      {selectedOrder?.id === order.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                    </div>
                  </div>

                  <AnimatePresence>
                    {selectedOrder?.id === order.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 overflow-hidden"
                      >
                        <div className="bg-white/5 rounded-xl p-4 space-y-3">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><span className="text-gray-400">Customer:</span> <span className="text-white">{order.customerName || 'N/A'}</span></div>
                            <div><span className="text-gray-400">Phone:</span> <span className="text-white">{order.customerPhone || 'N/A'}</span></div>
                            <div><span className="text-gray-400">Transaction ID:</span> <span className="text-white font-mono">{order.transactionId || 'N/A'}</span></div>
                            <div><span className="text-gray-400">Amount:</span> <span className="text-white font-bold">PKR {order.totalPrice}</span></div>
                          </div>
                          
                          {order.paymentScreenshot && (
                            <img src={order.paymentScreenshot} alt="Payment" className="max-h-40 rounded-lg" />
                          )}

                          {order.adminMessage && (
                            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-3">
                              <p className="text-cyan-400 text-sm">{order.adminMessage}</p>
                            </div>
                          )}

                          {/* Custom Message Input */}
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={customMessage}
                              onChange={(e) => setCustomMessage(e.target.value)}
                              placeholder="Send custom message to user..."
                              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 text-sm"
                            />
                            <button
                              onClick={() => sendMessage(order.id)}
                              disabled={loading || !customMessage.trim()}
                              className="px-3 py-2 bg-cyan-500/20 text-cyan-400 rounded-xl hover:bg-cyan-500/30 transition-all disabled:opacity-50"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Action Buttons */}
                          {order.status !== 'completed' && (
                            <div className="flex gap-2">
                              {order.status === 'pending' && (
                                <button
                                  onClick={() => updateOrderStatus(order.id, 'paid')}
                                  disabled={loading}
                                  className="flex-1 py-2 bg-cyan-500/20 text-cyan-400 rounded-xl hover:bg-cyan-500/30 transition-all text-sm font-medium disabled:opacity-50"
                                >
                                  Mark as Paid
                                </button>
                              )}
                              <button
                                onClick={() => updateOrderStatus(order.id, 'completed')}
                                disabled={loading}
                                className="flex-1 py-2 bg-emerald-500/20 text-emerald-400 rounded-xl hover:bg-emerald-500/30 transition-all text-sm font-medium disabled:opacity-50"
                              >
                                Complete Order
                              </button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
