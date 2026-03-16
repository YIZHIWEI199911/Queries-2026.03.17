// Import required modules
const mongoose = require('mongoose');
const connectDB = require('./db');
const Product = require('./models/Product');
const Vendor = require('./models/Vendor');
const Order = require('./models/Order');

// Execute all queries after connecting to the database
connectDB().then(() => {
  runAllQueries();
}).catch(err => {
  console.error('Database connection failed:', err);
  process.exit(1);
});

async function runAllQueries() {
  try {
    // 1. Get the list of products purchased in January 2021
    console.log('\n=== 1. List of products purchased in January 2021 ===');
    const jan2021Products = await Product.find({
      purchaseDate: {
        $gte: new Date('2021-01-01'),
        $lte: new Date('2021-01-31 23:59:59')
      }
    });
    console.log(jan2021Products);

    // 2. Get the names of printer or computer vendors in 2021
    console.log('\n=== 2. Names of printer/computer vendors in 2021 ===');
    const targetVendorIds = await Product.find({
      type: { $in: ['printer', 'computer'] },
      purchaseDate: {
        $gte: new Date('2021-01-01'),
        $lte: new Date('2021-12-31 23:59:59')
      }
    }).distinct('vendorId');

    const targetVendors = await Vendor.find({ _id: { $in: targetVendorIds } }, 'name');
    console.log(targetVendors.map(v => v.name));

    // 3. Get the list of cities where goods are shipped
    console.log('\n=== 3. List of cities where goods are shipped ===');
    const deliveryCities = await Product.distinct('deliveryCity');
    console.log(deliveryCities);

    // 4. Get supplier information for goods with total supply value exceeding 70,000 rubles
    console.log('\n=== 4. Supplier information for total supply value > 70,000 rubles ===');
    const highValueVendors = await Vendor.find({
      totalSupplyAmount: { $gt: 70000 }
    });
    console.log(highValueVendors);

    // 5. For each product type, find the supplier with the highest price
    console.log('\n=== 5. Supplier with the highest price for each product type ===');
    const maxPriceByType = await Product.aggregate([
      {
        $group: {
          _id: '$type',
          maxPrice: { $max: '$price' }
        }
      }
    ]);

    for (const item of maxPriceByType) {
      const product = await Product.findOne({
        type: item._id,
        price: item.maxPrice
      }).populate('vendorId', 'name');

      const vendorName = product?.vendorId?.name || 'Unknown supplier';
      console.log(`Product type: ${item._id}, highest price: ${item.maxPrice} rubles, supplier: ${vendorName}`);
    }

    // 6. Get 2021 order statistics
    console.log('\n=== 6. 2021 order statistics ===');
    const orderStats = await Order.aggregate([
      {
        $match: {
          orderDate: {
            $gte: new Date('2021-01-01'),
            $lte: new Date('2021-12-31 23:59:59')
          }
        }
      },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' }
        }
      }
    ]);

    console.log({
      'Total number of orders in 2021': orderStats[0]?.totalOrders || 0,
      'Total amount of orders in 2021': `${orderStats[0]?.totalAmount || 0} rubles`
    });

  } catch (error) {
    console.error('Query execution failed:', error);
  } finally {
    // Close the database connection safely
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log('\nDatabase connection closed');
    }
  }
}