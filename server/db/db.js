import mongoose from "mongoose";

const connectToDatabase = async () => {
    try {
      
        await mongoose.connect(process.env.MONGODB_URL);
        console.log("Database connected successfully!"); // Success message
    } catch (error) {
        console.error("Error connecting to the database:", error); // Error message
    }
}

export default connectToDatabase;

