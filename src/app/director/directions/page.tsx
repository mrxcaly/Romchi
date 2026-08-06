import { prisma } from "@/lib/prisma";
import { deleteDirectionAction, deleteLevelAction } from "@/lib/actions/director";
import { CreateDirectionForm } from "@/components/director/CreateDirectionForm";
import { CreateLevelForm } from "@/components/director/CreateLevelForm";

export default async function DirectorDirectionsPage() {
  const directions = await prisma.direction.findMany({
    orderBy: { name: "asc" },
    include: { levels: { orderBy: { name: "asc" } } },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-700">Yangi yo&apos;nalish qo&apos;shish</h2>
        <CreateDirectionForm />
      </div>

      <div className="flex flex-col gap-4">
        {directions.map((direction) => (
          <div key={direction.id} className="rounded-lg border border-neutral-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-registon-orange-dark">{direction.name}</h3>
              <form action={deleteDirectionAction.bind(null, direction.id)}>
                <button
                  type="submit"
                  className="rounded-md border border-red-300 px-3 py-1 text-xs text-red-700 hover:bg-red-50"
                >
                  Yo&apos;nalishni o&apos;chirish
                </button>
              </form>
            </div>

            <div className="mb-3 flex flex-wrap gap-2">
              {direction.levels.map((level) => (
                <span
                  key={level.id}
                  className="flex items-center gap-2 rounded-full bg-registon-cream px-3 py-1 text-xs text-registon-orange-dark"
                >
                  {level.name}
                  <form action={deleteLevelAction.bind(null, level.id)}>
                    <button type="submit" className="text-red-600 hover:text-red-800" aria-label="Darajani o'chirish">
                      &times;
                    </button>
                  </form>
                </span>
              ))}
              {direction.levels.length === 0 && (
                <span className="text-xs text-neutral-500">Hozircha daraja yo&apos;q</span>
              )}
            </div>

            <CreateLevelForm directionId={direction.id} />
          </div>
        ))}
        {directions.length === 0 && (
          <p className="text-sm text-neutral-500">Hozircha yo&apos;nalishlar qo&apos;shilmagan.</p>
        )}
      </div>
    </div>
  );
}
