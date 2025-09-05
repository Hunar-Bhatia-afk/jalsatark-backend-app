import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertDiseaseReportSchema, insertUserSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and image files are allowed.'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User profile routes
  app.put('/api/users/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userData = insertUserSchema.parse(req.body);
      
      const updatedUser = await storage.updateUser(userId, userData);
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(updatedUser);
    } catch (error: any) {
      console.error("Error updating user profile:", error);
      res.status(400).json({ message: "Invalid user data", error: error.message });
    }
  });

  // File upload route
  app.post('/api/upload/id-proof', isAuthenticated, upload.single('idProof'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const userId = req.user.claims.sub;
      const fileUrl = `/uploads/${req.file.filename}`;
      
      // Update user's government ID proof URL
      await storage.updateUser(userId, { governmentIdProofUrl: fileUrl });
      
      res.json({ url: fileUrl, message: "File uploaded successfully" });
    } catch (error) {
      console.error("Error uploading file:", error);
      res.status(500).json({ message: "File upload failed" });
    }
  });

  // Disease reporting routes
  app.post('/api/disease-reports', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reportData = insertDiseaseReportSchema.parse({
        ...req.body,
        userId,
      });
      
      const diseaseReport = await storage.createDiseaseReport(reportData);
      res.json(diseaseReport);
    } catch (error: any) {
      console.error("Error creating disease report:", error);
      res.status(400).json({ message: "Invalid report data", error: error.message });
    }
  });

  app.get('/api/disease-reports/recent', async (req, res) => {
    try {
      const daysBack = parseInt(req.query.days as string) || 7;
      const recentCases = await storage.getRecentCases(daysBack);
      res.json({ count: recentCases });
    } catch (error) {
      console.error("Error fetching recent cases:", error);
      res.status(500).json({ message: "Failed to fetch recent cases" });
    }
  });

  app.get('/api/disease-reports/weekly-stats', async (req, res) => {
    try {
      const stats = await storage.getRecentCasesByWeek();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching weekly stats:", error);
      res.status(500).json({ message: "Failed to fetch weekly statistics" });
    }
  });

  // Risk assessment and alerts
  app.get('/api/alerts/current', async (req, res) => {
    try {
      const alerts = await storage.getCurrentAlerts();
      
      // Mock ML API integration for risk assessment
      const riskLevel = await getRiskLevel();
      
      res.json({
        alerts,
        riskLevel,
        outbreakProbability: Math.random() * 100, // Mock probability
      });
    } catch (error) {
      console.error("Error fetching alerts:", error);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  // Educational resources
  app.get('/api/educational-resources', async (req, res) => {
    try {
      const language = req.query.lang as string || 'en';
      const resources = await storage.getEducationalResources(language);
      res.json(resources);
    } catch (error) {
      console.error("Error fetching educational resources:", error);
      res.status(500).json({ message: "Failed to fetch educational resources" });
    }
  });

  // Mock geolocation endpoint
  app.post('/api/location/geocode', async (req, res) => {
    try {
      const { lat, lng } = req.body;
      
      // Mock geocoding response
      const locationName = `Location ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      
      res.json({
        locationName,
        lat,
        lng,
      });
    } catch (error) {
      console.error("Error geocoding location:", error);
      res.status(500).json({ message: "Geocoding failed" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', express.static(uploadDir));

  const httpServer = createServer(app);
  return httpServer;
}

// Mock ML API integration
async function getRiskLevel(): Promise<string> {
  try {
    // In a real implementation, this would call an external ML service
    // For now, return a mock risk level based on some logic
    const riskLevels = ['low', 'medium', 'high'];
    const randomIndex = Math.floor(Math.random() * riskLevels.length);
    return riskLevels[randomIndex];
  } catch (error) {
    console.error("Error getting risk level:", error);
    return 'medium'; // Default fallback
  }
}
