const mongoose = require('mongoose');
const connectDB = require('./db');
const Product = require('./models/Product');
const Vendor = require('./models/Vendor');
const Order = require('./models/Order');

// Encapsulate async logic with error handling for better robustness
connectDB().then(async () => {
  try {
    // 1. Clear existing data (avoid duplicate insertion)
    console.log('Clearing existing data...');
    await Product.deleteMany({});
    await Vendor.deleteMany({});
    await Order.deleteMany({});

    // 2. Insert vendor data (define vendor1/vendor2 variables for subsequent association)
    console.log('Inserting vendor data...');
    const [vendor1, vendor2] = await Vendor.create([
      {
        name: 'TechSupply Ltd', // Added first vendor data (missing in original code)
        totalSupplyAmount: 85000 // Exceeds 70,000 rubles for filter testing
      },
      {
        name: 'OfficeGear Inc',
        totalSupplyAmount: 65000 // Under 70,000 rubles
      }
    ]);

    // 3. Insert order data
    console.log('Inserting order data...');
    await Order.create([
      { orderDate: new Date('2021-01-10'), totalAmount: 15000 },
      { orderDate: new Date('2021-06-15'), totalAmount: 50000 },
      { orderDate: new Date('2022-03-20'), totalAmount: 8000 } // Non-2021 order (for year filter testing)
    ]);

    // 4. Insert product data (associate with defined vendor IDs)
    console.log('Inserting product data...');
    await Product.create([
      {
        name: 'Laser Printer Pro',
        type: 'printer',
        price: 15000,
        purchaseDate: new Date('2021-01-20'),
        vendorId: vendor1._id,
        deliveryCity: 'Moscow'
      },
      {
        name: 'Gaming PC',
        type: 'computer',
        price: 50000,
        purchaseDate: new Date('2021-06-10'),
        vendorId: vendor1._id,
        deliveryCity: 'Saint Petersburg'
      },
      {
        name: 'Office Monitor',
        type: 'monitor',
        price: 8000,
        purchaseDate: new Date('2021-02-05'),
        vendorId: vendor2._id,
        deliveryCity: 'Kazan'
      },
      {
        name: 'Budget Printer',
        type: 'printer',
        price: 12000,
        purchaseDate: new Date('2021-11-25'),
        vendorId: vendor2._id,
        deliveryCity: 'Moscow'
      }
    ]);

    console.log('✅ Test data insertion completed!');
  } catch (error) {
    // Catch all exceptions to prevent program crash
    console.error('❌ Data insertion failed:', error.message);
  } finally {
    // Safely close database connection (only execute if connection is valid)
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log('🔌 Database connection closed');
    }
  }
}).catch(error => {
  // Catch database connection failure exceptions
  console.error('❌ Database connection failed:', error.message);
});