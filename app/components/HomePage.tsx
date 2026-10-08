"use client";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Coffee,
  Search,
  Send,
  Instagram,
  Linkedin,
  Menu,
  X,
} from "lucide-react";

type Job = {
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
};
const categories = [
  "All opportunities",
  "Freshers",
  "Internships",
  "Remote",
  "Experienced",
  "Trainee",
];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All opportunities");
  const [menuOpen, setMenuOpen] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [dataError, setDataError] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 4;
  useEffect(() => {
    fetch("/api/jobs").then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load jobs.");
      setJobs(data.jobs);
    }).catch((error: Error) => setDataError(error.message));
  }, []);
  const filtered = useMemo(
    () =>
      jobs.filter(
        (j) =>
          (category === "All opportunities" || j.category === category) &&
          `${j.title} ${j.company} ${j.location}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [jobs, category, query],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleJobs = filtered.slice((page - 1) * pageSize, page * pageSize);
  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };
  const changeCategory = (value: string) => {
    setCategory(value);
    setPage(1);
  };
  const goToPage = (nextPage: number) => {
    const safePage = Math.min(Math.max(nextPage, 1), totalPages);
    setPage(safePage);
    document.getElementById("opportunities")?.scrollIntoView({ behavior: "smooth" });
  };
  const navigateFromNav = (item: string) => {
    setMenuOpen(false);
    if (item === "Home") {
      setQuery("");
      setCategory("All opportunities");
      setPage(1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (categories.includes(item)) {
      changeCategory(item);
      document.getElementById("opportunities")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    document.getElementById("social")?.scrollIntoView({
      behavior: "smooth",
    });
  };
  return (
    <main>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="/">
            <span className="brand-name">{"{ JobDhundo.com }"}</span>
          </a>
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
          <nav className={menuOpen ? "nav-links open" : "nav-links"}>
            {[
              "Home",
              "Freshers",
              "Internships",
              "Remote",
              "Experienced",
              "Hackathons",
              "Trainee",
            ].map((i) => (
              <a
                href={i === "Home" ? "/" : "#opportunities"}
                onClick={(event) => {
                  event.preventDefault();
                  navigateFromNav(i);
                }}
                key={i}
              >
                {i}
              </a>
            ))}
          </nav>
          <div className="nav-search">
            <Search size={20} />
            <input
              value={query}
              onChange={(e) => changeQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter")
                  document
                    .getElementById("opportunities")
                    ?.scrollIntoView({ behavior: "smooth" });
              }}
              placeholder="Search jobs"
            />
          </div>
        </div>
      </header>

      <section className="content-wrap" id="opportunities">
        <div className="listing-column">
          <div className="section-heading">
            <div>
              <p className="eyebrow">LATEST LISTINGS</p>
              <h2>Opportunities for you</h2>
            </div>
            <span className="result-count">{filtered.length} results</span>
          </div>
          <div className="category-tabs">
            {categories.map((i) => (
              <button
                className={category === i ? "active" : ""}
                onClick={() => changeCategory(i)}
                key={i}
              >
                {i}
              </button>
            ))}
          </div>{" "}
          {dataError && <div className="empty-state">{dataError}</div>}
          <div className="job-list">
            {visibleJobs.map((j) => (
              <article className="job-card" key={j.id}>
                <div className="job-logo">
                  {j.logoUrl ? (
                    <img src={j.logoUrl} alt={`${j.company} logo`} />
                  ) : (
                    j.company.slice(0, 1)
                  )}
                </div>
                <div className="job-body">
                  <div className="job-tags">
                    <span>{j.category.toUpperCase()}</span>
                    <span>{j.type.toUpperCase()}</span>
                  </div>
                  <h3>
                    <a href={`/jobs/${j.slug || j.id}`}>
                      {j.title}
                    </a>
                  </h3>
                  <p>{j.excerpt}</p>
                  <div className="job-meta">
                    <b>{j.company}</b>
                    <span>•</span>
                    <span>{j.location}</span>
                    <span>•</span>
                    <span>{j.date}</span>
                  </div>
                </div>
                <a
                  href={`/jobs/${j.slug || j.id}`}
                  className="round-arrow"
                  aria-label={`View ${j.title}`}
                >
                  <ArrowRight size={18} />
                </a>
              </article>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="empty-state">
              {jobs.length === 0
                ? "No opportunities listed yet. Check back soon or sign in to the Admin Workspace to publish new roles!"
                : "No roles match that search yet. Try another keyword or category."}
            </div>
          )}
          {filtered.length > pageSize && (
            <div className="pagination">
              <button
                className="next"
                disabled={page === 1}
                onClick={() => goToPage(page - 1)}
              >
                <ArrowRight className="previous-arrow" size={15} /> Previous
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (pageNumber) => (
                  <button
                    className={page === pageNumber ? "current" : ""}
                    onClick={() => goToPage(pageNumber)}
                    key={pageNumber}
                    aria-label={`Go to page ${pageNumber}`}
                    aria-current={page === pageNumber ? "page" : undefined}
                  >
                    {pageNumber}
                  </button>
                ),
              )}
              <button
                className="next"
                disabled={page === totalPages}
                onClick={() => goToPage(page + 1)}
              >
                Next <ArrowRight size={15} />
              </button>
            </div>
          )}
        </div>
        <aside className="sidebar">
          <div className="side-panel follow-panel">
            <p className="eyebrow">STAY IN THE LOOP</p>
            <h3>Follow the good stuff.</h3>
            <p>New roles and useful career opportunities, without the noise.</p>
          </div>
          <div className="side-panel recent-panel">
            <h3>Recent posts</h3>
            {jobs.length > 0 ? (
              jobs.slice(0, 4).map((j) => (
                <a href={`/jobs/${j.slug || j.id}`} key={j.id}>
                  <span>{j.title}</span>
                  <small>{j.date}</small>
                </a>
              ))
            ) : (
              <p style={{ color: "var(--muted)", fontSize: "14px", marginTop: "12px" }}>
                No recent listings yet.
              </p>
            )}
          </div>
          <div className="side-panel tags-panel">
            <h3>Explore by skill</h3>
            <div>
              {[
                "React",
                "Java",
                "Python",
                "Data",
                "Design",
                "Remote",
                "Testing",
                "Cloud",
              ].map((t) => (
                <button key={t} onClick={() => changeQuery(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </section>
      <section className="social-strip" id="social">
        <div>
          <p className="eyebrow">YOU’RE INVITED</p>
          <h2>Keep your next move close.</h2>
        </div>
       
      </section>
      <footer>
        <div className="footer-main">
          <div>
            <a className="brand footer-brand" href="/">
              <span className="brand-name">{"{ JobDhundo.com }"}</span>
            </a>
            <p>
              Good work is out there. We help you find it, prepare for it and
              grow into it.
            </p>
          </div>
          <div>
            <h4>Explore</h4>
            <a href="#opportunities">Freshers</a>
            <a href="#opportunities">Internships</a>
            <a href="#opportunities">Remote jobs</a>
          </div>
          
          <div>
            <h4>For teams</h4>
            <a href="/admin">Admin dashboard</a>
            <a href="#post">Post a job</a>
          </div>
          <div className="footer-support">
            <h4>Support the developer</h4>
            <p>Buy me a coffee and support the developer.</p>
            <div className="payment-details">
              <img
                src="https://placehold.co/160x160/png?text=QR+Code"
                alt="Temporary QR code placeholder"
              />
              <div>
                <strong>Sahil Sonkamble</strong>
                <span>UPI / Mobile: 9404281358</span>
              </div>
            </div>
            <span className="coffee-label"><Coffee size={15} /> Buy me a coffee</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 JobDhundo.com</span>
          <span>Built for curious careers.</span>
        </div>
      </footer>
    </main>
  );
}
