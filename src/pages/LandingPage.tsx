import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronRight,
  Database,
  FileSpreadsheet,
  History,
  Menu,
  Server,
  Terminal,
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BrandMark } from '../components/BrandMark';

const PREVIEW_DEPT_DATA = [
  { dept: 'CS', students: 42 },
  { dept: 'DS', students: 31 },
  { dept: 'IT', students: 28 },
  { dept: 'EE', students: 22 },
  { dept: 'ME', students: 19 },
  { dept: 'CE', students: 14 },
];

const PREVIEW_STUDENTS = [
  { id: '101', name: 'Aarav Mehta', dept: 'Computer Science', year: 'Year 3' },
  { id: '102', name: 'Sophia Chen', dept: 'Data Science', year: 'Year 2' },
  { id: '103', name: 'Liam Patel', dept: 'Electrical Eng.', year: 'Year 4' },
  { id: '104', name: 'Maya Rodriguez', dept: 'Computer Science', year: 'Year 1' },
];

const FEATURES = [
  {
    index: '01',
    icon: Users,
    title: 'Student Management',
    description:
      'Complete create, read, update, and delete workflows with inline validation, duplicate-email protection, sortable directories, and detailed profile views.',
    span: 'lg:col-span-2',
  },
  {
    index: '02',
    icon: Database,
    title: 'Real-Time MySQL Integration',
    description:
      'Direct MySQL 8 connection pooling with parameterized queries, foreign keys, and live health checks.',
    span: 'lg:col-span-1',
  },
  {
    index: '03',
    icon: BarChart3,
    title: 'Advanced Analytics',
    description:
      'Department breakdowns, academic year distributions, and monthly registration curves driven by SQL aggregations.',
    span: 'lg:col-span-1',
  },
  {
    index: '04',
    icon: Server,
    title: 'REST API Architecture',
    description:
      'Modular Express routes, controllers, services, and validation middleware returning predictable JSON envelopes.',
    span: 'lg:col-span-2',
  },
  {
    index: '05',
    icon: FileSpreadsheet,
    title: 'CSV Import & Export',
    description:
      'Bulk upload students with row-level validation and duplicate detection, or export filtered rosters safely to CSV.',
    span: 'lg:col-span-1',
  },
  {
    index: '06',
    icon: History,
    title: 'Activity Tracking',
    description:
      'Every successful registration, edit, deletion, and CSV operation is recorded in MySQL activity_logs.',
    span: 'lg:col-span-1',
  },
  {
    index: '07',
    icon: Bell,
    title: 'Persistent Notifications',
    description:
      'Unread alerts for campus operations with dropdown previews, mark-as-read actions, and full history.',
    span: 'lg:col-span-1',
  },
  {
    index: '08',
    icon: Terminal,
    title: 'Developer API Explorer',
    description:
      'Send live GET, POST, PUT, and DELETE requests against your Express backend and inspect HTTP status codes, response latency, and formatted JSON output in real time.',
    span: 'lg:col-span-3',
  },
];

const API_ENDPOINTS = [
  { method: 'GET', path: '/api/health', desc: 'Verify Express API and live MySQL connectivity' },
  { method: 'POST', path: '/api/students', desc: 'Register a new student record' },
  { method: 'GET', path: '/api/students', desc: 'List students with search, filters, sort, and pagination' },
  { method: 'GET', path: '/api/students/:id', desc: 'Retrieve student profile and activity history' },
  { method: 'PUT', path: '/api/students/:id', desc: 'Update existing student details' },
  { method: 'DELETE', path: '/api/students/:id', desc: 'Delete a student record from MySQL' },
  { method: 'GET', path: '/api/analytics/overview', desc: 'Fetch real-time counts and recent activity' },
  { method: 'POST', path: '/api/students/import', desc: 'Validate and bulk import CSV records' },
  { method: 'GET', path: '/api/students/export', desc: 'Export full or filtered roster as CSV' },
];

const TECH_STACK = [
  { name: 'React', role: 'Component UI & Routing' },
  { name: 'TypeScript', role: 'End-to-End Type Safety' },
  { name: 'Node.js', role: 'Backend Runtime' },
  { name: 'Express.js', role: 'Modular REST API' },
  { name: 'MySQL 8', role: 'Relational Database' },
  { name: 'Postman', role: 'Endpoint Test Suite' },
];

function getMethodColor(method: string) {
  switch (method) {
    case 'GET':
      return '#34D399';
    case 'POST':
      return '#A78BFA';
    case 'PUT':
      return '#FBBF24';
    case 'DELETE':
      return '#FB7185';
    default:
      return '#A8A3B8';
  }
}

