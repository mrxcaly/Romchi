import { prisma } from "@/lib/prisma";

const actionLabel: Record<string, string> = {
  APPROVE: "Tasdiqlandi",
  TOGGLE_ACTIVE: "Holat o'zgartirildi",
  DELETE: "O'chirildi",
  CREATE: "Yaratildi",
  UPDATE: "Yangilandi",
};

export default async function DirectorAuditPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { actor: { select: { name: true } } },
  });

  return (
    <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
      <table className="w-full min-w-max text-left text-sm">
        <thead className="bg-neutral-100 text-neutral-600">
          <tr>
            <th className="px-4 py-3">Sana</th>
            <th className="px-4 py-3">Kim</th>
            <th className="px-4 py-3">Amal</th>
            <th className="px-4 py-3">Obyekt</th>
            <th className="px-4 py-3">Maydon</th>
            <th className="px-4 py-3">Eski qiymat</th>
            <th className="px-4 py-3">Yangi qiymat</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id} className="border-t border-neutral-100">
              <td className="px-4 py-3 whitespace-nowrap text-neutral-500">
                {log.createdAt.toLocaleString("uz-UZ")}
              </td>
              <td className="px-4 py-3 text-neutral-700">{log.actor.name}</td>
              <td className="px-4 py-3 text-neutral-700">{actionLabel[log.action] ?? log.action}</td>
              <td className="px-4 py-3 text-neutral-700">{log.entity}</td>
              <td className="px-4 py-3 text-neutral-500">{log.field ?? "—"}</td>
              <td className="px-4 py-3 max-w-xs truncate text-neutral-500">{log.oldValue ?? "—"}</td>
              <td className="px-4 py-3 max-w-xs truncate text-neutral-500">{log.newValue ?? "—"}</td>
            </tr>
          ))}
          {logs.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-6 text-center text-neutral-500">
                Hozircha loglar yo&apos;q
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
