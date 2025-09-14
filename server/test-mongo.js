const mongoose = require('mongoose');

async function testConnection() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/eventpro', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connection test: SUCCESS');
    
    // Test if we can create a document
    const TestModel = mongoose.model('Test', new mongoose.Schema({ name: String }));
    const testDoc = await TestModel.create({ name: 'Test Document' });
    console.log('Document created:', testDoc);
    
    // Clean up
    await TestModel.deleteOne({ _id: testDoc._id });
    console.log('Test document deleted');
    
    await mongoose.connection.close();
  } catch (error) {
    console.error('MongoDB connection test: FAILED', error);
  }
}

testConnection();