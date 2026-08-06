import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { LeadForm } from "@/components/landing/LeadForm";
import { Reveal } from "@/components/landing/Reveal";
import { SiteHeader } from "@/components/landing/SiteHeader";

const features = [
  {
    title: "Kichik guruhlar",
    text: "Har bir o'quvchiga yetarli e'tibor qaratish uchun guruh hajmi cheklangan.",
  },
  {
    title: "Malakali ustozlar",
    text: "Har bir yo'nalishda tajribali va sertifikatlangan o'qituvchilar bilan shug'ullanasiz.",
  },
  {
    title: "Individual yondashuv",
    text: "Support teacherlar har bir o'quvchining darajasi va ehtiyojiga qarab yordam beradi.",
  },
  {
    title: "Qulay jadval",
    text: "Ertalabki, kunduzgi va kechki smenalar — maktab jadvaliga moslashtiriladi.",
  },
  {
    title: "Zamonaviy metodika",
    text: "Zamonaviy va samarali o'qitish usullari orqali natijaga tezroq erishasiz.",
  },
  {
    title: "Muntazam nazorat",
    text: "O'quvchining kelishi va progressi tizim orqali kuzatilib, direktor tomonidan nazorat qilinadi.",
  },
];

export default async function Home() {
  const content = await prisma.siteContent.findUnique({ where: { id: "main" } });
  const directions = await prisma.direction.findMany({
    orderBy: { name: "asc" },
    include: { levels: { orderBy: { name: "asc" } } },
  });
  const teachers = await prisma.user.findMany({
    where: { role: "TEACHER", isApproved: true, isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
    take: 8,
  });
  const testimonials = await prisma.testimonial.findMany({
    orderBy: { createdAt: "desc" },
    take: 6,
  });
  const galleryImages = await prisma.galleryImage.findMany({
    orderBy: { createdAt: "desc" },
    take: 8,
  });
  const directionsCount = await prisma.direction.count();
  const teachersCount = await prisma.user.count({
    where: { role: "TEACHER", isApproved: true, isActive: true },
  });
  const arrivedCount = await prisma.visitRequest.count({ where: { status: "ARRIVED" } });

  const heroTitle = content?.heroTitle ?? "Registon — Jizzax filiali";
  const heroSubtitle = content?.heroSubtitle ?? "Bilim va kelajak sari birinchi qadam";
  const aboutText =
    content?.aboutText ??
    "Registon o'quv markazining Jizzax filiali sifatida biz sifatli ta'lim va individual yondashuvni taqdim etamiz.";
  const address = content?.address ?? "Jizzax shahri";
  const phone = content?.phone ?? "+998 90 000 00 00";
  const mapUrl = content?.mapUrl;

  const titleWords = heroTitle.trim().split(" ");
  const lastWord = titleWords.pop();

  return (
    <div className="flex flex-1 flex-col bg-white">
      <SiteHeader />

      {/* ============ HERO ============ */}
      <section
        id="hero"
        className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-28 pb-20 text-white"
        style={{
          background:
            "linear-gradient(160deg, #ff7a3c 0%, var(--registon-orange) 45%, var(--registon-orange-dark) 100%)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(70% 55% at 78% 40%, rgba(255,255,255,.14), transparent 70%), linear-gradient(100deg, rgba(140,45,12,.55) 0%, rgba(140,45,12,.28) 42%, transparent 62%), linear-gradient(to bottom, rgba(120,40,10,.30), transparent 30%, rgba(120,40,10,.35))",
          }}
        />
        <div className="mx-auto w-full max-w-[1180px] px-6 sm:px-10">
          <div className="max-w-xl">
            <Reveal>
              <span className="mb-4 inline-block rounded-full border border-white/30 bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur">
                Jizzax shahridagi zamonaviy o&apos;quv markazi
              </span>
            </Reveal>
            <Reveal delay={80}>
              <h1
                className="mb-4 text-4xl font-bold tracking-tight sm:text-6xl"
                style={{ textShadow: "0 8px 40px rgba(120,40,10,.35)" }}
              >
                {titleWords.join(" ")}{" "}
                <span
                  style={{
                    background: "linear-gradient(180deg,#fff,#ffe2d2)",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  {lastWord}
                </span>
              </h1>
            </Reveal>
            <Reveal delay={140}>
              <p className="max-w-md text-lg text-white/90">{heroSubtitle}</p>
            </Reveal>
            <Reveal delay={200}>
              <div className="my-8 flex flex-wrap gap-3.5">
                <a
                  href="#aloqa"
                  className="rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-registon-orange-deep shadow-[0_10px_30px_rgba(0,0,0,.18)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(0,0,0,.26)]"
                >
                  Ariza qoldirish
                </a>
                <a
                  href="#yonalishlar"
                  className="rounded-full border-2 border-white/60 px-7 py-3.5 text-sm font-semibold transition hover:bg-white/15"
                >
                  Yo&apos;nalishlarni ko&apos;rish
                </a>
              </div>
            </Reveal>
            <Reveal delay={260}>
              <ul className="flex flex-wrap gap-x-10 gap-y-3.5 border-t border-white/25 pt-6">
                <li className="flex flex-col">
                  <b className="text-3xl tracking-tight">{directionsCount}</b>
                  <span className="text-sm text-white/85">yo&apos;nalish</span>
                </li>
                <li className="flex flex-col">
                  <b className="text-3xl tracking-tight">{teachersCount}</b>
                  <span className="text-sm text-white/85">support teacher</span>
                </li>
                <li className="flex flex-col">
                  <b className="text-3xl tracking-tight">{arrivedCount}</b>
                  <span className="text-sm text-white/85">qabul qilingan o&apos;quvchi</span>
                </li>
              </ul>
            </Reveal>
          </div>
        </div>

        <a
          href="#yonalishlar"
          aria-label="Pastga"
          className="absolute bottom-6 left-1/2 grid h-11 w-6.5 -translate-x-1/2 place-items-start rounded-full border-2 border-white/55 pt-1.5"
        >
          <span className="h-2 w-1 animate-bounce rounded-full bg-white" />
        </a>
      </section>

      {/* ============ YO'NALISHLAR ============ */}
      {directions.length > 0 && (
        <section id="yonalishlar" className="scroll-mt-20 bg-registon-cream py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1180px] px-6 sm:px-10">
            <Reveal className="mx-auto mb-14 max-w-xl text-center">
              <span className="mb-3.5 inline-block rounded-full bg-registon-cream-2 px-3.5 py-1.5 text-xs font-bold tracking-wider text-registon-orange-deep uppercase">
                Yo&apos;nalishlar
              </span>
              <h2 className="mb-2 text-3xl font-bold tracking-tight text-registon-ink sm:text-4xl">
                Bizda o&apos;qitiladigan fanlar
              </h2>
              <p className="text-registon-muted">
                Har bir yo&apos;nalish bo&apos;yicha daraja aniqlangach, o&apos;quvchi mos guruhga
                biriktiriladi.
              </p>
            </Reveal>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {directions.map((direction, i) => (
                <Reveal key={direction.id} delay={i * 70}>
                  <div className="relative h-full overflow-hidden rounded-[28px] border border-registon-ink/10 bg-white p-7 shadow-[0_10px_30px_rgba(90,35,10,.10)] transition hover:shadow-[0_26px_60px_rgba(90,35,10,.20)]">
                    <span className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-registon-orange to-registon-orange-soft" />
                    <h3 className="mb-3 text-lg font-semibold text-registon-ink">{direction.name}</h3>
                    <div className="flex flex-wrap gap-2">
                      {direction.levels.map((level) => (
                        <span
                          key={level.id}
                          className="rounded-full bg-registon-cream px-3 py-1 text-xs text-registon-orange-deep"
                        >
                          {level.name}
                        </span>
                      ))}
                      {direction.levels.length === 0 && (
                        <span className="text-xs text-registon-muted">Darajalar tez orada</span>
                      )}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ AFZALLIKLAR ============ */}
      <section id="afzalliklar" className="scroll-mt-20 bg-registon-ink py-20 text-white sm:py-28">
        <div className="mx-auto w-full max-w-[1180px] px-6 sm:px-10">
          <Reveal className="mx-auto mb-14 max-w-xl text-center">
            <span className="mb-3.5 inline-block rounded-full bg-white/12 px-3.5 py-1.5 text-xs font-bold tracking-wider text-registon-orange-soft uppercase">
              Afzalliklar
            </span>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Nega aynan Registon Jizzax?
            </h2>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 60}>
                <div className="h-full rounded-[18px] border border-white/12 bg-white/5 p-7 transition hover:-translate-y-1.5 hover:border-registon-orange/50 hover:bg-white/9">
                  <span className="mb-3.5 block text-2xl font-extrabold tracking-tight text-registon-orange-soft">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mb-1.5 font-semibold">{f.title}</h3>
                  <p className="text-sm text-white/70">{f.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ JAMOA ============ */}
      {teachers.length > 0 && (
        <section id="jamoa" className="scroll-mt-20 bg-registon-cream py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1180px] px-6 sm:px-10">
            <Reveal className="mx-auto mb-14 max-w-xl text-center">
              <span className="mb-3.5 inline-block rounded-full bg-registon-cream-2 px-3.5 py-1.5 text-xs font-bold tracking-wider text-registon-orange-deep uppercase">
                Jamoa
              </span>
              <h2 className="mb-2 text-3xl font-bold tracking-tight text-registon-ink sm:text-4xl">
                Ustozlarimiz
              </h2>
              <p className="text-registon-muted">Bilimni sevib o&apos;rgatadigan, natijaga mas&apos;ul jamoa.</p>
            </Reveal>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
              {teachers.map((teacher, i) => (
                <Reveal key={teacher.id} delay={i * 60}>
                  <div className="h-full rounded-[28px] border border-registon-ink/10 bg-white p-7 text-center shadow-[0_10px_30px_rgba(90,35,10,.10)] transition hover:shadow-[0_26px_60px_rgba(90,35,10,.20)]">
                    <span
                      className="mx-auto mb-4 flex h-[72px] w-[72px] items-center justify-center rounded-full text-lg font-extrabold text-white shadow-[0_14px_30px_rgba(244,101,43,.3)]"
                      style={{ background: "linear-gradient(145deg,var(--registon-orange),var(--registon-orange-dark))" }}
                    >
                      {teacher.name.charAt(0).toUpperCase()}
                    </span>
                    <p className="mb-1 font-semibold text-registon-ink">{teacher.name}</p>
                    <p className="text-xs font-medium text-registon-orange-deep">Support teacher</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ GALEREYA ============ */}
      {galleryImages.length > 0 && (
        <section className="py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1180px] px-6 sm:px-10">
            <Reveal className="mx-auto mb-14 max-w-xl text-center">
              <span className="mb-3.5 inline-block rounded-full bg-registon-cream-2 px-3.5 py-1.5 text-xs font-bold tracking-wider text-registon-orange-deep uppercase">
                Galereya
              </span>
              <h2 className="mb-2 text-3xl font-bold tracking-tight text-registon-ink sm:text-4xl">
                Markazimiz ichidan
              </h2>
            </Reveal>
            <div className="grid grid-cols-2 gap-4.5 sm:grid-cols-3 lg:grid-cols-4">
              {galleryImages.map((image, i) => (
                <Reveal key={image.id} delay={i * 50}>
                  <figure className="overflow-hidden rounded-[28px] border border-registon-ink/10 bg-white shadow-[0_10px_30px_rgba(90,35,10,.10)] transition hover:-translate-y-1 hover:shadow-[0_26px_60px_rgba(90,35,10,.20)]">
                    <div className="relative aspect-square">
                      <Image src={image.imagePath} alt={image.caption ?? "Registon"} fill className="object-cover" />
                    </div>
                    {image.caption && (
                      <figcaption className="p-3.5 text-sm font-medium text-registon-ink-2">
                        {image.caption}
                      </figcaption>
                    )}
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ FIKRLAR ============ */}
      {testimonials.length > 0 && (
        <section id="fikrlar" className="scroll-mt-20 bg-registon-cream py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1180px] px-6 sm:px-10">
            <Reveal className="mx-auto mb-14 max-w-xl text-center">
              <span className="mb-3.5 inline-block rounded-full bg-registon-cream-2 px-3.5 py-1.5 text-xs font-bold tracking-wider text-registon-orange-deep uppercase">
                Natijalar
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-registon-ink sm:text-4xl">
                O&apos;quvchilarimiz nima deydi
              </h2>
            </Reveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t, i) => (
                <Reveal key={t.id} delay={i * 70}>
                  <div className="h-full rounded-[28px] border border-registon-ink/10 bg-white p-7">
                    <p className="mb-4 leading-relaxed text-registon-ink-2">&ldquo;{t.text}&rdquo;</p>
                    <p className="text-sm font-semibold text-registon-orange-deep">{t.authorName}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ ALOQA ============ */}
      <section id="aloqa" className="scroll-mt-20 bg-registon-ink py-20 text-white sm:py-28">
        <div className="mx-auto grid w-full max-w-[1180px] gap-12 px-6 sm:px-10 lg:grid-cols-[1fr_460px]">
          <Reveal>
            <span className="mb-3.5 inline-block rounded-full bg-white/12 px-3.5 py-1.5 text-xs font-bold tracking-wider text-registon-orange-soft uppercase">
              Aloqa
            </span>
            <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">Ariza qoldiring</h2>
            <p className="max-w-md text-white/75">{aboutText}</p>

            <ul className="mt-8 flex flex-col gap-5">
              <li className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-registon-orange/16 text-registon-orange-soft">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-5.5 w-5.5">
                    <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                </span>
                <div>
                  <b className="block text-xs font-semibold tracking-wider text-registon-orange-soft uppercase">
                    Manzil
                  </b>
                  <p className="mt-0.5 text-white">{address}</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-registon-orange/16 text-registon-orange-soft">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-5.5 w-5.5">
                    <path d="M4 5c0-1 1-2 2-2h2l2 5-2 1c1 2 3 4 5 5l1-2 5 2v2c0 1-1 2-2 2A15 15 0 0 1 4 5Z" />
                  </svg>
                </span>
                <div>
                  <b className="block text-xs font-semibold tracking-wider text-registon-orange-soft uppercase">
                    Telefon
                  </b>
                  <p className="mt-0.5">
                    <a href={`tel:${phone.replace(/\s/g, "")}`} className="text-white hover:underline">
                      {phone}
                    </a>
                  </p>
                </div>
              </li>
            </ul>
          </Reveal>

          <Reveal delay={100}>
            <div className="rounded-[28px] bg-white p-8 text-registon-ink shadow-[0_30px_70px_rgba(0,0,0,.35)]">
              <h3 className="mb-5 text-xl font-semibold">Ariza qoldirish</h3>
              <LeadForm />
              <p className="mt-4 text-center text-xs text-registon-muted">
                Ma&apos;lumotlaringiz faqat siz bilan bog&apos;lanish uchun ishlatiladi.
              </p>
            </div>
          </Reveal>
        </div>

        {mapUrl && (
          <Reveal>
            <div className="mx-auto mt-16 w-full max-w-[1180px] px-6 sm:px-10">
              <h3 className="mb-4 text-xl font-semibold">Bizni xaritada toping</h3>
              <div className="overflow-hidden rounded-[28px] border border-white/14 shadow-[0_26px_60px_rgba(0,0,0,.34)]">
                <iframe src={mapUrl} title="Manzil xaritada" className="h-72 w-full sm:h-96" loading="lazy" />
              </div>
            </div>
          </Reveal>
        )}
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="bg-registon-footer px-6 py-16 text-white/70 sm:px-10">
        <div className="mx-auto grid w-full max-w-[1180px] gap-10 sm:grid-cols-[1fr_2fr]">
          <div className="flex items-center gap-3.5">
            <Image src="/brand/logo.jpg" alt="Registon" width={52} height={52} className="rounded-xl" />
            <p className="text-white">
              <strong className="block text-lg">Registon</strong>
              <span className="text-sm">Jizzax filiali</span>
            </p>
          </div>
          <nav className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <h4 className="mb-3 text-sm font-semibold text-white">Sahifa</h4>
              <ul className="flex flex-col gap-2 text-sm">
                <li>
                  <a href="#yonalishlar" className="hover:text-registon-orange-soft">
                    Yo&apos;nalishlar
                  </a>
                </li>
                <li>
                  <a href="#jamoa" className="hover:text-registon-orange-soft">
                    Ustozlar
                  </a>
                </li>
                <li>
                  <a href="#fikrlar" className="hover:text-registon-orange-soft">
                    Fikrlar
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-white">Aloqa</h4>
              <ul className="flex flex-col gap-2 text-sm">
                <li>
                  <a href={`tel:${phone.replace(/\s/g, "")}`} className="hover:text-registon-orange-soft">
                    {phone}
                  </a>
                </li>
                <li>
                  <a href="#aloqa" className="hover:text-registon-orange-soft">
                    Ariza qoldirish
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-white">Xodimlar</h4>
              <ul className="flex flex-col gap-2 text-sm">
                <li>
                  <a href="/login" className="hover:text-registon-orange-soft">
                    Tizimga kirish
                  </a>
                </li>
                <li>
                  <a href="/register" className="hover:text-registon-orange-soft">
                    Ro&apos;yxatdan o&apos;tish
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="mx-auto mt-12 w-full max-w-[1180px] border-t border-white/12 pt-6 text-sm">
          © {new Date().getFullYear()} Registon — Jizzax filiali. Barcha huquqlar himoyalangan.
        </div>
      </footer>
    </div>
  );
}
