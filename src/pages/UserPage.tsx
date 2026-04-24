import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router';
import { 
  User, Heart, MessageCircle, Share2, Users, 
  ArrowRight, CheckCircle, Upload, Send,
  MessageSquare, Star, AlertTriangle, Phone, CreditCard,
  Loader2, Zap, TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';

interface Pricing {
  followers: number;
  likes: number;
  comments: number;
  shares: number;
}

interface AdminPayment {
  method: string;
  accountNumber: string;
  accountName: string;
}

interface Order {
  id: number;
  tiktokUsername: string;
  service: string;
  quantity: number;
  totalPrice: number;
  status: string;
  adminMessage: string;
  createdAt: string;
}

const services = [
  { id: 'followers', name: 'Followers', icon: Users, color: 'from-pink-500 to-rose-500', priceKey: 'followers' as const },
  { id: 'likes', name: 'Likes', icon: Heart, color: 'from-red-500 to-pink-500', priceKey: 'likes' as const },
  { id: 'comments', name: 'Comments', icon: MessageCircle, color: 'from-cyan-500 to-blue-500', priceKey: 'comments' as const },
  { id: 'shares', name: 'Shares', icon: Share2, color: 'from-emerald-500 to-teal-500', priceKey: 'shares' as const },
];

export default function UserPage() {
  const [searchParams] = useSearchParams();
  const adminUsername = searchParams.get('admin') || localStorage.getItem('adminRef') || '';
  
  const [step, setStep] = useState(1);
  const [tiktokUsername, setTiktokUsername] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [quantity, setQuantity] = useState('');
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [adminPayment, setAdminPayment] = useState<AdminPayment | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [transactionId, setTransactionId] = useState('');
  const [screenshot, setScreenshot] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [complaintMessage, setComplaintMessage] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('+923001234567');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (adminUsername) {
      localStorage.setItem('adminRef', adminUsername);
    }
    fetchPricing();
    fetchWhatsApp();
    if (adminUsername) {
      fetchAdminPayment();
    }
  }, [adminUsername]);

  const fetchPricing = async () => {
    try {
      const res = await fetch('/api/pricing');
      const data = await res.json();
      if (data.success) setPricing(data.pricing);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAdminPayment = async () => {
    try {
      const res = await fetch(`/api/admin-payment/${adminUsername}`);
      const data = await res.json();
      if (data.success) setAdminPayment(data.payment);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchWhatsApp = async () => {
    try {
      const res = await fetch('/api/whatsapp');
      const data = await res.json();
      if (data.success) setWhatsappNumber(data.number);
    } catch (e) {
      console.error(e);
    }
  };

  const calculatePrice = () => {
    if (!pricing || !selectedService || !quantity) return 0;
    const pricePerUnit = pricing[selectedService as keyof Pricing];
    return pricePerUnit * parseInt(quantity);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const submitOrder = async () => {
    if (!adminUsername) {
      toast.error('Please access this page through an admin link');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tiktokUsername,
          service: selectedService,
          quantity: parseInt(quantity),
          totalPrice: calculatePrice(),
          adminUsername,
          customerName,
          customerPhone
        })
      });
      const data = await res.json();
      if (data.success) {
        setOrder(data.order);
        setStep(4);
        toast.success('Order submitted! Please complete payment.');
      } else {
        toast.error(data.message);
      }
    } catch (e) {
      toast.error('Failed to submit order');
    }
    setLoading(false);
  };

  const submitPayment = async () => {
    if (!order) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId, paymentScreenshot: screenshot })
      });
      const data = await res.json();
      if (data.success) {
        setStep(5);
        toast.success('Payment proof submitted! Admin will confirm shortly.');
      } else {
        toast.error(data.message);
      }
    } catch (e) {
      toast.error('Failed to submit payment');
    }
    setLoading(false);
  };

  const submitReview = async () => {
    if (!order) return;
    setLoading(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          rating: reviewRating,
          comment: reviewComment,
          userName: customerName || 'Anonymous'
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Review submitted! Thank you.');
        setShowReviewForm(false);
        setReviewComment('');
      }
    } catch (e) {
      toast.error('Failed to submit review');
    }
    setLoading(false);
  };

  const submitComplaint = async () => {
    if (!order) return;
    setLoading(true);
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          message: complaintMessage,
          userName: customerName || 'Anonymous',
          userPhone: customerPhone
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Complaint submitted! Owner will review it.');
        setShowComplaintForm(false);
        setComplaintMessage('');
      }
    } catch (e) {
      toast.error('Failed to submit complaint');
    }
    setLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-emerald-400 bg-emerald-400/10';
      case 'paid': return 'text-cyan-400 bg-cyan-400/10';
      case 'pending': return 'text-amber-400 bg-amber-400/10';
      default: return 'text-gray-400 bg-gray-400/10';
    }
  };

  if (!adminUsername) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card rounded-2xl p-8 max-w-md w-full text-center"
        >
          <AlertTriangle className="w-16 h-16 text-amber-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Invalid Access</h1>
          <p className="text-gray-400 mb-6">Please access this page through a valid admin link.</p>
          <p className="text-sm text-gray-500">Example: <code className="bg-white/10 px-2 py-1 rounded">/?admin=shadow</code></p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-cyan-500 flex items-center justify-center">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gradient">TikTok SMM</h1>
          </div>
          <p className="text-gray-400 text-sm">Boost your TikTok presence instantly</p>
          {adminUsername && (
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 text-xs text-gray-400">
              <TrendingUp className="w-3 h-3" />
              Agent: <span className="text-cyan-400 font-medium">@{adminUsername}</span>
            </div>
          )}
        </motion.div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {[1, 2, 3, 4, 5].map((s, i) => (
            <div key={s} className="flex items-center">
              <motion.div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  step >= s ? 'bg-gradient-to-r from-pink-500 to-cyan-500 text-white' : 'bg-white/10 text-gray-500'
                }`}
                animate={{ scale: step === s ? 1.1 : 1 }}
              >
                {step > s ? <CheckCircle className="w-4 h-4" /> : s}
              </motion.div>
              {i < 4 && (
                <div className={`w-12 h-0.5 mx-1 ${step > s ? 'bg-gradient-to-r from-pink-500 to-cyan-500' : 'bg-white/10'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: TikTok Username */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="glass-card rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-pink-500" />
                Enter Your TikTok Username
              </h2>
              
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 mb-4">
                <p className="text-amber-400 text-sm flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  Please enter your exact TikTok username (without @) so we can deliver your order to the correct account.
                </p>
              </div>

              <input
                type="text"
                value={tiktokUsername}
                onChange={(e) => setTiktokUsername(e.target.value)}
                placeholder="e.g. charlidamelio"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pink-500/50 focus:ring-2 focus:ring-pink-500/20 transition-all"
              />

              <div className="grid grid-cols-2 gap-3 mt-4">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Name (Optional)"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pink-500/50 transition-all text-sm"
                />
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone (Optional)"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pink-500/50 transition-all text-sm"
                />
              </div>

              <button
                onClick={() => tiktokUsername && setStep(2)}
                disabled={!tiktokUsername}
                className="w-full mt-4 bg-gradient-to-r from-pink-500 to-cyan-500 hover:from-pink-600 hover:to-cyan-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* Step 2: Select Service */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="glass-card rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold mb-4">Select Service</h2>
              <div className="grid grid-cols-2 gap-3">
                {services.map((service) => {
                  const Icon = service.icon;
                  return (
                    <motion.button
                      key={service.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => { setSelectedService(service.id); setStep(3); }}
                      className={`p-4 rounded-xl border transition-all text-left ${
                        selectedService === service.id 
                          ? 'bg-gradient-to-r ' + service.color + ' border-transparent text-white' 
                          : 'bg-white/5 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <Icon className="w-8 h-8 mb-2" />
                      <p className="font-bold">{service.name}</p>
                      <p className="text-xs opacity-80">
                        {pricing ? `PKR ${pricing[service.priceKey]}/unit` : 'Loading...'}
                      </p>
                    </motion.button>
                  );
                })}
              </div>
              <button
                onClick={() => setStep(1)}
                className="w-full mt-4 bg-white/5 hover:bg-white/10 text-gray-400 py-2 rounded-xl text-sm transition-all"
              >
                Back
              </button>
            </motion.div>
          )}

          {/* Step 3: Quantity */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="glass-card rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold mb-4">Enter Quantity</h2>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 1000"
                min="10"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pink-500/50 focus:ring-2 focus:ring-pink-500/20 transition-all text-2xl text-center font-bold"
              />
              
              {quantity && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 rounded-xl bg-gradient-to-r from-pink-500/10 to-cyan-500/10 border border-pink-500/20"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Total Price:</span>
                    <span className="text-2xl font-bold text-gradient">PKR {calculatePrice()}</span>
                  </div>
                </motion.div>
              )}

              <button
                onClick={submitOrder}
                disabled={!quantity || parseInt(quantity) < 10 || loading}
                className="w-full mt-4 bg-gradient-to-r from-pink-500 to-cyan-500 hover:from-pink-600 hover:to-cyan-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Place Order <ArrowRight className="w-4 h-4" /></>}
              </button>
              <button
                onClick={() => setStep(2)}
                className="w-full mt-2 bg-white/5 hover:bg-white/10 text-gray-400 py-2 rounded-xl text-sm transition-all"
              >
                Back
              </button>
            </motion.div>
          )}

          {/* Step 4: Payment */}
          {step === 4 && order && adminPayment && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="glass-card rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-cyan-500" />
                Complete Payment
              </h2>

              <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-xl p-4 mb-4">
                <p className="text-sm text-gray-400 mb-2">Send payment to:</p>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium capitalize">{adminPayment.method}</span>
                  <span className="text-cyan-400 font-mono">{adminPayment.accountNumber}</span>
                </div>
                {adminPayment.accountName && (
                  <p className="text-sm text-gray-400">Account Name: <span className="text-white">{adminPayment.accountName}</span></p>
                )}
              </div>

              <div className="bg-white/5 rounded-xl p-4 mb-4">
                <p className="text-sm text-gray-400 mb-1">Amount to Pay</p>
                <p className="text-2xl font-bold text-gradient">PKR {order.totalPrice}</p>
              </div>

              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Enter Transaction ID"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 transition-all mb-3"
              />

              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-white/20 rounded-xl p-6 text-center cursor-pointer hover:border-cyan-500/50 transition-all mb-4"
              >
                {screenshot ? (
                  <img src={screenshot} alt="Payment screenshot" className="max-h-32 mx-auto rounded-lg" />
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">Click to upload payment screenshot</p>
                  </>
                )}
                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <button
                onClick={submitPayment}
                disabled={!transactionId || loading}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Submit Payment <Send className="w-4 h-4" /></>}
              </button>
            </motion.div>
          )}

          {/* Step 5: Order Status */}
          {step === 5 && order && (
            <motion.div
              key="step5"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="glass-card rounded-2xl p-6"
            >
              <div className="text-center mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-3"
                >
                  <CheckCircle className="w-8 h-8 text-emerald-400" />
                </motion.div>
                <h2 className="text-xl font-bold">Order Placed!</h2>
                <p className="text-gray-400 text-sm">Order #{order.id}</p>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-gray-400">TikTok User</span>
                  <span className="text-white font-medium">@{order.tiktokUsername}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-gray-400">Service</span>
                  <span className="text-white font-medium capitalize">{order.service}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-gray-400">Quantity</span>
                  <span className="text-white font-medium">{order.quantity}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-gray-400">Status</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
                {order.adminMessage && (
                  <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-3">
                    <p className="text-cyan-400 text-sm flex items-start gap-2">
                      <MessageSquare className="w-4 h-4 mt-0.5 shrink-0" />
                      {order.adminMessage}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="flex-1 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/30 text-yellow-400 py-2 rounded-xl text-sm font-medium hover:from-yellow-500/30 hover:to-amber-500/30 transition-all flex items-center justify-center gap-2"
                >
                  <Star className="w-4 h-4" /> Review
                </button>
                <button
                  onClick={() => setShowComplaintForm(!showComplaintForm)}
                  className="flex-1 bg-gradient-to-r from-red-500/20 to-rose-500/20 border border-red-500/30 text-red-400 py-2 rounded-xl text-sm font-medium hover:from-red-500/30 hover:to-rose-500/30 transition-all flex items-center justify-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4" /> Complaint
                </button>
              </div>

              <a
                href={`https://wa.me/${whatsappNumber.replace('+', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-gradient-to-r from-emerald-500/20 to-green-500/20 border border-emerald-500/30 text-emerald-400 py-3 rounded-xl text-sm font-medium hover:from-emerald-500/30 hover:to-green-500/30 transition-all flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4" /> Contact on WhatsApp
              </a>

              {/* Review Form */}
              <AnimatePresence>
                {showReviewForm && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 overflow-hidden"
                  >
                    <div className="bg-white/5 rounded-xl p-4">
                      <p className="text-sm font-medium mb-2">Rate your experience</p>
                      <div className="flex gap-1 mb-3">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setReviewRating(star)}
                            className={`p-1 ${star <= reviewRating ? 'text-yellow-400' : 'text-gray-600'}`}
                          >
                            <Star className="w-6 h-6 fill-current" />
                          </button>
                        ))}
                      </div>
                      <textarea
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Write your review..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/50 transition-all text-sm mb-2"
                        rows={3}
                      />
                      <button
                        onClick={submitReview}
                        disabled={loading}
                        className="w-full bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                      >
                        {loading ? 'Submitting...' : 'Submit Review'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Complaint Form */}
              <AnimatePresence>
                {showComplaintForm && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 overflow-hidden"
                  >
                    <div className="bg-white/5 rounded-xl p-4">
                      <p className="text-sm font-medium mb-2">Describe your issue</p>
                      <textarea
                        value={complaintMessage}
                        onChange={(e) => setComplaintMessage(e.target.value)}
                        placeholder="Explain your complaint..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50 transition-all text-sm mb-2"
                        rows={3}
                      />
                      <button
                        onClick={submitComplaint}
                        disabled={loading}
                        className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                      >
                        {loading ? 'Submitting...' : 'Submit Complaint'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
