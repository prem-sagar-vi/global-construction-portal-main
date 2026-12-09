import {
  ArrowDownRight,
  ArrowRight,
  BadgeCheck,
  Building2,
  HardHat,
  Layers3,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { Link } from "react-router-dom";

const services = [
  {
    icon: Layers3,
    title: "Structural fabrication",
    description:
      "Fabrication and erection support for industrial structures and plant requirements.",
  },
  {
    icon: Wrench,
    title: "Pipelines and mechanical works",
    description:
      "Pipeline laying, equipment installation, fittings, and ongoing mechanical work.",
  },
  {
    icon: Building2,
    title: "Civil and infrastructure",
    description:
      "Civil foundations, site works, and construction support for complex projects.",
  },
  {
    icon: HardHat,
    title: "Workforce solutions",
    description:
      "Experienced teams and skilled manpower to support projects from planning to delivery.",
  },
];

const projectHighlights = [
  {
    number: "01",
    title: "Water pipeline works",
    description:
      "Long-distance pipeline installation and associated civil and structural work.",
  },
  {
    number: "02",
    title: "Industrial structures",
    description:
      "Fabrication, erection, and maintenance support across industrial sites.",
  },
  {
    number: "03",
    title: "Civil foundations",
    description:
      "Foundation and infrastructure work supporting plant and pipeline projects.",
  },
];

const clients = [
  "UltraTech Cement",
  "Hindalco Industries",
  "Adani Group",
  "Larsen & Toubro",
  "MACMET",
];

export function HomePage() {
  return (
    <div className="-m-4 overflow-hidden bg-white sm:-m-5 md:-m-6">
      <section className="relative isolate overflow-hidden bg-[#102D3B] px-5 py-16 text-white sm:px-8 sm:py-20 lg:px-14 lg:py-24">
        <div className="absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full bg-[#3E8828]/30 blur-3xl" />
        <div className="absolute -bottom-48 left-1/3 -z-10 h-96 w-96 rounded-full bg-cyan-700/20 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-lime-300">
              Engineering · Fabrication · Contracting
            </p>
            <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Building strong foundations.
              <span className="mt-2 block text-lime-300">
                Delivering lasting results.
              </span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg">
              Your engineering partner for structural fabrication, pipeline
              installation, mechanical and civil works.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#services"
                className="inline-flex items-center gap-2 rounded-lg bg-lime-400 px-5 py-3 text-sm font-semibold text-[#163524] transition hover:bg-lime-300"
              >
                Explore our services
                <ArrowRight size={17} />
              </a>
              <Link
                to="/app/employees"
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Workforce portal
                <ArrowDownRight size={17} />
              </Link>
            </div>

            <div className="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-white/15 pt-6">
              <div>
                <p className="text-2xl font-bold text-white sm:text-3xl">25+</p>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Years of experience
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white sm:text-3xl">100+</p>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Workforce capacity
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white sm:text-3xl">1994</p>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Since our first project
                </p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto flex min-h-72 w-full max-w-lg items-center justify-center sm:min-h-96">
            <div className="absolute inset-5 rounded-[2rem] border border-white/15 bg-gradient-to-br from-white/10 to-white/[0.02] shadow-2xl backdrop-blur-sm" />
            <div className="absolute inset-12 rounded-[1.5rem] border border-lime-300/20" />
            <img
              src="/gc_logo.png"
              alt="Global Construction globe logo"
              className="relative z-10 w-44 drop-shadow-[0_20px_40px_rgba(0,0,0,0.3)] sm:w-56"
            />
            <div className="absolute bottom-4 right-0 z-20 max-w-56 rounded-xl border border-white/15 bg-[#173C46]/90 p-4 shadow-xl backdrop-blur">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck size={18} className="text-lime-300" />
                Safety &amp; quality
              </div>
              <p className="mt-1 text-xs leading-5 text-slate-300">
                At the heart of every project.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 lg:px-14 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3E8828]">
              About Global Construction
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#18302B] sm:text-4xl">
              Your trusted engineering partner
            </h2>
          </div>
          <div>
            <p className="text-base leading-7 text-slate-600">
              With decades of experience across industrial and infrastructure
              work, Global Construction brings together engineering expertise,
              skilled teams, and a commitment to safe, dependable delivery.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#347321]">
              <BadgeCheck size={18} />
              Built on experience. Driven by quality.
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="bg-[#F5F8F5] px-5 py-16 sm:px-8 lg:px-14 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3E8828]">
              What we do
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#18302B] sm:text-4xl">
              Comprehensive services for demanding projects
            </h2>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {services.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="inline-flex rounded-xl bg-[#EAF3E7] p-3 text-[#347321]">
                  <Icon size={22} />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-[#18302B]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="projects" className="px-5 py-16 sm:px-8 lg:px-14 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3E8828]">
                Experience that delivers
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#18302B] sm:text-4xl">
                Project experience and expertise
              </h2>
            </div>
            <Link
              to="/app/sites"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#347321] hover:underline"
            >
              Explore sites
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {projectHighlights.map((project) => (
              <article
                key={project.number}
                className="rounded-2xl border border-slate-200 p-6"
              >
                <span className="text-sm font-bold tracking-widest text-[#3E8828]">
                  {project.number}
                </span>
                <h3 className="mt-5 text-xl font-semibold text-[#18302B]">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {project.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white px-5 py-12 sm:px-8 lg:px-14">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3E8828]">
              Trusted partnerships
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#18302B]">
              Proud to work with leading organizations
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {clients.map((client) => (
              <span
                key={client}
                className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700"
              >
                {client}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#EAF3E7] px-5 py-12 sm:px-8 lg:px-14">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#18302B]">
              Delivering better projects together
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Access your workforce and operations tools from the portal.
            </p>
          </div>
          <Link
            to="/app/dashboard"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#3E8828] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#347321]"
          >
            Open dashboard
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
}
