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

export const detailJob: JobDetail | null = null;
