import { redirect } from "next/navigation";

// Profile is the settings page. Kept as its own URL so the main navigation can link to it.
export default function ProfilePage() {
  redirect("/settings");
}
