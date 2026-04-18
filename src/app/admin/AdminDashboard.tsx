import { prisma } from "@/lib/db";
import { Card, CardBody, CardTitle } from "@/components/ui/card";

async function loadData() {
  const [inquiries, configs] = await Promise.all([
    prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.quoteConfig.findMany({ orderBy: { version: "desc" } }),
  ]);
  return { inquiries, configs };
}

export async function AdminDashboard() {
  const { inquiries, configs } = await loadData();
  const active = configs.find((c) => c.active);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Admin dashboard</h1>

      <section className="mb-10">
        <h2 className="mb-3 text-lg font-semibold">Recent inquiries ({inquiries.length})</h2>
        <div className="grid gap-3">
          {inquiries.map((i) => (
            <Card key={i.id}>
              <CardBody>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>
                      {i.customerName || "Anon"} · {i.type}
                    </CardTitle>
                    <div className="text-xs text-slate-500">
                      {i.email || "—"} · {new Date(i.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{i.status}</span>
                </div>
              </CardBody>
            </Card>
          ))}
          {inquiries.length === 0 && (
            <p className="text-sm text-slate-500">No inquiries yet.</p>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Pricing configs</h2>
        {active && (
          <Card>
            <CardBody>
              <CardTitle>Active: v{active.version}</CardTitle>
              <p className="text-xs text-slate-500">{active.notes || "—"}</p>
              <details className="mt-2">
                <summary className="cursor-pointer text-sm">View JSON</summary>
                <pre className="mt-2 max-h-80 overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
                  {JSON.stringify(active.json, null, 2)}
                </pre>
              </details>
            </CardBody>
          </Card>
        )}
        <p className="mt-4 text-xs text-slate-500">
          Editable form + versioning: v2 backlog (see /docs/architecture.md).
        </p>
      </section>
    </div>
  );
}
