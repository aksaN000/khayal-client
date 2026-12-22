"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CreditCard, Lock, Smartphone } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import type { PaymentMethod, ShippingAddress } from "@/lib/order";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(2, "Enter the receiver's name").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?88)?01[3-9]\d{8}$/, "Enter a Bangladeshi mobile number, like 01712345678"),
  address: z.string().trim().min(8, "Enter the full delivery address").max(200, "The address is too long"),
  city: z.string().trim().min(2, "Enter the city").max(60),
});

type Values = z.infer<typeof schema>;

const METHODS: { value: PaymentMethod; title: string; text: string; icon: typeof CreditCard }[] = [
  { value: "stripe", title: "Card", text: "Visa, Mastercard or American Express, through Stripe.", icon: CreditCard },
  { value: "sslcommerz", title: "bKash, Nagad, Rocket or a local card", text: "Through SSLCommerz, Bangladesh's payment gateway.", icon: Smartphone },
];

export default function CheckoutForm({
  listingId,
  defaults,
  available,
  testPayments = true,
}: {
  testPayments?: boolean;
  listingId: string;
  defaults: Partial<ShippingAddress>;
  available: Record<PaymentMethod, boolean>;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [method, setMethod] = useState<PaymentMethod>(available.stripe ? "stripe" : "sslcommerz");
  const [leaving, setLeaving] = useState(false);
  const handled = useRef(false);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: defaults.name ?? "", phone: defaults.phone ?? "", address: defaults.address ?? "", city: defaults.city ?? "" },
  });

  useEffect(() => {
    const returned = params.get("cancelled") ?? params.get("failed");
    if (!returned || handled.current) return;
    handled.current = true;
    sendJson(`/orders/${returned}/abandon`, "POST")
      .catch(() => null)
      .finally(() => {
        toast.info(params.get("failed") ? "The payment did not go through, so nothing was charged. You can try again." : "You left the payment page, so nothing was charged. The work was released.");
        router.replace(`/checkout/${listingId}`, { scroll: false });
      });
  }, [params, listingId, router]);

  const onSubmit = async (values: Values) => {
    try {
      const result = await sendJson<{ orderId: string; url: string }>("/orders/checkout", "POST", { listingId, method, shippingAddress: values });
      setLeaving(true);
      window.location.assign(result.url);
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const busy = form.formState.isSubmitting || leaving;

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please check the delivery details"))} noValidate className="flex flex-col gap-8">
      <section className="border bg-card p-6 sm:p-8">
        <h2 className="font-sans text-lg font-semibold">Where should it go?</h2>
        <p className="mt-1 text-sm text-muted-foreground">The studio sees this address only after you pay, to send the work.</p>
        <FieldGroup className="mt-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField control={form.control} name="name" label="Receiver's name" autoComplete="name" />
            <TextField control={form.control} name="phone" label="Mobile number" placeholder="01712345678" autoComplete="tel" description="The courier calls this number." />
          </div>
          <TextField control={form.control} name="address" label="Delivery address" placeholder="House, road, area" autoComplete="street-address" />
          <TextField control={form.control} name="city" label="City" placeholder="Dhaka" autoComplete="address-level2" />
        </FieldGroup>
      </section>

      <section className="border bg-card p-6 sm:p-8">
        <h2 className="font-sans text-lg font-semibold">How would you like to pay?</h2>
        <div className="mt-5 grid gap-3" role="radiogroup" aria-label="Payment method">
          {METHODS.map((option) => {
            const ready = available[option.value];
            const active = method === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={!ready}
                onClick={() => setMethod(option.value)}
                className={cn(
                  "flex items-start gap-4 rounded-xl border p-4 text-left transition-colors",
                  active ? "border-primary bg-primary/5" : "hover:border-foreground/30",
                  !ready && "cursor-not-allowed opacity-55",
                )}
              >
                <span className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border", active && "border-primary")}>
                  {active && <span className="size-2.5 rounded-full bg-primary" />}
                </span>
                <option.icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <span>
                  <span className="block font-semibold">{option.title}</span>
                  <span className="block text-sm text-muted-foreground">{ready ? option.text : "Being connected. Please pay by card for now."}</span>
                </span>
              </button>
            );
          })}
        </div>
        {method === "stripe" && testPayments && (
          <div className="mt-5 rounded-xl border border-dashed bg-soft/60 p-4 text-sm">
            <p className="font-semibold">Test mode: no real money moves</p>
            <p className="mt-1 text-muted-foreground">
              Card number <span className="font-mono text-foreground">4242 4242 4242 4242</span>, any future expiry date such as{" "}
              <span className="font-mono text-foreground">12 / 34</span>, any 3-digit security code such as <span className="font-mono text-foreground">123</span>, and any
              name.
            </p>
          </div>
        )}
      </section>

      <div className="flex flex-col gap-3">
        <Button type="submit" disabled={busy} className="h-12 rounded-full text-base">
          <Lock className="size-4" aria-hidden /> {busy ? "Opening the secure payment page..." : "Continue to secure payment"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          The work is held for you for 30 minutes while you pay. Your payment is confirmed with the gateway before the studio is told to ship.
        </p>
      </div>
    </form>
  );
}
