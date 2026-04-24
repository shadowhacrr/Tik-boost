import { readJson, writeJson } from '../utils.js';

// Admin routes
export default function adminRoutes(app) {
  // Login
  app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    const admins = readJson('admins.json');
    const admin = admins.admins.find(a => a.username === username && a.password === password);
    if (admin) {
      res.json({ 
        success: true, 
        admin: {
          id: admin.id,
          username: admin.username,
          uniqueLink: admin.uniqueLink,
          paymentMethod: admin.paymentMethod,
          accountNumber: admin.accountNumber,
          accountName: admin.accountName
        }
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  });

  // Update payment details
  app.post('/api/admin/payment', (req, res) => {
    const { adminId, paymentMethod, accountNumber, accountName } = req.body;
    const admins = readJson('admins.json');
    const admin = admins.admins.find(a => a.id === adminId);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    admin.paymentMethod = paymentMethod;
    admin.accountNumber = accountNumber;
    admin.accountName = accountName;
    writeJson('admins.json', admins);
    res.json({ success: true, message: 'Payment details updated' });
  });

  // Get orders for specific admin
  app.get('/api/admin/orders/:adminId', (req, res) => {
    const { adminId } = req.params;
    const orders = readJson('orders.json');
    const adminOrders = orders.orders.filter(o => o.adminId === parseInt(adminId));
    res.json({ success: true, orders: adminOrders });
  });

  // Update order status
  app.post('/api/admin/orders/:orderId/status', (req, res) => {
    const { orderId } = req.params;
    const { status, message } = req.body;
    const orders = readJson('orders.json');
    const order = orders.orders.find(o => o.id === parseInt(orderId));
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    order.status = status;
    if (message) {
      order.adminMessage = message;
    }
    if (status === 'completed') {
      order.completedAt = new Date().toISOString();
    }
    writeJson('orders.json', orders);
    res.json({ success: true, message: 'Order updated' });
  });

  // Send custom message to user
  app.post('/api/admin/message', (req, res) => {
    const { orderId, message } = req.body;
    const orders = readJson('orders.json');
    const order = orders.orders.find(o => o.id === parseInt(orderId));
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    order.adminMessage = message;
    writeJson('orders.json', orders);
    res.json({ success: true, message: 'Message sent' });
  });

  // Get admin stats
  app.get('/api/admin/stats/:adminId', (req, res) => {
    const { adminId } = req.params;
    const orders = readJson('orders.json');
    const adminOrders = orders.orders.filter(o => o.adminId === parseInt(adminId));
    res.json({
      success: true,
      stats: {
        total: adminOrders.length,
        pending: adminOrders.filter(o => o.status === 'pending').length,
        completed: adminOrders.filter(o => o.status === 'completed').length
      }
    });
  });

  // Get admin by username (for link-based access)
  app.get('/api/admin/by-username/:username', (req, res) => {
    const { username } = req.params;
    const admins = readJson('admins.json');
    const admin = admins.admins.find(a => a.username === username);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    res.json({
      success: true,
      admin: {
        id: admin.id,
        username: admin.username,
        paymentMethod: admin.paymentMethod,
        accountNumber: admin.accountNumber,
        accountName: admin.accountName
      }
    });
  });
}
