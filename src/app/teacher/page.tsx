import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { markArrivedAction, cancelVisitRequestAction } from "@/lib/actions/teacher";

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export default async function TeacherPage() {
  const session = await auth();
  const teacherId = session!.user.id;

  const [pending, todayCount, monthCount, totalCount] = await Promise.all([
    prisma.visitRequest.findMany({
      where: { teacherId, status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: { student: { select: { name: true } }, level: { select: { name: true } } },
    }),
    prisma.visitRequest.count({
      where: { teacherId, status: "ARRIVED", arrivedAt: { gte: startOfToday() } },
    }),
    prisma.visitRequest.count({
      where: { teacherId, status: "ARRIVED", arrivedAt: { gte: startOfMonth() } },
    }),
    prisma.visitRequest.count({ where: { teacherId, status: "ARRIVED" } }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-4">
        <div className="rounded-lg border border-registon-orange bg-white px-4 py-3 shadow-sm">
          <p className="text-2xl font-semibold text-registon-orange-dark">{todayCount}</p>
          <p className="text-sm text-neutral-600">Bugun qabul qilingan</p>
        </div>
        <div className="rounded-lg border border-registon-orange bg-white px-4 py-3 shadow-sm">
          <p className="text-2xl font-semibold text-registon-orange-dark">{monthCount}</p>
          <p className="text-sm text-neutral-600">Shu oy qabul qilingan</p>
        </div>
        <div className="rounded-lg border border-registon-orange bg-white px-4 py-3 shadow-sm">
          <p className="text-2xl font-semibold text-registon-orange-dark">{totalCount}</p>
          <p className="text-sm text-neutral-600">Jami qabul qilingan</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="bg-neutral-100 text-neutral-600">
            <tr>
              <th className="px-4 py-3">O&apos;quvchi</th>
              <th className="px-4 py-3">Daraja</th>
              <th className="px-4 py-3">So&apos;rov vaqti</th>
              <th className="px-4 py-3">Amallar</th>
            </tr>
          </thead>
          <tbody>
            {pending.map((r) => (
              <tr key={r.id} className="border-t border-neutral-100">
                <td className="px-4 py-3 font-medium text-neutral-900">{r.student.name}</td>
                <td className="px-4 py-3 text-neutral-600">{r.level.name}</td>
                <td className="px-4 py-3 text-neutral-500">{r.createdAt.toLocaleString("uz-UZ")}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <form action={markArrivedAction.bind(null, r.id)}>
                      <button
                        type="submit"
                        className="rounded-md bg-registon-orange px-3 py-1 text-xs font-medium text-white hover:bg-registon-orange-dark"
                      >
                        Keldi
                      </button>
                    </form>
                    <form action={cancelVisitRequestAction.bind(null, r.id)}>
                      <button
                        type="submit"
                        className="rounded-md border border-neutral-300 px-3 py-1 text-xs text-neutral-700 hover:bg-neutral-100"
                      >
                        Bekor qilish
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {pending.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-neutral-500">
                  Hozircha kutilayotgan so&apos;rovlar yo&apos;q
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
