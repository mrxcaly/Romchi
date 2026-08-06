import { prisma } from "@/lib/prisma";
import {
  approveUserAction,
  toggleActiveUserAction,
  deleteUserAction,
} from "@/lib/actions/director";

const roleLabel: Record<string, string> = {
  STUDENT: "O'quvchi",
  TEACHER: "Support teacher",
  DIRECTOR: "Direktor",
};

export default async function DirectorUsersPage() {
  const users = await prisma.user.findMany({
    where: { role: { not: "DIRECTOR" } },
    orderBy: [{ isApproved: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
      <table className="w-full min-w-max text-left text-sm">
        <thead className="bg-neutral-100 text-neutral-600">
          <tr>
            <th className="px-4 py-3">Ism</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Rol</th>
            <th className="px-4 py-3">Holat</th>
            <th className="px-4 py-3">Amallar</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-t border-neutral-100">
              <td className="px-4 py-3 font-medium text-neutral-900">{user.name}</td>
              <td className="px-4 py-3 text-neutral-600">{user.email}</td>
              <td className="px-4 py-3">{roleLabel[user.role]}</td>
              <td className="px-4 py-3">
                {!user.isApproved ? (
                  <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800">
                    Tasdiqlanmagan
                  </span>
                ) : user.isActive ? (
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">
                    Faol
                  </span>
                ) : (
                  <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-xs text-neutral-700">
                    Nofaol
                  </span>
                )}
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  {!user.isApproved && (
                    <form action={approveUserAction.bind(null, user.id)}>
                      <button
                        type="submit"
                        className="rounded-md bg-registon-orange px-3 py-1 text-xs font-medium text-white hover:bg-registon-orange-dark"
                      >
                        Tasdiqlash
                      </button>
                    </form>
                  )}
                  {user.isApproved && (
                    <form action={toggleActiveUserAction.bind(null, user.id)}>
                      <button
                        type="submit"
                        className="rounded-md border border-neutral-300 px-3 py-1 text-xs text-neutral-700 hover:bg-neutral-100"
                      >
                        {user.isActive ? "Faolsizlantirish" : "Faollashtirish"}
                      </button>
                    </form>
                  )}
                  <form action={deleteUserAction.bind(null, user.id)}>
                    <button
                      type="submit"
                      className="rounded-md border border-red-300 px-3 py-1 text-xs text-red-700 hover:bg-red-50"
                    >
                      O&apos;chirish
                    </button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
          {users.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-6 text-center text-neutral-500">
                Foydalanuvchilar yo&apos;q
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
