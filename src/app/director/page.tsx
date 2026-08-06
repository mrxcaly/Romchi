import Link from "next/link";
import { prisma } from "@/lib/prisma";

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export default async function DirectorOverviewPage() {
  const [teachers, pendingCount, totalGroups, todayGroups, monthGroups, newLeadsCount] =
    await Promise.all([
      prisma.user.findMany({
        where: { role: "TEACHER" },
        select: { id: true, name: true, email: true, isApproved: true, isActive: true },
        orderBy: { name: "asc" },
      }),
      prisma.user.count({ where: { isApproved: false } }),
      prisma.visitRequest.groupBy({
        by: ["teacherId"],
        where: { status: "ARRIVED" },
        _count: { _all: true },
      }),
      prisma.visitRequest.groupBy({
        by: ["teacherId"],
        where: { status: "ARRIVED", arrivedAt: { gte: startOfToday() } },
        _count: { _all: true },
      }),
      prisma.visitRequest.groupBy({
        by: ["teacherId"],
        where: { status: "ARRIVED", arrivedAt: { gte: startOfMonth() } },
        _count: { _all: true },
      }),
      prisma.lead.count({ where: { status: "NEW" } }),
    ]);

  const totalMap = new Map(totalGroups.map((g) => [g.teacherId, g._count._all]));
  const todayMap = new Map(todayGroups.map((g) => [g.teacherId, g._count._all]));
  const monthMap = new Map(monthGroups.map((g) => [g.teacherId, g._count._all]));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-4">
        <Link
          href="/director/users"
          className="rounded-lg border border-registon-orange bg-white px-4 py-3 shadow-sm"
        >
          <p className="text-2xl font-semibold text-registon-orange-dark">{pendingCount}</p>
          <p className="text-sm text-neutral-600">Tasdiqlash kutayotgan akkountlar</p>
        </Link>
        <Link
          href="/director/leads"
          className="rounded-lg border border-registon-orange bg-white px-4 py-3 shadow-sm"
        >
          <p className="text-2xl font-semibold text-registon-orange-dark">{newLeadsCount}</p>
          <p className="text-sm text-neutral-600">Yangi mijoz arizalari</p>
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="bg-neutral-100 text-neutral-600">
            <tr>
              <th className="px-4 py-3">Support teacher</th>
              <th className="px-4 py-3">Holat</th>
              <th className="px-4 py-3">Bugun qabul qilgan</th>
              <th className="px-4 py-3">Shu oy qabul qilgan</th>
              <th className="px-4 py-3">Jami qabul qilgan</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map((teacher) => (
              <tr key={teacher.id} className="border-t border-neutral-100">
                <td className="px-4 py-3">
                  <p className="font-medium text-neutral-900">{teacher.name}</p>
                  <p className="text-xs text-neutral-500">{teacher.email}</p>
                </td>
                <td className="px-4 py-3">
                  {!teacher.isApproved ? (
                    <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800">
                      Tasdiqlanmagan
                    </span>
                  ) : !teacher.isActive ? (
                    <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-xs text-neutral-700">
                      Nofaol
                    </span>
                  ) : (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">
                      Faol
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">{todayMap.get(teacher.id) ?? 0}</td>
                <td className="px-4 py-3">{monthMap.get(teacher.id) ?? 0}</td>
                <td className="px-4 py-3 font-semibold">{totalMap.get(teacher.id) ?? 0}</td>
              </tr>
            ))}
            {teachers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-neutral-500">
                  Hozircha support teacherlar yo&apos;q
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
