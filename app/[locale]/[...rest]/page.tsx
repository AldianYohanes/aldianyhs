import { notFound } from "next/navigation";

// Any address under a locale that no other route handles ends in the localized 404 page.
export default function CatchAll() {
  notFound();
}
