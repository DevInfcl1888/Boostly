import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectToDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.DATABASE_URL as string;

    if (!mongoURI) {
      throw new Error('MONGODB_URL is not defined in environment variables.');
    }

    await mongoose.connect(mongoURI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
};

export default connectToDB;
