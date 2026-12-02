import { Link } from "react-router-dom";
import {
  Shield,
  ShoppingCart,
  ArrowRight,
  Sparkles,
  FileCheck2,
  SearchCheck,
  GitBranch,
  ClipboardCheck,
  LockKeyhole,
  BrainCircuit,
  Scale,
  Activity,
} from "lucide-react";

const capabilities = [
  { icon: FileCheck2, label: "Policy Check", position: "capability-1" },
  { icon: SearchCheck, label: "Evidence Analysis", position: "capability-2" },
  { icon: GitBranch, label: "Conflict Detection", position: "capability-3" },
  { icon: ClipboardCheck, label: "Audit Trail", position: "capability-4" },
];

const features = [
  {
    icon: BrainCircuit,
    title: "AI-Powered Evaluation",
    description:
      "Evaluates refund requests against defined policies and available information to generate structured recommendations.",
  },
  {
    icon: Scale,
    title: "Evidence & Conflict Analysis",
    description:
      "Examines available customer and policy evidence, identifies missing information, and flags conflicting records.",
  },
  {
    icon: Activity,
    title: "Transparent Audit Trail",
    description:
      "Records decision steps, supporting references, confidence scores, and explanations for human review.",
  },
];

export default function LandingPage() {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <Link to="/" className="landing-brand">
          <span className="brand-icon">
            <Shield size={27} />
            <ShoppingCart size={13} className="brand-cart" />
          </span>
          <span>
            <strong>TrustChain</strong>
            <small>AI</small>
          </span>
        </Link>

        <nav className="landing-nav">
          <Link to="/">Home</Link>
          <a href="#about">About</a>
          <Link to="/dashboard" className="nav-platform">
            Platform <ArrowRight size={15} />
          </Link>
        </nav>

        <Link to="/dashboard" className="header-cta">
          Open Platform <ArrowRight size={16} />
        </Link>
      </header>

      <main className="landing-main">
        {/* Hero Section */}
        <section className="landing-hero">
          <div className="hero-content">
            <div className="hero-eyebrow">
              <Sparkles size={15} />
              <span>AI-POWERED REFUND INTELLIGENCE</span>
            </div>

            <h1>
              Trust Every
              <span> Decision.</span>
              <br />
              Verify Every
              <span> Evidence.</span>
            </h1>

            <p className="hero-description">
              TrustChain AI makes e-commerce refund decisions more
              transparent and reliable through intelligent policy
              evaluation, evidence analysis, and automated auditing.
            </p>

            <div className="hero-actions">
              <Link to="/dashboard" className="primary-cta">
                Explore Platform <ArrowRight size={18} />
              </Link>

              <a href="#about" className="secondary-cta">
                About TrustChain <ArrowRight size={16} />
              </a>
            </div>

            <div className="hero-trust-note">
              <LockKeyhole size={15} />
              <span>Evidence-driven. Transparent. Accountable.</span>
            </div>
          </div>

          {/* Hero Illustration */}
          <div className="hero-visual">
            <div className="visual-glow" />
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />

            <div className="shield-platform">
              <div className="platform-top" />
              <div className="platform-base" />
            </div>

            <div className="shield-core">
              <Shield className="main-shield" size={205} strokeWidth={1.1} />
              <div className="cart-inside-shield">
                <ShoppingCart size={76} strokeWidth={1.5} />
              </div>
              <span className="shield-caption">TRUSTCHAIN AI</span>
            </div>

            {capabilities.map(({ icon: Icon, label, position }) => (
              <div className={`floating-capability ${position}`} key={label}>
                <span className="capability-icon">
                  <Icon size={21} />
                </span>
                <span>{label}</span>
              </div>
            ))}

            <div className="visual-particle particle-one" />
            <div className="visual-particle particle-two" />
            <div className="visual-particle particle-three" />
          </div>
        </section>

        {/* About Section */}
        <section
          id="about"
          className="scroll-mt-10 pt-8 pb-16 md:pt-10 md:pb-20"
        >
          <div className="mx-auto max-w-4xl text-center">
            <span className="about-label">ABOUT TRUSTCHAIN AI</span>

            <h2 className="mt-4 text-3xl font-bold leading-tight text-white md:text-5xl">
              Making Refund Decisions
              <span className="block bg-gradient-to-r from-purple-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                Intelligent & Trustworthy.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-3xl text-sm leading-8 text-slate-400 md:text-base">
              TrustChain AI is an AI-powered refund decision engine
              designed to improve transparency and accountability in
              e-commerce refund processing. It evaluates refund requests
              using defined policies, analyzes available evidence,
              identifies conflicts, and generates explainable decision
              recommendations with an auditable record.
            </p>
          </div>

          {/* Feature Cards */}
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }, index) => (
              <article
                key={title}
                className="group rounded-2xl border border-slate-800 bg-gradient-to-br from-[#151d33] to-[#0d1324] p-7 transition duration-300 hover:-translate-y-2 hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-950/20"
              >
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-500/10 text-purple-300 transition group-hover:bg-purple-500/20">
                  <Icon size={25} />
                </div>

                <span className="text-xs font-bold tracking-widest text-cyan-400">
                  0{index + 1}
                </span>

                <h3 className="mt-3 text-lg font-semibold text-white">
                  {title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {description}
                </p>
              </article>
            ))}
          </div>

          {/* Platform Section */}
          <div className="mt-16 rounded-2xl border border-slate-800 bg-[#111a2b] p-7 md:p-10">
            <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
              <div>
                <span className="about-label">THE PLATFORM</span>

                <h3 className="mt-3 text-2xl font-bold text-white md:text-3xl">
                  From refund request to explainable decision.
                </h3>

                <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400">
                  Submit a refund request, provide supporting evidence,
                  and let the workflow evaluate applicable policies.
                  Review the recommendation, confidence score, evidence
                  references, and audit history in one workspace.
                </p>
              </div>

              <Link to="/dashboard" className="primary-cta whitespace-nowrap">
                Explore Workspace <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="landing-footer">
        <Link to="/" className="footer-brand">
          <Shield size={19} />
          TrustChain AI
        </Link>

        <span>Intelligent Refund Decision Platform</span>

        <span>© {new Date().getFullYear()} TrustChain AI</span>
      </footer>
    </div>
  );
}