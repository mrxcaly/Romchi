import { prisma } from "@/lib/prisma";
import { deleteTestimonialAction } from "@/lib/actions/director";
import { CreateTestimonialForm } from "@/components/director/CreateTestimonialForm";

export default async function DirectorTestimonialsPage() {
  const testimonials = await prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-700">Yangi fikr qo&apos;shish</h2>
        <CreateTestimonialForm />
      </div>

      <div className="flex flex-col gap-3">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="flex items-start justify-between gap-4 rounded-lg border border-neutral-200 bg-white p-4"
          >
            <div>
              <p className="text-sm text-neutral-800">&ldquo;{t.text}&rdquo;</p>
              <p className="mt-1 text-xs font-medium text-registon-orange-dark">{t.authorName}</p>
            </div>
            <form action={deleteTestimonialAction.bind(null, t.id)}>
              <button
                type="submit"
                className="shrink-0 rounded-md border border-red-300 px-3 py-1 text-xs text-red-700 hover:bg-red-50"
              >
                O&apos;chirish
              </button>
            </form>
          </div>
        ))}
        {testimonials.length === 0 && (
          <p className="text-sm text-neutral-500">Hozircha fikrlar qo&apos;shilmagan.</p>
        )}
      </div>
    </div>
  );
}
