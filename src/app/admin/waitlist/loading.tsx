import { AdminLoading } from "~/components/admin/admin-page";

export default function WaitlistLoading() {
  return (
    <AdminLoading label="Loading the waitlist" variant="page" columns={5} />
  );
}
