import CheckoutSuccessClient from "@/app/checkout/success/CheckoutSuccessClient";

export default function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  return (
    <CheckoutSuccessClient sessionId={searchParams.session_id ?? ""} />
  );
}
