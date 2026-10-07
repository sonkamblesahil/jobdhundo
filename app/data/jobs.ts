export type JobDetail = {
  id: string;
  slug: string;
  title: string;
  company: string;
  category: string;
  location: string;
  type: string;
  date: string;
  excerpt: string;
  overview: { label: string; value: string }[];
  sections: { heading: string; paragraphs: string[]; bullets?: string[] }[];
  applyUrl: string;
};

export const detailJob: JobDetail = {
  id: "1",
  slug: "enterprise-technology-services-associate-program",
  title: "Enterprise Technology Services — Associate Program",
  company: "Northstar Labs",
  category: "Freshers",
  location: "Bengaluru, Gurugram, Chennai",
  type: "Full-time",
  date: "October 7, 2026",
  excerpt: "A structured technology apprenticeship for graduates who want hands-on experience with software, APIs, testing and modern enterprise systems.",
  overview: [
    { label: "Company", value: "Northstar Labs" }, { label: "Program", value: "Associate — Enterprise Technology Services" },
    { label: "Job category", value: "Technology" }, { label: "Program duration", value: "12 months" },
    { label: "Employment type", value: "Full-time" }, { label: "Work model", value: "Hybrid" },
    { label: "Locations", value: "Bengaluru, Gurugram, Chennai" }, { label: "Eligible candidates", value: "Graduates" },
    { label: "Education", value: "Bachelor’s or Master’s degree" }, { label: "Preferred background", value: "Computer Science, IT, Engineering or a related discipline" },
    { label: "Programming skills", value: "Java, JavaScript, .NET, Python or similar" }, { label: "Work environment", value: "Agile teams" }
  ],
  sections: [
    { heading: "About the Enterprise Technology Services program", paragraphs: ["This 12-month paid program is designed to give graduates practical exposure to technology work in a collaborative product environment.", "Participants learn through real project work, professional development, networking and regular feedback from experienced teammates. The experience is designed to bridge the gap between academic learning and modern engineering practice."] },
    { heading: "Customer-facing application development", paragraphs: ["Depending on the team, associates may work across customer-facing applications and services. This can include web experiences, mobile platforms, integrations, backend services and APIs.", "The variety gives early-career engineers a chance to understand how different parts of a digital product work together."] , bullets: ["Web applications and responsive experiences", "Mobile and platform integrations", "Java services and APIs", "Data collection and workflow tools"] },
    { heading: "Key responsibilities", paragraphs: ["The role combines hands-on delivery with a strong learning mindset. Associates work alongside Agile teams and contribute to the complete development cycle."], bullets: ["Write and maintain readable, well-tested code", "Participate in code reviews and technical discussions", "Support test planning and defect resolution", "Learn API design and service integration", "Explore proof-of-concepts and automation opportunities", "Document solutions and share knowledge with the team"] },
    { heading: "Eligibility", paragraphs: ["Candidates should have completed a Bachelor’s or Master’s degree in Computer Science, Information Technology, Engineering or another technical discipline.", "A particular percentage or single programming language is not required for this overview. Curiosity, problem solving and the ability to work with a team are equally important."] },
    { heading: "Who can apply?", paragraphs: ["This opportunity may suit graduates who are excited by software development, enterprise systems and continuous learning."], bullets: ["Have completed a technical Bachelor’s or Master’s degree", "Enjoy building and understanding technology", "Like solving problems collaboratively", "Are interested in Agile development", "Want practical experience with professional engineering teams"] },
    { heading: "Final words", paragraphs: ["This associate program offers a focused way to start building professional technology experience. With exposure to software development, testing, APIs, automation and collaboration, it can be a strong first step for a graduate career in engineering.", "Review the requirements carefully and use the application link below to check the latest opening details."] }
  ],
  applyUrl: "#apply"
};
