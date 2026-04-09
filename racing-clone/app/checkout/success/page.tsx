import CheckoutSuccessClient from "@/app/checkout/success/CheckoutSuccessClient";

type CheckoutSuccessSearchParams = Promise<{
  session_id?: string | string[];
  sessionId?: string | string[];
}>;

function firstQueryValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: CheckoutSuccessSearchParams;
}) {
  const params = await searchParams;
  const sessionId =
    firstQueryValue(params.session_id) || firstQueryValue(params.sessionId);

  return (
    <CheckoutSuccessClient sessionId={sessionId} />
  );
}
