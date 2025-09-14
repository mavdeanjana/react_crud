import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const verifyUser = async (req, res, next) => {
    try {
        // 1. Check for Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                success: false, 
                error: "Authentication token required" 
            });
        }

        // 2. Extract token
        const token = authHeader.split(' ')[1];

        // 3. Verify token
        const decoded = jwt.verify(token, process.env.JWT_KEY);
        
        // 4. Find user (excluding password)
        const user = await User.findById(decoded._id).select('-password');
        if (!user) {
            return res.status(401).json({ 
                success: false, 
                error: "User not found - token invalid" 
            });
        }
        
        // 5. Attach user to request
        req.user = user;
        next();
    } catch (error) {
        // Handle specific JWT errors
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                success: false, 
                error: "Invalid authentication token" 
            });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                success: false, 
                error: "Token expired, please login again" 
            });
        }
        
        console.error("Authentication error:", error);
        return res.status(500).json({ 
            success: false, 
            error: "Authentication failed" 
        });
    }
}

export default verifyUser;