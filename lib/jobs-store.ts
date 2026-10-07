import fs from "fs";
import path from "path";
import { ObjectId } from "mongodb";
import { getMongoClient } from "./mongodb";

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

const INITIAL_JOBS: JobItem[] = [
  {
    id: "1",
    slug: "enterprise-technology-services-associate-program",
    title: "Enterprise Technology Services — Associate Program",
    company: "Northstar Labs",
    category: "Freshers",
    location: "Bengaluru, Gurugram, Chennai",
    type: "Full-time · Hybrid",
    date: "October 7, 2026",
    excerpt: "A structured technology apprenticeship for graduates who want hands-on experience with software, APIs, testing and modern enterprise systems.",
    overview: [
      { label: "Company", value: "Northstar Labs" },
      { label: "Program", value: "Associate — Enterprise Technology Services" },
      { label: "Job category", value: "Technology" },
      { label: "Program duration", value: "12 months" },
      { label: "Employment type", value: "Full-time" },
      { label: "Work model", value: "Hybrid" },
      { label: "Locations", value: "Bengaluru, Gurugram, Chennai" },
      { label: "Eligible candidates", value: "Graduates" },
      { label: "Education", value: "Bachelor’s or Master’s degree" },
      { label: "Preferred background", value: "Computer Science, IT, Engineering or a related discipline" },
      { label: "Programming skills", value: "Java, JavaScript, .NET, Python or similar" },
      { label: "Work environment", value: "Agile teams" }
    ],
    sections: [
      {
        heading: "About the Enterprise Technology Services program",
        paragraphs: [
          "This 12-month paid program is designed to give graduates practical exposure to technology work in a collaborative product environment.",
          "Participants learn through real project work, professional development, networking and regular feedback from experienced teammates. The experience is designed to bridge the gap between academic learning and modern engineering practice."
        ]
      },
      {
        heading: "Customer-facing application development",
        paragraphs: [
          "Depending on the team, associates may work across customer-facing applications and services. This can include web experiences, mobile platforms, integrations, backend services and APIs.",
          "The variety gives early-career engineers a chance to understand how different parts of a digital product work together."
        ],
        bullets: [
          "Web applications and responsive experiences",
          "Mobile and platform integrations",
          "Java services and APIs",
          "Data collection and workflow tools"
        ]
      },
      {
        heading: "Key responsibilities",
        paragraphs: [
          "The role combines hands-on delivery with a strong learning mindset. Associates work alongside Agile teams and contribute to the complete development cycle."
        ],
        bullets: [
          "Write and maintain readable, well-tested code",
          "Participate in code reviews and technical discussions",
          "Support test planning and defect resolution",
          "Learn API design and service integration",
          "Explore proof-of-concepts and automation opportunities",
          "Document solutions and share knowledge with the team"
        ]
      },
      {
        heading: "Eligibility",
        paragraphs: [
          "Candidates should have completed a Bachelor’s or Master’s degree in Computer Science, Information Technology, Engineering or another technical discipline.",
          "Curiosity, problem solving and the ability to work with a team are equally important."
        ]
      },
      {
        heading: "Who can apply?",
        paragraphs: [
          "This opportunity may suit graduates who are excited by software development, enterprise systems and continuous learning."
        ],
        bullets: [
          "Have completed a technical Bachelor’s or Master’s degree",
          "Enjoy building and understanding technology",
          "Like solving problems collaboratively",
          "Are interested in Agile development",
          "Want practical experience with professional engineering teams"
        ]
      },
      {
        heading: "Final words",
        paragraphs: [
          "This associate program offers a focused way to start building professional technology experience. With exposure to software development, testing, APIs, automation and collaboration, it can be a strong first step for a graduate career in engineering.",
          "Review the requirements carefully and use the application link below to check the latest opening details."
        ]
      }
    ],
    applyUrl: "https://example.com/apply/northstar-associate",
    status: "Published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "2",
    slug: "enterprise-technology-services-american-express-apprentice-program",
    title: "Enterprise Technology Services - American Express Apprentice Program",
    company: "American Express",
    category: "Freshers",
    location: "Bengaluru, Gurugram, Chennai",
    type: "Full-time · Hybrid",
    date: "October 6, 2026",
    excerpt: "A 12-month paid apprenticeship for graduates to gain practical experience with enterprise technology teams.",
    overview: [
      { label: "Company", value: "American Express" },
      { label: "Program", value: "Apprentice - Enterprise Technology Services" },
      { label: "Duration", value: "12 Months" },
      { label: "Education", value: "Bachelor's or Master's degree" },
      { label: "Work model", value: "Hybrid" },
      { label: "Locations", value: "Bengaluru, Gurugram, Chennai" }
    ],
    sections: [
      {
        heading: "About the Enterprise Technology Services Apprenticeship",
        paragraphs: [
          "This paid apprenticeship gives graduates practical exposure to technology work at American Express.",
          "Apprentices collaborate with Agile teams on software, data, infrastructure and customer-focused solutions."
        ]
      },
      {
        heading: "Key Responsibilities",
        paragraphs: [
          "The role can include writing and maintaining code, participating in code reviews, testing, APIs and automation."
        ],
        bullets: [
          "Write and maintain code",
          "Participate in code reviews",
          "Support testing and API development",
          "Build proof of concepts and automation"
        ]
      },
      {
        heading: "Eligibility",
        paragraphs: [
          "Candidates should have completed a Bachelor's or Master's degree in Computer Science, IT, Engineering or another technical discipline."
        ]
      }
    ],
    applyUrl: "https://www.americanexpress.com/en-in/careers/",
    status: "Published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "3",
    slug: "frontend-engineer-northstar-labs",
    title: "Frontend Engineer - Build delightful digital products",
    company: "Northstar Labs",
    category: "Experienced",
    location: "Bengaluru · Hybrid",
    type: "Full-time",
    date: "October 7, 2026",
    excerpt: "Join a product team building fast, accessible web experiences using modern TypeScript and UI frameworks.",
    overview: [
      { label: "Company", value: "Northstar Labs" },
      { label: "Experience", value: "2+ Years" },
      { label: "Stack", value: "React, Next.js, TypeScript" },
      { label: "Work model", value: "Hybrid" }
    ],
    sections: [
      {
        heading: "About Northstar Labs",
        paragraphs: [
          "We build design-first tools for product development teams across the globe."
        ]
      },
      {
        heading: "Role Overview",
        paragraphs: [
          "You will architect and implement client-side components with high performance and accessibility."
        ],
        bullets: [
          "Build interactive web interfaces with React and Next.js",
          "Collaborate closely with product designers",
          "Optimize Core Web Vitals and loading performance"
        ]
      }
    ],
    applyUrl: "https://example.com/apply/frontend-engineer",
    status: "Published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "4",
    slug: "data-science-intern-vertex-systems",
    title: "Data Science Intern - Early Careers Program",
    company: "Vertex Systems",
    category: "Internships",
    location: "Remote",
    type: "Internship",
    date: "October 5, 2026",
    excerpt: "Learn from experienced analysts while working with real datasets, predictive modeling and business intelligence.",
    overview: [
      { label: "Company", value: "Vertex Systems" },
      { label: "Role", value: "Data Science Intern" },
      { label: "Duration", value: "6 Months" },
      { label: "Stipend", value: "Competitive" },
      { label: "Work model", value: "100% Remote" }
    ],
    sections: [
      {
        heading: "About the Internship",
        paragraphs: [
          "Vertex Systems helps enterprises make sense of complex operational data through intelligent automation."
        ]
      },
      {
        heading: "What you will learn",
        paragraphs: [
          "You will work directly with our senior data scientists to clean, explore, and model large datasets."
        ],
        bullets: [
          "Data cleaning and exploratory analysis with Python & Pandas",
          "Building dashboards and visualization pipelines",
          "Participating in weekly machine learning reading groups"
        ]
      }
    ],
    applyUrl: "https://example.com/apply/vertex-intern",
    status: "Published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const LOCAL_STORAGE_FILE = path.join(process.cwd(), "app", "data", "jobs-store.json");

function getLocalJobs(): JobItem[] {
  try {
    if (!fs.existsSync(LOCAL_STORAGE_FILE)) {
      const dir = path.dirname(LOCAL_STORAGE_FILE);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(LOCAL_STORAGE_FILE, JSON.stringify(INITIAL_JOBS, null, 2), "utf8");
      return INITIAL_JOBS;
    }
    const raw = fs.readFileSync(LOCAL_STORAGE_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_JOBS;
  } catch {
    return INITIAL_JOBS;
  }
}

function saveLocalJobs(jobs: JobItem[]) {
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

export async function getAllJobs(): Promise<JobItem[]> {
  if (process.env.MONGODB_URI) {
    try {
      const client = await getMongoClient();
      const database = client.db(process.env.MONGODB_DB || "jobcode");
      const records = await database.collection("jobs").find({}).sort({ updatedAt: -1, createdAt: -1 }).toArray();
      if (records && records.length > 0) {
        return records.map((r) => normalizeJob(r as Record<string, unknown>));
      }
    } catch (e) {
      console.warn("MongoDB access failed, falling back to local file store:", (e as Error).message);
    }
  }
  return getLocalJobs();
}

export async function getJobBySlug(slug: string): Promise<JobItem | null> {
  if (process.env.MONGODB_URI) {
    try {
      const client = await getMongoClient();
      const database = client.db(process.env.MONGODB_DB || "jobcode");
      const record = await database.collection("jobs").findOne({ slug });
      if (record) {
        return normalizeJob(record as Record<string, unknown>);
      }
    } catch (e) {
      console.warn("MongoDB access failed, checking local file store:", (e as Error).message);
    }
  }
  const local = getLocalJobs();
  return local.find((j) => j.slug === slug) || null;
}

export async function getJobById(id: string): Promise<JobItem | null> {
  if (process.env.MONGODB_URI && ObjectId.isValid(id)) {
    try {
      const client = await getMongoClient();
      const database = client.db(process.env.MONGODB_DB || "jobcode");
      const record = await database.collection("jobs").findOne({ _id: new ObjectId(id) });
      if (record) {
        return normalizeJob(record as Record<string, unknown>);
      }
    } catch (e) {
      console.warn("MongoDB access failed, checking local store:", (e as Error).message);
    }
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

  if (process.env.MONGODB_URI) {
    try {
      const client = await getMongoClient();
      const database = client.db(process.env.MONGODB_DB || "jobcode");
      const result = await database.collection("jobs").insertOne({ ...newJobData, createdAt: new Date(), updatedAt: new Date() });
      return {
        ...newJobData,
        id: result.insertedId.toString(),
      };
    } catch (e) {
      console.warn("MongoDB insert failed, storing to local file store:", (e as Error).message);
    }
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

  if (process.env.MONGODB_URI && ObjectId.isValid(id)) {
    try {
      const client = await getMongoClient();
      const database = client.db(process.env.MONGODB_DB || "jobcode");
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
    } catch (e) {
      console.warn("MongoDB update failed, checking local file store:", (e as Error).message);
    }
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
  if (process.env.MONGODB_URI && ObjectId.isValid(id)) {
    try {
      const client = await getMongoClient();
      const database = client.db(process.env.MONGODB_DB || "jobcode");
      const result = await database.collection("jobs").deleteOne({ _id: new ObjectId(id) });
      if (result.deletedCount && result.deletedCount > 0) return true;
    } catch (e) {
      console.warn("MongoDB delete failed, checking local file store:", (e as Error).message);
    }
  }

  const local = getLocalJobs();
  const filtered = local.filter((j) => j.id !== id);
  if (filtered.length !== local.length) {
    saveLocalJobs(filtered);
    return true;
  }
  return false;
}
