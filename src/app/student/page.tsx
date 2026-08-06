import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { VisitRequestForm } from "@/components/student/VisitRequestForm";

const statusLabel: Record<string, string> = {
  PENDING: "Kutilmoqda",
  ARRIVED: "Keldi",
  CANCELLED: "Bekor qilindi",
};

const statusStyle: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  ARRIVED: "bg-green-100 text-green-800",
  CANCELLED: "bg-neutral-200 text-neutral-700",
};

export default async function StudentPage() {
  const session = await auth();
  const studentId = session!.user.id;

  const [teachers, directions, myRequests] = await Promise.all([
    prisma.user.findMany({
      where: { role: "TEACHER", isApproved: true, isActive: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.direction.findMany({
      orderBy: { name: "asc" },
      include: { levels: { orderBy: { name: "asc" } } },
    }),
    prisma.visitRequest.findMany({
      where: { studentId },
      orderBy: { createdAt: "desc" },
      include: { teacher: { select: { name: true } }, level: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-700">
          Support teacherga kelish uchun so&apos;rov yuborish
        </h2>
        <VisitRequestForm teachers={teachers} directions={directions} />
      </div>

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="bg-neutral-100 text-neutral-600">
            <tr>
              <th className="px-4 py-3">Support teacher</th>
              <th className="px-4 py-3">Daraja</th>
              <th className="px-4 py-3">Sana</th>
              <th className="px-4 py-3">Holat</th>
            </tr>
          </thead>
          <tbody>
            {myRequests.map((r) => (
              <tr key={r.id} className="border-t border-neutral-100">
                <td className="px-4 py-3 font-medium text-neutral-900">{r.teacher.name}</td>
                <td className="px-4 py-3 text-neutral-600">{r.level.name}</td>
                <td className="px-4 py-3 text-neutral-500">{r.createdAt.toLocaleString("uz-UZ")}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${statusStyle[r.status]}`}>
                    {statusLabel[r.status]}
                  </span>
                </td>
              </tr>
            ))}
            {myRequests.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-neutral-500">
                  Hozircha so&apos;rovlaringiz yo&apos;q
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
