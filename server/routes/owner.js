import { readJson, writeJson } from '../utils.js';

// Owner routes
export default function ownerRoutes(app) {
  // Login
  app.post('/api/owner/login', (req, res) => {
    const { username, password } = req.body;
    const config = readJson('config.json');
    if (username === config.ownerCredentials.username && password === config.ownerCredentials.password) {
      res.json({ success: true, message: 'Login successful' });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  });

  // Get all admins
  app.get('/api/owner/admins', (req, res) => {
    const admins = readJson('admins.json');
    const safeAdmins = admins.admins.map(a => ({
      id: a.id,
      username: a.username,
      paymentMethod: a.paymentMethod,
      accountNumber: a.accountNumber,
      accountName: a.accountName,
      uniqueLink: a.uniqueLink,
      createdAt: a.createdAt
    }));
    res.json({ success: true, admins: safeAdmins });
  });

  // Add admin
  app.post('/api/owner/admins', (req, res) => {
    const { username, password, paymentMethod, accountNumber, accountName } = req.body;
    const admins = readJson('admins.json');
    
    if (admins.admins.find(a => a.username === username)) {
      return res.status(400).json({ success: false, message: 'Username already exists' });
    }

    const admin = {
      id: admins.nextId++,
      username,
      password,
      paymentMethod: paymentMethod || 'jazzcash',
      accountNumber: accountNumber || '',
      accountName: accountName || '',
      uniqueLink: `/admin/${username}`,
      createdAt: new Date().toISOString()
    };

    admins.admins.push(admin);
    writeJson('admins.json', admins);

    res.json({ 
      success: true, 
      admin: {
        id: admin.id,
        username: admin.username,
        uniqueLink: admin.uniqueLink,
        paymentMethod: admin.paymentMethod,
        accountNumber: admin.accountNumber,
        accountName: admin.accountName
      },
      message: 'Admin added successfully'
    });
  });

  // Remove admin
  app.delete('/api/owner/admins/:id', (req, res) => {
    const { id } = req.params;
    const admins = readJson('admins.json');
    const idx = admins.admins.findIndex(a => a.id === parseInt(id));
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    admins.admins.splice(idx, 1);
    writeJson('admins.json', admins);
    res.json({ success: true, message: 'Admin removed successfully' });
  });

  // Get all orders with admin info
  app.get('/api/owner/orders', (req, res) => {
    const orders = readJson('orders.json');
    const admins = readJson('admins.json');
    const enrichedOrders = orders.orders.map(o => {
      const admin = admins.admins.find(a => a.id === o.adminId);
      return {
        ...o,
        adminUsername: admin ? admin.username : 'Unknown'
      };
    });
    res.json({ success: true, orders: enrichedOrders });
  });

  // Get live monitoring stats
  app.get('/api/owner/stats', (req, res) => {
    const orders = readJson('orders.json');
    const admins = readJson('admins.json');
    
    const stats = admins.admins.map(admin => {
      const adminOrders = orders.orders.filter(o => o.adminId === admin.id);
      return {
        adminId: admin.id,
        username: admin.username,
        pending: adminOrders.filter(o => o.status === 'pending').length,
        completed: adminOrders.filter(o => o.status === 'completed').length,
        total: adminOrders.length
      };
    });

    res.json({ success: true, stats });
  });

  // Get all reviews
  app.get('/api/owner/reviews', (req, res) => {
    const reviews = readJson('reviews.json');
    const admins = readJson('admins.json');
    const enriched = reviews.reviews.map(r => {
      const admin = admins.admins.find(a => a.id === r.adminId);
      return {
        ...r,
        adminUsername: admin ? admin.username : 'Unknown'
      };
    });
    res.json({ success: true, reviews: enriched });
  });

  // Get all complaints
  app.get('/api/owner/complaints', (req, res) => {
    const complaints = readJson('complaints.json');
    const admins = readJson('admins.json');
    const enriched = complaints.complaints.map(c => {
      const admin = admins.admins.find(a => a.id === c.adminId);
      return {
        ...c,
        adminUsername: admin ? admin.username : 'Unknown'
      };
    });
    res.json({ success: true, complaints: enriched });
  });

  // Update pricing
  app.post('/api/owner/pricing', (req, res) => {
    const { followers, likes, comments, shares } = req.body;
    const config = readJson('config.json');
    config.pricing = {
      followers: parseFloat(followers) || config.pricing.followers,
      likes: parseFloat(likes) || config.pricing.likes,
      comments: parseFloat(comments) || config.pricing.comments,
      shares: parseFloat(shares) || config.pricing.shares
    };
    writeJson('config.json', config);
    res.json({ success: true, pricing: config.pricing });
  });

  // Get pricing
  app.get('/api/owner/pricing', (req, res) => {
    const config = readJson('config.json');
    res.json({ success: true, pricing: config.pricing });
  });

  // Update owner credentials
  app.post('/api/owner/credentials', (req, res) => {
    const { username, password } = req.body;
    const config = readJson('config.json');
    config.ownerCredentials = { username, password };
    writeJson('config.json', config);
    res.json({ success: true, message: 'Credentials updated' });
  });

  // Update WhatsApp
  app.post('/api/owner/whatsapp', (req, res) => {
    const { number } = req.body;
    const config = readJson('config.json');
    config.whatsappNumber = number;
    writeJson('config.json', config);
    res.json({ success: true, message: 'WhatsApp number updated' });
  });

  // Get WhatsApp
  app.get('/api/owner/whatsapp', (req, res) => {
    const config = readJson('config.json');
    res.json({ success: true, number: config.whatsappNumber });
  });

  // Get config
  app.get('/api/owner/config', (req, res) => {
    const config = readJson('config.json');
    res.json({ 
      success: true, 
      config: {
        pricing: config.pricing,
        whatsappNumber: config.whatsappNumber,
        siteTitle: config.siteTitle
      }
    });
  });
}
