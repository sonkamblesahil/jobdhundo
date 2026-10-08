import fs from "fs";
import path from "path";
import { ObjectId } from "mongodb";
import { getDatabase } from "./mongodb";

export type OverviewItem = {
  label: string;
  value: string;
};

export type SectionItem = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type JobItem = {
  id: string;
  slug: string;
  title: string;
  company: string;
  logoUrl?: string;
  category: string;
  location: string;
  type: string;
  date: string;
  excerpt: string;
  overview: OverviewItem[];
  sections: SectionItem[];
  applyUrl: string;
  status: "Published" | "Draft";
  createdAt?: string;
  updatedAt?: string;
};

const INITIAL_JOBS: JobItem[] = [];

const LOCAL_STORAGE_FILE = path.join(process.cwd(), "app", "data", "jobs-store.json");
let memoryJobs: JobItem[] = [];

function getLocalJobs(): JobItem[] {
  try {
    if (!fs.existsSync(LOCAL_STORAGE_FILE)) {
      const dir = path.dirname(LOCAL_STORAGE_FILE);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(LOCAL_STORAGE_FILE, JSON.stringify([], null, 2), "utf8");
      return [];
    }
    const raw = fs.readFileSync(LOCAL_STORAGE_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      memoryJobs = parsed;
      return parsed;
    }
    return memoryJobs;
  } catch {
    return memoryJobs;
  }
}

function saveLocalJobs(jobs: JobItem[]) {
  memoryJobs = jobs;
  try {
    const dir = path.dirname(LOCAL_STORAGE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(LOCAL_STORAGE_FILE, JSON.stringify(jobs, null, 2), "utf8");
  } catch (err) {
    console.error("Failed to write local jobs file", err);
  }
}

function normalizeJob(raw: Record<string, unknown>): JobItem {
  const id = raw._id ? raw._id.toString() : String(raw.id || "");
  return {
    id,
    slug: String(raw.slug || ""),
    title: String(raw.title || ""),
    company: String(raw.company || ""),
    logoUrl: String(raw.logoUrl || ""),
    category: String(raw.category || "Freshers"),
    location: String(raw.location || ""),
    type: String(raw.type || "Full-time"),
    date: String(raw.date || ""),
    excerpt: String(raw.excerpt || ""),
    overview: Array.isArray(raw.overview) ? (raw.overview as OverviewItem[]) : [],
    sections: Array.isArray(raw.sections) ? (raw.sections as SectionItem[]) : [],
    applyUrl: String(raw.applyUrl || "#apply"),
    status: (raw.status === "Draft" ? "Draft" : "Published") as "Published" | "Draft",
    createdAt: raw.createdAt ? new Date(raw.createdAt as string).toISOString() : undefined,
    updatedAt: raw.updatedAt ? new Date(raw.updatedAt as string).toISOString() : undefined,
  };
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

let samplePurged = false;

export async function getAllJobs(): Promise<JobItem[]> {
  try {
    const database = await getDatabase();
    if (database) {
      if (!samplePurged) {
        samplePurged = true;
        const sampleSlugs = [
          "enterprise-technology-services-associate-program",
          "enterprise-technology-services-american-express-apprentice-program",
          "frontend-engineer-northstar-labs",
          "data-science-intern-vertex-systems",
        ];
        try {
          await database.collection("jobs").deleteMany({
            slug: { $in: sampleSlugs },
          });
        } catch {
          // ignore error
        }
      }

      const records = await database.collection("jobs").find({}).sort({ updatedAt: -1, createdAt: -1 }).toArray();
      if (records) {
        return records.map((r) => normalizeJob(r as Record<string, unknown>));
      }
    }
  } catch {
    // Graceful fallback to local store
  }
  return getLocalJobs();
}

export async function getJobBySlug(slug: string): Promise<JobItem | null> {
  try {
    const database = await getDatabase();
    if (database) {
      const record = await database.collection("jobs").findOne({ slug });
      if (record) {
        return normalizeJob(record as Record<string, unknown>);
      }
    }
  } catch {
    // Graceful fallback to local store
  }
  const local = getLocalJobs();
  return local.find((j) => j.slug === slug) || null;
}

export async function getJobById(id: string): Promise<JobItem | null> {
  try {
    const database = await getDatabase();
    if (database && ObjectId.isValid(id)) {
      const record = await database.collection("jobs").findOne({ _id: new ObjectId(id) });
      if (record) {
        return normalizeJob(record as Record<string, unknown>);
      }
    }
  } catch {
    // Graceful fallback to local store
  }
  const local = getLocalJobs();
  return local.find((j) => j.id === id) || null;
}

export async function createJob(data: Partial<JobItem>): Promise<JobItem> {
  const now = new Date().toISOString();
  const slug = (data.slug?.trim() || generateSlug(data.title || "new-job")) || `job-${Date.now()}`;
  const dateFormatted = data.date?.trim() || new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date());

  const newJobData: Omit<JobItem, "id"> = {
    title: data.title?.trim() || "Untitled Opportunity",
    company: data.company?.trim() || "Company",
    logoUrl: data.logoUrl?.trim() || "",
    category: data.category?.trim() || "Freshers",
    location: data.location?.trim() || "Remote",
    type: data.type?.trim() || "Full-time",
    date: dateFormatted,
    excerpt: data.excerpt?.trim() || "",
    overview: Array.isArray(data.overview) ? data.overview : [],
    sections: Array.isArray(data.sections) ? data.sections : [],
    applyUrl: data.applyUrl?.trim() || "#apply",
    status: data.status === "Draft" ? "Draft" : "Published",
    slug,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const database = await getDatabase();
    if (database) {
      const result = await database.collection("jobs").insertOne({ ...newJobData, createdAt: new Date(), updatedAt: new Date() });
      return {
        ...newJobData,
        id: result.insertedId.toString(),
      };
    }
  } catch {
    // Fallback to local file store
  }

  const local = getLocalJobs();
  const id = String(Date.now());
  const created: JobItem = { ...newJobData, id };
  local.unshift(created);
  saveLocalJobs(local);
  return created;
}

export async function updateJob(id: string, updates: Partial<JobItem>): Promise<JobItem | null> {
  const now = new Date().toISOString();

  try {
    const database = await getDatabase();
    if (database && ObjectId.isValid(id)) {
      const cleanUpdates = { ...updates };
      delete (cleanUpdates as Record<string, unknown>)._id;
      delete cleanUpdates.id;
      const result = await database.collection("jobs").findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: { ...cleanUpdates, updatedAt: new Date() } },
        { returnDocument: "after" }
      );
      if (result) {
        return normalizeJob(result as Record<string, unknown>);
      }
    }
  } catch {
    // Fallback to local store
  }

  const local = getLocalJobs();
  const index = local.findIndex((j) => j.id === id);
  if (index === -1) return null;

  const current = local[index];
  const updated: JobItem = {
    ...current,
    ...updates,
    id: current.id,
    updatedAt: now,
  };
  local[index] = updated;
  saveLocalJobs(local);
  return updated;
}

export async function deleteJob(id: string): Promise<boolean> {
  try {
    const database = await getDatabase();
    if (database && ObjectId.isValid(id)) {
      const result = await database.collection("jobs").deleteOne({ _id: new ObjectId(id) });
      if (result.deletedCount && result.deletedCount > 0) return true;
    }
  } catch {
    // Fallback to local store
  }

  const local = getLocalJobs();
  const filtered = local.filter((j) => j.id !== id);
  if (filtered.length !== local.length) {
    saveLocalJobs(filtered);
    return true;
  }
  return false;
}