export function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    setContactError('');
    if (contactName.trim().length < 2) {
      setContactError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setContactError('Please enter a valid email address.');
      return;
    }
    if (contactMessage.trim().length < 10) {
      setContactError('Please include a message of at least 10 characters.');
      return;
    }
    setContactSubmitted(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      id="home"
      className="relative min-h-screen overflow-x-clip"
      style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
    >
      {/* Top Bar — 3-zone contract */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-lg"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-main) 84%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="cursor-pointer whitespace-nowrap shrink-0"
            aria-label="CampusConnect home"
          >
            <BrandMark />
          </button>

          <nav
            className="hidden items-center gap-7 text-sm font-medium md:flex"
            style={{ color: 'var(--text-muted)' }}
          >
            {[
              { id: 'home', label: 'Home' },
              { id: 'features', label: 'Features' },
              { id: 'about', label: 'About' },
              { id: 'api-overview', label: 'API Overview' },
              { id: 'contact', label: 'Contact' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="relative whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[var(--text-main)]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="hidden items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-150 hover:opacity-90 whitespace-nowrap shrink-0 md:inline-flex"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--button-text)',
              }}
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border md:hidden"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className="border-t px-4 py-4 md:hidden"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex flex-col gap-2 text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              {[
                { label: 'Home', id: 'home' },
                { label: 'Features', id: 'features' },
                { label: 'About', id: 'about' },
                { label: 'API Overview', id: 'api-overview' },
                { label: 'Contact', id: 'contact' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="rounded-lg px-2 py-2 text-left transition-colors hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]"
                >
                  {link.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/dashboard');
                }}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--button-text)',
                }}
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Editorial Hero Section */}
      <section className="cc-hero-glow relative border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="cc-grid-pattern pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black,transparent)]" />
        <div
          className="cc-ambient-orb absolute top-12 left-[14%] h-64 w-64 rounded-full blur-3xl opacity-25"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        />
        <div
          className="cc-ambient-orb absolute top-32 right-[10%] h-56 w-56 rounded-full blur-3xl opacity-15"
          style={{ backgroundColor: 'var(--accent-secondary)', animationDelay: '4s' }}
        />

        <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24 lg:pb-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono-code text-xs font-medium tracking-wide" style={{ color: 'var(--accent-tertiary)' }}>
                Full Stack Student Management Platform · Express &amp; MySQL 8
              </p>
              <h1
                className="font-heading mt-5 font-extrabold"
                style={{
                  fontSize: 'clamp(2.45rem, 4.7vw, 4rem)',
                  lineHeight: 1.04,
                  letterSpacing: '-0.032em',
                  textWrap: 'balance',
                  color: 'var(--text-main)',
                }}
              >
                Manage Students.{' '}
                <span
                  style={{
                    backgroundImage: 'linear-gradient(95deg, var(--accent-primary), var(--accent-secondary))',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }}
                >
                  Simplify Campus Operations.
                </span>
              </h1>
              <p
                className="mt-6 max-w-xl text-base leading-relaxed sm:text-[17px]"
                style={{ color: 'var(--text-muted)' }}
              >
                A modern student management platform designed to organize student information,
                streamline academic records, and simplify campus administration.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold shadow-lg transition-all duration-150 hover:opacity-92 hover:-translate-y-0.5 whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--button-text)',
                  }}
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="inline-flex items-center gap-2 rounded-lg border px-6 py-3 text-sm font-medium transition-all duration-150 hover:bg-[var(--bg-elevated)] whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-main)',
                  }}
                >
                  Explore Features
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <p
                className="font-mono-code mt-8 text-xs"
                style={{ color: 'var(--text-subtle)' }}
              >
                12 dark themes · REST API explorer · CSV import &amp; export · MySQL schema
              </p>
            </div>

            {/* Interactive Dashboard Preview (explicitly labeled preview content) */}
            <div className="lg:col-span-6">
              <div
                className="overflow-hidden rounded-2xl border shadow-2xl"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-strong)',
                  boxShadow: '0 24px 64px -20px var(--glow-soft)',
                }}
              >
                <div
                  className="flex items-center justify-between border-b px-5 py-3.5"
                  style={{
                    backgroundColor: 'var(--bg-sidebar)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <span className="font-heading text-xs font-bold tracking-tight" style={{ color: 'var(--text-main)' }}>
                    CampusConnect Dashboard Preview
                  </span>
                  <span className="font-mono-code text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                    Sample preview data
                  </span>
                </div>

                <div className="p-5">
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Students', value: '156', accent: 'var(--accent-primary)' },
                      { label: 'Departments', value: '6', accent: 'var(--accent-secondary)' },
                      { label: 'Years Tracked', value: '4', accent: 'var(--accent-tertiary)' },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-xl border p-3.5"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <p className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                          {stat.label}
                        </p>
                        <p
                          className="font-heading mt-1 text-2xl font-extrabold tabular-nums"
                          style={{ color: stat.accent }}
                        >
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={PREVIEW_DEPT_DATA} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                        <XAxis
                          dataKey="dept"
                          tick={{ fill: 'var(--text-subtle)', fontSize: 11 }}
                          axisLine={{ stroke: 'var(--border-subtle)' }}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: 'var(--text-subtle)', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: 'var(--accent-muted)' }}
                          contentStyle={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: 'var(--border-strong)',
                            borderRadius: '10px',
                            fontSize: '12px',
                            color: 'var(--text-main)',
                          }}
                        />
                        <Bar dataKey="students" fill="var(--accent-primary)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div
                    className="mt-4 overflow-hidden rounded-xl border"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <table className="w-full text-left text-xs">
                      <thead style={{ backgroundColor: 'var(--bg-input)', color: 'var(--text-subtle)' }}>
                        <tr>
                          <th className="px-3.5 py-2.5 font-medium">ID</th>
                          <th className="px-3.5 py-2.5 font-medium">Student</th>
                          <th className="px-3.5 py-2.5 font-medium">Department</th>
                          <th className="px-3.5 py-2.5 font-medium text-right">Year</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                        {PREVIEW_STUDENTS.map((s) => (
                          <tr key={s.id} style={{ borderColor: 'var(--border-subtle)' }}>
                            <td className="font-mono-code px-3.5 py-2.5 tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                              #{s.id}
                            </td>
                            <td className="px-3.5 py-2.5 font-medium">{s.name}</td>
                            <td className="px-3.5 py-2.5" style={{ color: 'var(--text-muted)' }}>
                              {s.dept}
                            </td>
                            <td className="px-3.5 py-2.5 text-right tabular-nums" style={{ color: 'var(--accent-tertiary)' }}>
                              {s.year}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="border-b py-20 lg:py-24"
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-extrabold sm:text-4xl">
              Engineered for modern campus operations
            </h2>
            <p className="mt-3 text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Every workflow connects a responsive DM Sans interface to structured Express endpoints and MySQL 8 storage.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className={`${feat.span} cc-surface cc-surface-hover flex flex-col rounded-2xl p-6`}
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: 'var(--accent-muted)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono-code text-xs tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                      {feat.index}.
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-bold">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="border-b py-20 lg:py-24" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div
              className="relative h-72 w-full overflow-hidden rounded-2xl border lg:h-full lg:min-h-[400px]"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {!imgFailed ? (
                <img
                  src="/src/assets/images/campus_modern_architecture_1798365185135.jpg"
                  alt="Modern university academic innovation center at twilight"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="flex h-full w-full flex-col items-center justify-center p-8 text-center"
                  style={{ backgroundColor: 'var(--bg-elevated)' }}
                >
                  <Database className="h-10 w-10" style={{ color: 'var(--accent-primary)' }} />
                  <p className="font-heading mt-3 text-lg font-bold">CampusConnect Architecture</p>
                  <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                    Modern full-stack student operations
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-6">
                <p className="text-xs font-medium text-white/90">
                  Built for academic offices, engineering departments, and developer teams.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            <h2 className="font-heading text-3xl font-extrabold sm:text-4xl">
              Centralized student records without spreadsheet sprawl
            </h2>
            <p className="mt-5 text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              CampusConnect replaces fragmented CSV files and manual lookup emails with a single
              relational student database backed by an auditable REST API.
            </p>
            <p className="mt-4 text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Every layer is cleanly separated across React views, Express controllers, SQL service
              modules, validation middleware, and a documented MySQL 8 schema ready for local or cloud deployment.
            </p>
            <div
              className="mt-8 grid grid-cols-3 gap-5 border-t pt-7"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <p className="font-heading text-3xl font-extrabold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                  13+
                </p>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  REST API endpoints
                </p>
              </div>
              <div>
                <p className="font-heading text-3xl font-extrabold tabular-nums" style={{ color: 'var(--accent-secondary)' }}>
                  12
                </p>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Curated dark themes
                </p>
              </div>
              <div>
                <p className="font-heading text-3xl font-extrabold tabular-nums" style={{ color: 'var(--accent-tertiary)' }}>
                  3
                </p>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Normalized SQL tables
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* API Overview Section */}
      <section
        id="api-overview"
        className="border-b py-20 lg:py-24"
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-heading text-3xl font-extrabold sm:text-4xl">
                REST API Overview
              </h2>
              <p className="mt-3 text-base" style={{ color: 'var(--text-muted)' }}>
                Predictable JSON endpoints built for Postman suites, web clients, and campus integrations.
              </p>
            </div>
            <Link
              to="/dashboard/api-explorer"
              className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline whitespace-nowrap shrink-0"
              style={{ color: 'var(--accent-tertiary)' }}
            >
              Open API Explorer
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div
            className="mt-10 overflow-hidden rounded-2xl border"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {API_ENDPOINTS.map((ep) => (
                <div
                  key={`${ep.method}-${ep.path}`}
                  className="grid grid-cols-1 items-center gap-2 px-5 py-4 transition-colors hover:bg-[var(--bg-elevated)] sm:grid-cols-12 sm:gap-4"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="sm:col-span-2">
                    <span
                      className="font-mono-code inline-block w-16 text-xs font-semibold"
                      style={{ color: getMethodColor(ep.method) }}
                    >
                      {ep.method}
                    </span>
                  </div>
                  <div className="sm:col-span-5">
                    <code
                      className="font-mono-code text-sm"
                      style={{ color: 'var(--text-main)' }}
                    >
                      {ep.path}
                    </code>
                  </div>
                  <div className="text-sm sm:col-span-5" style={{ color: 'var(--text-muted)' }}>
                    {ep.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Technology Stack Section */}
      <section className="border-b py-16" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-center text-2xl font-bold">
            Technology Stack
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {TECH_STACK.map((tech) => (
              <div
                key={tech.name}
                className="cc-surface cc-surface-hover rounded-xl p-4 text-center"
              >
                <p className="font-heading text-sm font-bold">{tech.name}</p>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-subtle)' }}>
                  {tech.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        id="contact"
        className="border-b py-20 lg:py-24"
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <h2 className="font-heading text-3xl font-extrabold">
              Get in touch
            </h2>
            <p className="mt-4 text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Questions about connecting CampusConnect to your MySQL 8 database or extending the Express API? Send a message or open the dashboard directly.
            </p>
            <div className="font-mono-code mt-6 space-y-2 text-xs" style={{ color: 'var(--text-subtle)' }}>
              <p>Stack: React · TypeScript · Express · MySQL 8</p>
              <p>Testing: Postman v2.1 collection included</p>
              <p>Deploy: Vercel frontend + Node.js API host</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleContactSubmit}
              className="rounded-2xl border p-6 sm:p-8"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
              }}
              noValidate
            >
              {contactSubmitted ? (
                <div className="py-8 text-center">
                  <CheckCircle2
                    className="mx-auto h-10 w-10"
                    style={{ color: 'var(--status-success)' }}
                  />
                  <h3 className="font-heading mt-4 text-lg font-bold">
                    Message validated
                  </h3>
                  <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
                    Thank you for reaching out. Email delivery is not configured in this build—wire
                    your preferred mail provider when deploying to production.
                  </p>
                  <button
                    type="button"
                    onClick={() => setContactSubmitted(false)}
                    className="mt-5 rounded-lg border px-4 py-2 text-sm font-medium"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-strong)',
                    }}
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Alex Johnson"
                        className="w-full rounded-lg border px-3.5 py-2.5 text-sm transition-all"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-main)',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="alex@university.edu"
                        className="w-full rounded-lg border px-3.5 py-2.5 text-sm transition-all"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-main)',
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Tell us about your campus setup or question..."
                      className="w-full resize-none rounded-lg border px-3.5 py-2.5 text-sm transition-all"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-main)',
                      }}
                    />
                  </div>
                  {contactError && (
                    <p className="text-xs font-medium" style={{ color: 'var(--status-danger)' }}>
                      {contactError}
                    </p>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--button-text)',
                      }}
                    >
                      Send Message
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <BrandMark size="sm" />
            <p className="mt-2 text-xs" style={{ color: 'var(--text-subtle)' }}>
              Built with React, TypeScript, Express.js, and MySQL 8.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs" style={{ color: 'var(--text-muted)' }}>
            <button type="button" onClick={() => scrollToSection('features')} className="hover:text-[var(--text-main)]">
              Features
            </button>
            <button type="button" onClick={() => scrollToSection('about')} className="hover:text-[var(--text-main)]">
              About
            </button>
            <button type="button" onClick={() => scrollToSection('api-overview')} className="hover:text-[var(--text-main)]">
              API Overview
            </button>
            <Link to="/dashboard" className="hover:text-[var(--text-main)]">
              Dashboard
            </Link>
            <span style={{ color: 'var(--text-subtle)' }}>
              &copy; {new Date().getFullYear()} CampusConnect
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
