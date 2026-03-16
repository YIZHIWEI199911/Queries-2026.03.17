const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true }, 
  price: { type: Number, required: true }, 
  purchaseDate: { type: Date, required: true }, 
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  deliveryCity: { type: String, required: true } 
});

module.exports = mongoose.model('Product', productSchema);