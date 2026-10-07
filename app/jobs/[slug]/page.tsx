import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Clock3, MapPin, Send } from "lucide-react";
import { getJobBySlug, getAllJobs } from "../../../lib/jobs-store";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [job, allJobs] = await Promise.all([
    getJobBySlug(slug),
    getAllJobs(),
  ]);

  if (!job) notFound();

  const recentJobs = allJobs
    .filter((j) => j.slug !== slug && j.status === "Published")
    .slice(0, 3);

  return (
    <main>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="/">
            <span className="brand-name">{"{ JobDhundo.com }"}</span>
          </a>
          <nav className="nav-links">
            {["Home", "Freshers", "Internships", "Remote", "Experienced", "Hackathons", "Trainee"].map((item) => (
              <a href={item === "Home" ? "/" : `/#opportunities`} key={item}>
                {item}
              </a>
            ))}
          </nav>
          <a className="search-icon" href="/#opportunities" aria-label="Search">
            <Send size={19} />
          </a>
        </div>
      </header>

      <div className="detail-layout">
        <article className="detail-article">
          <Link className="back-link" href="/">
            <ArrowLeft size={16} /> Back to opportunities
          </Link>
          <div className="detail-tags">
            <span>{job.category.toUpperCase()}</span>
            <span>{job.type.toUpperCase()}</span>
          </div>
          <h1>{job.title}</h1>
          <div className="detail-byline">
            <span>By <b>Sahil Sonkamble</b></span>
            <span>•</span>
            <span>Published on: {job.date}</span>
          </div>
          <p className="detail-lead">{job.excerpt}</p>
          <p>
            The opportunity combines structured exposure with practical execution, giving candidates the real-world context and mentorship needed to thrive.
          </p>
          <p>
            Teams collaborate across disciplines, share continuous feedback, and deliver solutions that create high impact.
          </p>

          {job.sections && job.sections.length > 0 && (
            <div className="toc">
              <div className="toc-header">
                <b>In this article</b>
                <span>Outline</span>
              </div>
              <ol>
                {job.sections.map((section, index) => (
                  <li key={`${section.heading}-${index}`}>
                    <a href={`#section-${index}`}>
                      {index + 1}. {section.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {job.overview && job.overview.length > 0 && (
            <section id="overview">
              <h2>Job overview</h2>
              <div className="overview-table">
                {job.overview.map((row, idx) => (
                  <div className="overview-row" key={`${row.label}-${idx}`}>
                    <b>{row.label}</b>
                    <span>{row.value}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {job.sections && job.sections.map((section, index) => (
            <section id={`section-${index}`} className="detail-section" key={`${section.heading}-${index}`}>
              <h2>{section.heading}</h2>
              {section.paragraphs?.map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul>
                  {section.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>
                      <Check size={16} />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <div className="apply-box" id="apply">
            <div>
              <p className="eyebrow">READY FOR THE NEXT STEP?</p>
              <h2>Take a closer look at this opportunity.</h2>
              <p>Check the latest opening details and application requirements on the company careers page.</p>
            </div>
            <a href={job.applyUrl} target="_blank" rel="noopener noreferrer">
              Apply now <ArrowRight size={17} />
            </a>
          </div>

          <div className="author-box">
            <div className="author-avatar">SS</div>
            <div>
              <p className="eyebrow">ABOUT THE AUTHOR</p>
              <h3>Sahil Sonkamble</h3>
              <p>We curate verified tech opportunities and career insights so you can take your next career step with confidence.</p>
            </div>
          </div>
        </article>

        <aside className="detail-sidebar">
          <div className="quick-facts">
            <p className="eyebrow">QUICK FACTS</p>
            <div>
              <MapPin size={17} />
              <span>{job.location}</span>
            </div>
            <div>
              <Clock3 size={17} />
              <span>{job.type}</span>
            </div>
            <div>
              <Check size={17} />
              <span>{job.category} opportunity</span>
            </div>
            <a href={job.applyUrl} target="_blank" rel="noopener noreferrer">
              View application <ArrowRight size={15} />
            </a>
          </div>

          {recentJobs.length > 0 && (
            <div className="side-panel recent-panel">
              <h3>Recent posts</h3>
              {recentJobs.map((item) => (
                <Link href={`/jobs/${item.slug}`} key={item.id}>
                  <span>{item.title}</span>
                  <small>{item.date}</small>
                </Link>
              ))}
            </div>
          )}

          <div className="side-panel tags-panel">
            <h3>Explore by skill</h3>
            <div>
              {["React", "Java", "Python", "Data", "Design", "Remote"].map((tag) => (
                <Link key={tag} href={`/?q=${encodeURIComponent(tag)}#opportunities`}>
                  <button type="button">{tag}</button>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <section className="social-strip">
        <div>
          <p className="eyebrow">YOU’RE INVITED</p>
          <h2>Keep your next move close.</h2>
        </div>
        <div className="social-actions">
          <a href="#social"><Send size={18} /> Telegram</a>
          <a href="#social">Instagram</a>
          <a href="#social">LinkedIn</a>
        </div>
      </section>

      <footer>
        <div className="footer-bottom">
          <span>© 2026 JobDhundo.com</span>
          <span>Built for curious careers.</span>
        </div>
      </footer>
    </main>
  );
}
