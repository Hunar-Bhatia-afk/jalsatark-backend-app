import {
  users,
  diseaseReports,
  alerts,
  educationalResources,
  type User,
  type UpsertUser,
  type InsertUser,
  type DiseaseReport,
  type InsertDiseaseReport,
  type Alert,
  type InsertAlert,
  type EducationalResource,
  type InsertEducationalResource,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, and, gte, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, userData: Partial<InsertUser>): Promise<User | undefined>;
  
  // Disease report operations
  createDiseaseReport(report: InsertDiseaseReport): Promise<DiseaseReport>;
  getRecentCases(daysBack?: number): Promise<number>;
  getRecentCasesByWeek(): Promise<{ thisWeek: number; lastWeek: number }>;
  
  // Alert operations
  getCurrentAlerts(): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  
  // Educational resources
  getEducationalResources(language?: string): Promise<EducationalResource[]>;
  createEducationalResource(resource: InsertEducationalResource): Promise<EducationalResource>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, userData: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...userData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Disease report operations
  async createDiseaseReport(report: InsertDiseaseReport): Promise<DiseaseReport> {
    const [diseaseReport] = await db
      .insert(diseaseReports)
      .values({
        ...report,
        symptoms: report.symptoms as string[]
      })
      .returning();
    return diseaseReport;
  }

  async getRecentCases(daysBack: number = 7): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysBack);
    
    const [result] = await db
      .select({ count: count() })
      .from(diseaseReports)
      .where(gte(diseaseReports.dateReported, cutoffDate));
    
    return result.count;
  }

  async getRecentCasesByWeek(): Promise<{ thisWeek: number; lastWeek: number }> {
    const now = new Date();
    const oneWeekAgo = new Date(now);
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const twoWeeksAgo = new Date(now);
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const [thisWeekResult] = await db
      .select({ count: count() })
      .from(diseaseReports)
      .where(gte(diseaseReports.dateReported, oneWeekAgo));

    const [lastWeekResult] = await db
      .select({ count: count() })
      .from(diseaseReports)
      .where(
        and(
          gte(diseaseReports.dateReported, twoWeeksAgo),
          sql`${diseaseReports.dateReported} < ${oneWeekAgo}`
        )
      );

    return {
      thisWeek: thisWeekResult.count,
      lastWeek: lastWeekResult.count,
    };
  }

  // Alert operations
  async getCurrentAlerts(): Promise<Alert[]> {
    return await db
      .select()
      .from(alerts)
      .where(eq(alerts.isActive, true))
      .orderBy(desc(alerts.createdAt))
      .limit(10);
  }

  async createAlert(alert: InsertAlert): Promise<Alert> {
    const [newAlert] = await db
      .insert(alerts)
      .values(alert)
      .returning();
    return newAlert;
  }

  // Educational resources
  async getEducationalResources(language: string = "en"): Promise<EducationalResource[]> {
    return await db
      .select()
      .from(educationalResources)
      .where(eq(educationalResources.language, language))
      .orderBy(desc(educationalResources.createdAt));
  }

  async createEducationalResource(resource: InsertEducationalResource): Promise<EducationalResource> {
    const [newResource] = await db
      .insert(educationalResources)
      .values(resource)
      .returning();
    return newResource;
  }
}

export const storage = new DatabaseStorage();
