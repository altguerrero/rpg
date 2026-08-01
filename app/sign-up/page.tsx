import { redirect } from "next/navigation"

// Registration is intentionally unavailable. Keep this route only so old
// links cannot expose a registration screen.
export default function SignUpPage() {
  redirect("/sign-in")
}
