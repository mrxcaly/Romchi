import { ChangePasswordForm } from "@/components/director/ChangePasswordForm";

export default function DirectorSettingsPage() {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-6">
      <h2 className="mb-4 text-base font-semibold text-registon-orange-dark">Parolni almashtirish</h2>
      <ChangePasswordForm />
    </div>
  );
}
