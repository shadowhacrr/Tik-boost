import { readJson, writeJson } from '../utils.js';

// User routes
export default function userRoutes(app) {
  // Get pricing
  app.get('/api/pricing', (req, res) => {
    const config = readJson('config.json');
    res.json({ success: true, pricing: config.pricing });
  });

  // Get admin payment details by username
  app.get('/api/admin-payment/:username', (req, res) => {
    const { username } = req.params;
    const admins = readJson('admins.json');
    const admin = admins.admins.find(a => a.username === username);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    res.json({
      success: true,
      payment: {
        method: admin.paymentMethod,
        accountNumber: admin.accountNumber,
        accountName: admin.accountName
      }
    });
  });

  // Submit order
  app.post('/api/orders', (req, res) => {
    const { tiktokUsername, service, quantity, totalPrice, adminUsername, customerName, customerPhone } = req.body;
    const orders = readJson('orders.json');
    const admins = readJson('admins.json');
    
    const admin = admins.admins.find(a => a.username === adminUsername);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }

    const order = {
      id: orders.nextId++,
      tiktokUsername,
      service,
      quantity: parseInt(quantity),
      totalPrice: parseFloat(totalPrice),
      adminId: admin.id,
      adminUsername,
      customerName: customerName || '',
      customerPhone: customerPhone || '',
      status: 'pending',
      transactionId: '',
      paymentScreenshot: '',
      adminMessage: '',
      createdAt: new Date().toISOString(),
      completedAt: null
    };

    orders.orders.push(order);
    writeJson('orders.json', orders);

    res.json({ success: true, order, message: 'Order submitted successfully' });
  });

  // Submit payment proof
  app.post('/api/orders/:orderId/payment', (req, res) => {
    const { orderId } = req.params;
    const { transactionId, paymentScreenshot } = req.body;
    const orders = readJson('orders.json');
    const order = orders.orders.find(o => o.id === parseInt(orderId));
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    order.transactionId = transactionId;
    order.paymentScreenshot = paymentScreenshot;
    order.status = 'paid';
    writeJson('orders.json', orders);
    res.json({ success: true, message: 'Payment proof submitted' });
  });

  // Get order by ID
  app.get('/api/orders/:orderId', (req, res) => {
    const { orderId } = req.params;
    const orders = readJson('orders.json');
    const order = orders.orders.find(o => o.id === parseInt(orderId));
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.json({ success: true, order });
  });

  // Submit review
  app.post('/api/reviews', (req, res) => {
    const { orderId, rating, comment, userName } = req.body;
    const reviews = readJson('reviews.json');
    const orders = readJson('orders.json');
    const order = orders.orders.find(o => o.id === parseInt(orderId));
    
    const review = {
      id: reviews.nextId++,
      orderId: parseInt(orderId),
      adminId: order ? order.adminId : null,
      adminUsername: order ? order.adminUsername : '',
      rating: parseInt(rating),
      comment,
      userName: userName || 'Anonymous',
      createdAt: new Date().toISOString()
    };

    reviews.reviews.push(review);
    writeJson('reviews.json', reviews);
    res.json({ success: true, message: 'Review submitted' });
  });

  // Submit complaint
  app.post('/api/complaints', (req, res) => {
    const { orderId, message, userName, userPhone } = req.body;
    const complaints = readJson('complaints.json');
    const orders = readJson('orders.json');
    const order = orders.orders.find(o => o.id === parseInt(orderId));
    
    const complaint = {
      id: complaints.nextId++,
      orderId: parseInt(orderId),
      adminId: order ? order.adminId : null,
      adminUsername: order ? order.adminUsername : '',
      message,
      userName: userName || 'Anonymous',
      userPhone: userPhone || '',
      status: 'open',
      createdAt: new Date().toISOString()
    };

    complaints.complaints.push(complaint);
    writeJson('complaints.json', complaints);
    res.json({ success: true, message: 'Complaint submitted' });
  });

  // Get WhatsApp number
  app.get('/api/whatsapp', (req, res) => {
    const config = readJson('config.json');
    res.json({ success: true, number: config.whatsappNumber });
  });
}
