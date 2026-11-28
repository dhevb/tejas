import { redirect } from "next/navigation";

/** Generic Schools landing removed — coordinators go straight to registration. */
export default function SchoolsPage() {
  redirect("/schools/register");
}
