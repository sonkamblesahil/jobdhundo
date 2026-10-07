import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required. Add it to .env.local before running npm run seed.");

const jobs = [
  {
    slug: "enterprise-technology-services-american-express-apprentice-program",
    title: "Enterprise Technology Services - American Express Apprentice Program",
    company: "American Express",
    category: "Freshers",
    location: "Bengaluru, Gurugram, Chennai",
    type: "Full-time · Hybrid",
    date: "October 6, 2026",
    excerpt: "A 12-month paid apprenticeship for graduates to gain practical experience with enterprise technology teams.",
    overview: [
      { label: "Company", value: "American Express" }, { label: "Program", value: "Apprentice - Enterprise Technology Services" },
      { label: "Duration", value: "12 Months" }, { label: "Education", value: "Bachelor's or Master's degree" },
      { label: "Work model", value: "Hybrid" }, { label: "Locations", value: "Bengaluru, Gurugram, Chennai" },
    ],
    sections: [
      { heading: "About the Enterprise Technology Services Apprenticeship", paragraphs: ["This paid apprenticeship gives graduates practical exposure to technology work at American Express.", "Apprentices collaborate with Agile teams on software, data, infrastructure and customer-focused solutions."] },
      { heading: "Key Responsibilities", paragraphs: ["The role can include writing and maintaining code, participating in code reviews, testing, APIs and automation."], bullets: ["Write and maintain code", "Participate in code reviews", "Support testing and API development", "Build proof of concepts and automation"] },
      { heading: "Eligibility", paragraphs: ["Candidates should have completed a Bachelor's or Master's degree in Computer Science, IT, Engineering or another technical discipline."] },
    ],
    applyUrl: "https://www.americanexpress.com/en-in/careers/",
    status: "Published",
  },
  {
    slug: "frontend-engineer-northstar-labs",
    title: "Frontend Engineer - Build delightful digital products",
    company: "Northstar Labs", category: "Experienced", location: "Bengaluru · Hybrid", type: "Full-time",
    date: "October 7, 2026", excerpt: "Join a product team building fast, accessible web experiences.", overview: [], sections: [],
    applyUrl: "#apply", status: "Published",
  },
  {
    slug: "data-science-intern-vertex-systems",
    title: "Data Science Intern - Early Careers Program", company: "Vertex Systems",
    category: "Internships", location: "Remote", type: "Internship", date: "October 5, 2026",
    excerpt: "Learn from experienced analysts while working with real datasets and business problems.", overview: [], sections: [],
    applyUrl: "#apply", status: "Published",
  },
];

const client = new MongoClient(uri);
await client.connect();
const collection = client.db(process.env.MONGODB_DB || "jobcode").collection("jobs");
for (const job of jobs) {
  await collection.updateOne({ slug: job.slug }, { $set: { ...job, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } }, { upsert: true });
}
await client.close();
console.log(`Seeded ${jobs.length} job listings.`);
