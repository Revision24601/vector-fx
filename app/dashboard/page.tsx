import { redirect } from "next/navigation";

/** The old mock overview lived here. Its links now open the home page. */
export default function DashboardPage() {
  redirect("/");
}
