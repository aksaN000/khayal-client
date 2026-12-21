import { redirect } from "next/navigation";

// Collections are kept with your saved works; a single collection has its own shareable page under /collections/<id>.
export default function CollectionsPage() {
  redirect("/dashboard/user/saved");
}
