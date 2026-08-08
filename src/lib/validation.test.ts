import assert from "node:assert/strict";
import test from "node:test";
import { checkoutRequest } from "@/lib/validation";

test("checkout accepts manual payment methods and requires details for mobile payments", () => {
  const base = {
    type: "delivery" as const,
    customerName: "Alice",
    customerPhone: "01700000000",
    address: "House 1, Road 1",
    note: "",
    items: [{ productId: 1, quantity: 1, note: "" }],
  };

  const cash = checkoutRequest.safeParse({ ...base, paymentMethod: "cash" });
  assert.equal(cash.success, true);

  const bkash = checkoutRequest.safeParse({
    ...base,
    paymentMethod: "bkash",
    paymentSenderNumber: "01711111111",
    paymentTransactionId: "TXN123",
  });
  assert.equal(bkash.success, true);

  const missingDetails = checkoutRequest.safeParse({
    ...base,
    paymentMethod: "nagad",
  });
  assert.equal(missingDetails.success, false);
  assert.match(missingDetails.error?.issues[0]?.message ?? "", /sender/i);
});
