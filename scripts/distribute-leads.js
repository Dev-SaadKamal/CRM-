const mongoose = require('mongoose');
const uri = 'mongodb+srv://noreplydatacrumbs_db_user:qfknv840Hbnwcaot@cluster0.r3okj5d.mongodb.net/sales_outreach?retryWrites=true&w=majority';

async function updateLeads() {
  await mongoose.connect(uri);
  const leads = await mongoose.connection.db.collection('clientleads').find({}).toArray();
  console.log('Total leads found in DB:', leads.length);
  const interns = ['ahmerkhan', 'shaharyar', 'abis', 'preety'];
  let idx = 0;
  for (const lead of leads) {
    if (!lead.assignedIntern || lead.assignedIntern === 'intern.sales' || lead.assignedIntern === 'Sales Intern') {
      const assigned = interns[idx % interns.length];
      await mongoose.connection.db.collection('clientleads').updateOne(
        { _id: lead._id },
        { $set: { assignedIntern: assigned, updatedAt: new Date() } }
      );
      console.log('Assigned lead:', lead.companyName, '->', assigned);
      idx++;
    } else {
      console.log('Lead:', lead.companyName, 'remains with:', lead.assignedIntern);
    }
  }
  process.exit(0);
}

updateLeads().catch(err => {
  console.error(err);
  process.exit(1);
});
