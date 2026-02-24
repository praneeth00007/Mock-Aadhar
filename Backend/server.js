const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const Aadhaar = require('./models/Aadhaar');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Helper function to generate random date between 1990 and 2012
function getRandomDate(startYear, endYear) {
  const start = new Date(startYear, 0, 1);
  const end = new Date(endYear, 11, 31);
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Helper function to generate random 12-digit Aadhaar number
function generateAadhaarNumber() {
  let number = '';
  for (let i = 0; i < 12; i++) {
    number += Math.floor(Math.random() * 10).toString();
  }
  return number;
}

// Helper function to generate random Indian name
function generateRandomName() {
  const firstNames = ['Aarav', 'Vihaan', 'Aditya', 'Sai', 'Arjun', 'Rohan', 'Krishna', 'Ishaan', 'Shaurya', 'Atharv', 'Diya', 'Ananya', 'Saanvi', 'Aadhya', 'Pari', 'Kavya', 'Neha', 'Riya', 'Sneha', 'Pooja'];
  const lastNames = ['Sharma', 'Verma', 'Gupta', 'Singh', 'Kumar', 'Patel', 'Reddy', 'Rao', 'Das', 'Joshi', 'Nair', 'Menon', 'Iyer', 'Pillai', 'Chauhan'];
  
  const first = firstNames[Math.floor(Math.random() * firstNames.length)];
  const last = lastNames[Math.floor(Math.random() * lastNames.length)];
  return `${first} ${last}`;
}

// Route: Generate random Aadhaar
app.post('/api/generate', async (req, res) => {
  try {
    let isUnique = false;
    let newAadhaarNumber;
    
    // Ensure uniqueness
    while (!isUnique) {
      newAadhaarNumber = generateAadhaarNumber();
      const existing = await Aadhaar.findOne({ aadhaarNumber: newAadhaarNumber });
      if (!existing) {
        isUnique = true;
      }
    }

    const newRecord = new Aadhaar({
      name: generateRandomName(),
      aadhaarNumber: newAadhaarNumber,
      dob: getRandomDate(1990, 2012)
    });

    await newRecord.save();
    res.status(201).json({ message: 'Aadhaar generated successfully', data: newRecord });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Route: Search Aadhaar by number
app.get('/api/aadhaar/:number', async (req, res) => {
  try {
    const { number } = req.params;
    const record = await Aadhaar.findOne({ aadhaarNumber: number });
    
    if (!record) {
      return res.status(404).json({ message: 'Aadhaar not found in database' });
    }
    
    res.status(200).json({ data: record });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Route: Get recent Aadhaars
app.get('/api/recent', async (req, res) => {
  try {
    const recent = await Aadhaar.find().sort({ createdAt: -1 }).limit(5);
    res.status(200).json({ data: recent });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
