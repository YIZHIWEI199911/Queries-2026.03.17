const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  name: { type: String, required: true }, 
  totalSupplyAmount: { type: Number, default: 0 } 
});

module.exports = mongoose.model('Vendor', vendorSchema);