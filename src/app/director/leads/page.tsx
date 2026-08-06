import { prisma } from "@/lib/prisma";
import { updateLeadStatusAction } from "@/lib/actions/director";

const statusLabel: Record<string, string> = {
  NEW: "Yangi",
  CONTACTED: "Bog'lanildi",
  CLOSED: "Yopilgan",
};

const statusStyle: Record<string, string> = {
  NEW: "bg-yellow-100 text-yellow-800",
  CONTACTED: "bg-blue-100 text-blue-800",
  CLOSED: "bg-neutral-200 text-neutral-700",
};

export default async function DirectorLeadsPage() {
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
      <table className="w-full min-w-max text-left text-sm">
        <thead className="bg-neutral-100 text-neutral-600">
          <tr>
            <th className="px-4 py-3">Ism</th>
            <th className="px-4 py-3">Telefon</th>
            <th className="px-4 py-3">Xabar</th>
            <th className="px-4 py-3">Sana</th>
            <th className="px-4 py-3">Holat</th>
            <th className="px-4 py-3">Amallar</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id} className="border-t border-neutral-100 align-top">
              <td className="px-4 py-3 font-medium text-neutral-900">{lead.name}</td>
              <td className="px-4 py-3 text-neutral-600">{lead.phone}</td>
              <td className="px-4 py-3 max-w-xs text-neutral-600">{lead.message || "—"}</td>
              <td className="px-4 py-3 text-neutral-500">
                {lead.createdAt.toLocaleString("uz-UZ")}
              </td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-0.5 text-xs ${statusStyle[lead.status]}`}>
                  {statusLabel[lead.status]}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  {lead.status !== "CONTACTED" && (
                    <form action={updateLeadStatusAction.bind(null, lead.id, "CONTACTED")}>
                      <button
                        type="submit"
                        className="rounded-md border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100"
                      >
                        Bog&apos;lanildi
                      </button>
                    </form>
                  )}
                  {lead.status !== "CLOSED" && (
                    <form action={updateLeadStatusAction.bind(null, lead.id, "CLOSED")}>
                      <button
                        type="submit"
                        className="rounded-md border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100"
                      >
                        Yopish
                      </button>
                    </form>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {leads.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-6 text-center text-neutral-500">
                Hozircha arizalar yo&apos;q
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
