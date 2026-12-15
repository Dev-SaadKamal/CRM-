const mongoose = require('mongoose');
const uri = 'mongodb+srv://noreplydatacrumbs_db_user:qfknv840Hbnwcaot@cluster0.r3okj5d.mongodb.net/sales_outreach?retryWrites=true&w=majority';

async function fix() {
  await mongoose.connect(uri);
  const now = new Date();
  await mongoose.connection.db.collection('users').updateMany(
    { createdAt: { $exists: false } },
    { $set: { createdAt: now, updatedAt: now } }
  );
  console.log('Fixed users createdAt timestamps.');
  process.exit(0);
}

fix();

