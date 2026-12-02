export const policyLinks = [
  {
    slug: import.meta.env.VITE_SHIPPING_POLICY_SLUG?.trim() || "shipping-policy",
    label: "Chính sách giao hàng",
  },
  {
    slug: import.meta.env.VITE_PAYMENT_POLICY_SLUG?.trim() || "payment-policy",
    label: "Chính sách thanh toán",
  },
  {
    slug: import.meta.env.VITE_RETURN_POLICY_SLUG?.trim() || "return-policy",
    label: "Chính sách đổi trả",
  },
].map((policy) => ({ ...policy, to: `/policies/${encodeURIComponent(policy.slug)}` }));
