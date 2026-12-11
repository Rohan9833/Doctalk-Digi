import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Users,
  MailCheck,
  CheckCircle2,
  Clock3,
  MapPin,
  Download,
  BarChart3,
  PieChart,
  Building2,
  Loader2,
  TrendingUp,
} from "lucide-react";

const statusMeta = {
  accepted: { label: "Accepted", bar: "from-emerald-400 to-emerald-600", dot: "bg-emerald-500", text: "text-emerald-600" },
  sent: { label: "Consent sent", bar: "from-amber-400 to-orange-500", dot: "bg-amber-500", text: "text-amber-600" },
  not_sent: { label: "Not sent", bar: "from-slate-300 to-slate-400", dot: "bg-slate-400", text: "text-slate-500" },
  expired: { label: "Expired", bar: "from-rose-400 to-rose-600", dot: "bg-rose-500", text: "text-rose-600" },
};

export default function MRReports() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    axios
      .get("/api/mr/doctors", {
        params: { limit: 100 },
        headers: { Authorization: `Bearer ${localStorage.getItem("mrToken")}` },
      })
      .then((r) => setDoctors(r.data.data || []))
      .catch((e) => setError(e.response?.data?.error || "Could not load report data"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!loading) {
      const t = setTimeout(() => setAnimate(true), 80);
      return () => clearTimeout(t);
    }
  }, [loading]);

  const stats = useMemo(
    () => ({
      total: doctors.length,
      accepted: doctors.filter((d) => d.consentStatus === "accepted").length,
      sent: doctors.filter((d) => d.consentStatus === "sent").length,
      pending: doctors.filter((d) => ["not_sent", "expired"].includes(d.consentStatus)).length,
    }),
    [doctors]
  );

  const percent = stats.total ? Math.round((stats.accepted / stats.total) * 100) : 0;
  const share = (n) => (stats.total ? Math.round((n / stats.total) * 100) : 0);

  const rows = Object.entries(statusMeta).map(([key, meta]) => ({
    key,
    ...meta,
    count: doctors.filter((d) => d.consentStatus === key).length,
  }));

  const cities = Object.entries(
    doctors.reduce((acc, d) => {
      const city = d.city || "Not specified";
      acc[city] = (acc[city] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const exportCsv = () => {
    const cells = [
      ["Doctor", "Email", "Specialty", "City", "Consent status", "Consent sent", "Consent accepted"],
      ...doctors.map((d) => [d.name, d.email, d.specialty, d.city, d.consentStatus, d.consentSentAt, d.consentAcceptedAt]),
    ];
    const csv = cells
      .map((row) => row.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "mr-consent-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const cards = [
    {
      Icon: Users,
      label: "Total doctors",
      value: stats.total,
      sub: "Assigned to you",
      chip: "from-blue-500 to-blue-700 shadow-blue-500/30",
      strip: "from-blue-500 to-blue-700",
      width: 100,
    },
    {
      Icon: MailCheck,
      label: "Consent sent",
      value: stats.sent,
      sub: "Awaiting reply",
      chip: "from-amber-400 to-orange-500 shadow-orange-500/30",
      strip: "from-amber-400 to-orange-500",
      width: share(stats.sent),
    },
    {
      Icon: CheckCircle2,
      label: "Accepted",
      value: stats.accepted,
      sub: `${percent}% of your doctors`,
      chip: "from-emerald-400 to-emerald-600 shadow-emerald-500/30",
      strip: "from-emerald-400 to-emerald-600",
      width: percent,
    },
    {
      Icon: Clock3,
      label: "Needs follow-up",
      value: stats.pending,
      sub: "Not sent or expired",
      chip: "from-violet-500 to-purple-700 shadow-violet-500/30",
      strip: "from-violet-500 to-purple-700",
      width: share(stats.pending),
    },
  ];

  // Donut geometry
  const R = 52;
  const CIRC = 2 * Math.PI * R;
  const donutOffset = CIRC - (CIRC * (animate ? percent : 0)) / 100;

  return (
    <div className="space-y-4">
      <style>{`
        @keyframes mr-fade-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        .mr-fade-up { animation: mr-fade-up .55s ease both; }
      `}</style>

      {/* Header */}
      <div className="mr-fade-up relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0b1e4b] via-blue-800 to-blue-600 px-5 py-4 sm:px-6 shadow-lg shadow-blue-900/20">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute right-40 -bottom-24 h-48 w-48 rounded-full bg-cyan-400/20 blur-2xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-cyan-300">
              <BarChart3 size={15} /> PERFORMANCE OVERVIEW
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold text-white">Reports</h1>
            <p className="mt-0.5 text-[13px] text-blue-100">
              A summary of your doctor coverage and consent activity.
            </p>
            {!loading && stats.total > 0 && (
              <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur">
                <TrendingUp size={13} /> {percent}% consent acceptance
              </span>
            )}
          </div>
          <button
            onClick={exportCsv}
            disabled={!doctors.length}
            className="inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-sm font-bold text-blue-700 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex flex-col items-center gap-3 py-12 text-slate-500">
          <Loader2 size={34} className="animate-spin text-blue-600" />
          <p className="text-sm font-medium">Loading report…</p>
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ Icon, label, value, sub, chip, strip, width }, i) => (
              <div
                key={label}
                className="mr-fade-up group relative overflow-hidden rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-200"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{label}</p>
                    <p className="mt-1.5 text-[28px] font-extrabold leading-none tracking-tight text-slate-900">{value}</p>
                    <p className="mt-1 text-xs font-medium text-slate-400">{sub}</p>
                  </div>
                  <span
                    className={`rounded-lg bg-gradient-to-br p-2.5 text-white shadow-lg transition duration-300 group-hover:scale-110 ${chip}`}
                  >
                    <Icon size={19} />
                  </span>
                </div>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r transition-all duration-1000 ease-out ${strip}`}
                    style={{ width: animate ? `${width}%` : "0%" }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Acceptance donut */}
            <section
              className="mr-fade-up rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
              style={{ animationDelay: "280ms" }}
            >
              <h2 className="flex items-center gap-2 font-bold text-slate-900">
                <span className="rounded-lg bg-blue-50 p-1.5 text-blue-600">
                  <PieChart size={17} />
                </span>
                Consent acceptance
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Share of your assigned doctors who accepted consent
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-5">
                <div className="relative h-28 w-28 shrink-0">
                  <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
                    <defs>
                      <linearGradient id="mrDonut" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#38bdf8" />
                        <stop offset="100%" stopColor="#1d4ed8" />
                      </linearGradient>
                    </defs>
                    <circle cx="64" cy="64" r={R} fill="none" stroke="#e2e8f0" strokeWidth="13" />
                    <circle
                      cx="64"
                      cy="64"
                      r={R}
                      fill="none"
                      stroke="url(#mrDonut)"
                      strokeWidth="13"
                      strokeLinecap="round"
                      strokeDasharray={CIRC}
                      strokeDashoffset={donutOffset}
                      style={{ transition: "stroke-dashoffset 1.1s ease-out" }}
                    />
                  </svg>
                  <div className="absolute inset-0 grid place-items-center text-center">
                    <div>
                      <p className="text-2xl font-extrabold text-slate-900">{percent}%</p>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        accepted
                      </p>
                    </div>
                  </div>
                </div>
                <div className="min-w-[150px] flex-1 space-y-2">
                  <p className="text-2xl font-extrabold text-slate-900">
                    {stats.accepted} <span className="text-lg font-semibold text-slate-400">/ {stats.total}</span>
                  </p>
                  <p className="-mt-2 text-sm text-slate-500">Doctors accepted</p>
                  <div className="space-y-1.5 pt-1 text-sm">
                    <p className="flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      Accepted
                      <strong className="ml-auto text-slate-900">{stats.accepted}</strong>
                    </p>
                    <p className="flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      Awaiting reply
                      <strong className="ml-auto text-slate-900">{stats.sent}</strong>
                    </p>
                    <p className="flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                      Needs follow-up
                      <strong className="ml-auto text-slate-900">{stats.pending}</strong>
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Breakdown bars */}
            <section
              className="mr-fade-up rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
              style={{ animationDelay: "350ms" }}
            >
              <h2 className="flex items-center gap-2 font-bold text-slate-900">
                <span className="rounded-lg bg-violet-50 p-1.5 text-violet-600">
                  <BarChart3 size={17} />
                </span>
                Consent breakdown
              </h2>
              <p className="mt-1 text-sm text-slate-500">Where every doctor stands right now</p>
              <div className="mt-4 space-y-3.5">
                {rows.map((r) => (
                  <div key={r.key}>
                    <div className="mb-1.5 flex items-center gap-2 text-sm">
                      <span className={`h-2.5 w-2.5 rounded-full ${r.dot}`} />
                      <span className="font-medium text-slate-600">{r.label}</span>
                      <span className="ml-auto font-bold text-slate-900">{r.count}</span>
                      <span className={`w-11 text-right text-xs font-semibold ${r.text}`}>
                        {share(r.count)}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r transition-all duration-1000 ease-out ${r.bar}`}
                        style={{ width: animate ? `${share(r.count)}%` : "0%" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* City coverage */}
          <section
            className="mr-fade-up rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
            style={{ animationDelay: "420ms" }}
          >
            <h2 className="flex items-center gap-2 font-bold text-slate-900">
              <span className="rounded-lg bg-cyan-50 p-1.5 text-cyan-600">
                <Building2 size={17} />
              </span>
              Doctor coverage by city
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {cities.length} {cities.length === 1 ? "city" : "cities"} covered
            </p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {cities.map(([city, count]) => (
                <div
                  key={city}
                  className="group flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 transition duration-300 hover:border-blue-200 hover:bg-blue-50/60 hover:shadow-md hover:shadow-blue-100"
                >
                  <span className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-slate-700">
                    <span className="shrink-0 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 p-1.5 text-white shadow-md shadow-blue-500/25 transition group-hover:scale-110">
                      <MapPin size={14} />
                    </span>
                    <span className="truncate capitalize">{city}</span>
                  </span>
                  <span className="ml-3 shrink-0 rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-bold text-white">
                    {count}
                  </span>
                </div>
              ))}
              {!doctors.length && <p className="text-sm text-slate-500">No doctor records yet.</p>}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
