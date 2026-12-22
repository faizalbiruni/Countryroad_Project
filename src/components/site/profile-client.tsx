"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound, LogOut, Save, ShieldCheck, UserRound } from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import { Alert, FormError } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldShell, TextInput } from "@/components/ui/field";

export function ProfileClient({
  user,
}: {
  user: { name: string; email: string; phone: string };
}) {
  const router = useRouter();
  const [profile, setProfile] = useState({ name: user.name, phone: user.phone });
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setSavingProfile(true);
    setProfileError("");
    setProfileMessage("");
    setProfileErrors({});

    const result = await apiRequest("/api/profile", { method: "PATCH", body: profile });
    setSavingProfile(false);

    if (!result.ok) {
      setProfileError(result.error);
      if (result.details) setProfileErrors(result.details);
      return;
    }

    setProfileMessage("Profil berhasil diperbarui.");
    router.refresh();
  }

  async function savePassword(event: React.FormEvent) {
    event.preventDefault();
    setSavingPassword(true);
    setPasswordError("");
    setPasswordMessage("");
    setPasswordErrors({});

    const result = await apiRequest<{ message: string }>("/api/profile/password", {
      method: "PATCH",
      body: passwords,
    });
    setSavingPassword(false);

    if (!result.ok) {
      setPasswordError(result.error);
      if (result.details) setPasswordErrors(result.details);
      return;
    }

    setPasswordMessage(result.data.message ?? "Password berhasil diubah.");
    setPasswords({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
  }

  async function handleLogout() {
    setLoggingOut(true);
    const result = await apiRequest("/api/auth/logout", { method: "POST" });
    setLoggingOut(false);
    if (result.ok) {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
      <div className="space-y-5 lg:col-span-7">
        <section className="rounded-2xl border border-border bg-paper p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <UserRound className="h-4.5 w-4.5 text-coffee" aria-hidden="true" />
            <h2 className="text-lg">Informasi Profil</h2>
          </div>
          <p className="mt-1 text-[0.8rem] text-coffee">
            Email digunakan sebagai identitas login dan tidak dapat diubah dari halaman ini.
          </p>

          {profileError && <FormError message={profileError} className="mt-4" />}
          {profileMessage && (
            <Alert variant="success" className="mt-4">
              {profileMessage}
            </Alert>
          )}

          <form onSubmit={saveProfile} className="mt-4 space-y-4" noValidate>
            <TextInput
              label="Nama lengkap"
              name="name"
              value={profile.name}
              onChange={(event) => setProfile({ ...profile, name: event.target.value })}
              error={profileErrors.name}
              required
            />
            <div>
              <FieldShell label="Email" htmlFor="profile-email" hint="Tidak dapat diubah pada MVP.">
                <input
                  id="profile-email"
                  value={user.email}
                  readOnly
                  disabled
                  className="w-full rounded-xl border border-border bg-cream px-3.5 py-2.5 text-sm text-coffee"
                />
              </FieldShell>
            </div>
            <TextInput
              label="Nomor WhatsApp"
              name="phone"
              type="tel"
              value={profile.phone}
              onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
              error={profileErrors.phone}
              required
            />
            <Button type="submit" loading={savingProfile} icon={<Save className="h-4 w-4" aria-hidden="true" />}>
              Simpan Profil
            </Button>
          </form>
        </section>

        <section className="rounded-2xl border border-border bg-paper p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4.5 w-4.5 text-coffee" aria-hidden="true" />
              <h2 className="text-lg">Keamanan Akun</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((value) => !value)}
              className="flex items-center gap-1.5 text-[0.76rem] font-medium text-coffee hover:text-espresso"
            >
              {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showPasswords ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
          <p className="mt-1 text-[0.8rem] text-coffee">
            Ganti password secara berkala. Setelah berhasil, sesi lain otomatis dikeluarkan.
          </p>

          {passwordError && <FormError message={passwordError} className="mt-4" />}
          {passwordMessage && (
            <Alert variant="success" className="mt-4">
              {passwordMessage}
            </Alert>
          )}

          <form onSubmit={savePassword} className="mt-4 space-y-4" noValidate>
            <TextInput
              label="Password saat ini"
              name="currentPassword"
              type={showPasswords ? "text" : "password"}
              autoComplete="current-password"
              value={passwords.currentPassword}
              onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })}
              error={passwordErrors.currentPassword}
              required
            />
            <TextInput
              label="Password baru"
              name="newPassword"
              type={showPasswords ? "text" : "password"}
              autoComplete="new-password"
              hint="Minimal 8 karakter, mengandung huruf dan angka."
              value={passwords.newPassword}
              onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })}
              error={passwordErrors.newPassword}
              required
            />
            <TextInput
              label="Konfirmasi password baru"
              name="confirmNewPassword"
              type={showPasswords ? "text" : "password"}
              autoComplete="new-password"
              value={passwords.confirmNewPassword}
              onChange={(event) => setPasswords({ ...passwords, confirmNewPassword: event.target.value })}
              error={passwordErrors.confirmNewPassword}
              required
            />
            <Button type="submit" variant="secondary" loading={savingPassword} icon={<KeyRound className="h-4 w-4" aria-hidden="true" />}>
              Ubah Password
            </Button>
          </form>
        </section>
      </div>

      <div className="space-y-5 lg:col-span-5">
        <section className="rounded-2xl border border-border bg-paper p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-coffee" aria-hidden="true" />
            <h2 className="text-lg">Status Keamanan</h2>
          </div>
          <ul className="mt-3 space-y-2.5 text-[0.78rem] leading-relaxed text-coffee">
            <li className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success" aria-hidden="true" />
              Password disimpan sebagai hash scrypt, bukan teks biasa.
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success" aria-hidden="true" />
              Sesi login menggunakan cookie HttpOnly dan token CSRF.
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success" aria-hidden="true" />
              Percobaan login berulang dibatasi sementara.
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success" aria-hidden="true" />
              Aktivitas penting dicatat pada audit log tanpa data sensitif.
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-paper p-5 sm:p-6">
          <h2 className="text-lg">Sesi Perangkat</h2>
          <p className="mt-1 text-[0.8rem] leading-relaxed text-coffee">
            Keluar dari akun ini akan menghapus sesi aktif di perangkat ini. Sesi lain dapat dicabut
            dengan mengganti password.
          </p>
          <Button
            variant="outline"
            onClick={handleLogout}
            loading={loggingOut}
            icon={<LogOut className="h-4 w-4" aria-hidden="true" />}
            className="mt-4 w-full text-danger hover:border-danger/40 hover:bg-red-50"
          >
            Keluar dari Akun
          </Button>
        </section>
      </div>
    </div>
  );
}
