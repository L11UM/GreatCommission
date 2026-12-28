import { changePassword } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin";

export const metadata = { title: "Password" };

export default function Account() {
  return (
    <>
      <h1 className="mb-6 text-[2.6rem]">Change your password</h1>
      <div className="max-w-[26rem]">
        <AdminForm action={changePassword} button="Change password">
          <div><label htmlFor="password" className="mb-1 block font-medium">New password, at least 12 characters</label><input id="password" name="password" type="password" required minLength={12} autoComplete="new-password" className="field" /></div>
          <div><label htmlFor="again" className="mb-1 block font-medium">New password again</label><input id="again" name="again" type="password" required minLength={12} autoComplete="new-password" className="field" /></div>
        </AdminForm>
      </div>
    </>
  );
}
