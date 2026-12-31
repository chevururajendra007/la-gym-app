"use client";

import { useState } from "react";

export function RazorpayButton({ planId }: { planId: string }) {
  const [message, setMessage] = useState("");

  async function pay() {
    setMessage("Creating order…");
    const orderRes = await fetch("/api/payments/razorpay/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId }),
    });
    const order = await orderRes.json();
    if (!orderRes.ok) {
      setMessage(order.error || "Could not start Razorpay.");
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => {
      const Razorpay = (window as unknown as { Razorpay: new (options: Record<string, unknown>) => { open: () => void } }).Razorpay;
      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: "INR",
        order_id: order.orderId,
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const verify = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const body = await verify.json();
          setMessage(verify.ok ? "Payment verified." : body.error || "Payment was not verified.");
        },
      });
      checkout.open();
    };
    script.onerror = () => setMessage("Razorpay checkout could not load.");
    document.body.appendChild(script);
  }

  return (
    <div>
      <button className="btn btn-gold w-full" type="button" onClick={pay}>Pay with Razorpay</button>
      {message ? <p className="mt-2 text-sm">{message}</p> : null}
    </div>
  );
}
