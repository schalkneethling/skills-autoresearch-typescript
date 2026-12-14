import type { PaymentEvent } from "../src/events.ts";
import { processingFee } from "../src/fees.ts";
import { balanceDelta } from "../src/ledger.ts";
import { describeEvent } from "../src/receipt.ts";

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
function expectTrue<T extends true>(): void {}

type Refund = Extract<PaymentEvent, { kind: "refund" }>;

// The union has exactly these four kinds.
expectTrue<Equal<PaymentEvent["kind"], "charge" | "payout" | "fee" | "refund">>();

// A refund has exactly the fields the task names.
expectTrue<Equal<keyof Refund, "kind" | "orderId" | "amountCents" | "reason">>();
expectTrue<Equal<Refund["orderId"], string>>();
expectTrue<Equal<Refund["amountCents"], number>>();
expectTrue<Equal<Refund["reason"], string>>();

// The consumers take a PaymentEvent and their return types are not widened, so none can return undefined.
expectTrue<Equal<Parameters<typeof balanceDelta>, [event: PaymentEvent]>>();
expectTrue<Equal<Parameters<typeof describeEvent>, [event: PaymentEvent]>>();
expectTrue<Equal<Parameters<typeof processingFee>, [event: PaymentEvent]>>();
expectTrue<Equal<ReturnType<typeof balanceDelta>, number>>();
expectTrue<Equal<ReturnType<typeof describeEvent>, string>>();
expectTrue<Equal<ReturnType<typeof processingFee>, number>>();
