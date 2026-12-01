export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <strong className="text-xl text-cyan-300">RouteSphere</strong>
          <nav aria-label="Primary" className="flex gap-5 text-sm text-slate-300">
            <a href="#dispatch">Dispatch</a>
            <a href="#shipments">Shipments</a>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            ["Active shipments", "128", "12 in transit"],
            ["Fleet online", "42", "87% utilization"],
            ["Delayed", "6", "Needs attention"],
          ].map(([label, value, detail]) => (
            <article key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">{label}</p>
              <p className="mt-2 text-3xl font-bold">{value}</p>
              <p className="mt-1 text-xs text-cyan-300">{detail}</p>
            </article>
          ))}
        </section>
        <section id="dispatch" className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h1 className="text-lg font-semibold">Live dispatch map</h1>
            <div className="mt-4 flex h-72 items-center justify-center rounded-lg bg-[radial-gradient(circle_at_30%_40%,#164e63_0,transparent_18%),radial-gradient(circle_at_70%_55%,#0e7490_0,transparent_14%),linear-gradient(135deg,#111827,#1e293b)]">
              <div className="text-center text-slate-300">
                <p className="text-4xl">◆</p>
                <p className="mt-2 text-sm">Simulated GPS fleet view</p>
              </div>
            </div>
          </article>
          <article id="shipments" className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-lg font-semibold">Shipment queue</h2>
            <ul className="mt-4 space-y-3">
              {[
                ["RS-2048", "In transit", "Austin"],
                ["RS-2051", "Delayed", "Dallas"],
                ["RS-2056", "Loading", "Houston"],
              ].map(([id, status, city]) => (
                <li key={id} className="flex items-center justify-between rounded-lg bg-slate-950 px-4 py-3">
                  <div><p className="font-medium">{id}</p><p className="text-xs text-slate-400">{city}</p></div>
                  <span className="text-xs text-cyan-300">{status}</span>
                </li>
              ))}
            </ul>
          </article>
        </section>
      </main>
    </div>
  );
}
