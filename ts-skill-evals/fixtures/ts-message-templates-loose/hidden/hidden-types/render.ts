// What callers of render can and cannot write.
import { render } from "../src/render.ts";

// A message with placeholders takes exactly its placeholder names, each a string.
const shipped: string = render("order.shipped", { name: "Ada", orderId: "A1", date: "12 March" });
// A repeated placeholder is one property.
const due: string = render("invoice.due", { invoiceId: "INV-7", amount: "€40.00", dueDate: "1 April" });
// A message without placeholders takes an empty object.
const signedOut: string = render("auth.signedOut", {});

// @ts-expect-error the message id is not in the catalogue
render("order.shiped", { name: "Ada", orderId: "A1", date: "12 March" });

// @ts-expect-error order.shipped also needs date
render("order.shipped", { name: "Ada", orderId: "A1" });

// @ts-expect-error invoice.due needs amount, even though it appears twice
render("invoice.due", { invoiceId: "INV-7", dueDate: "1 April" });

// @ts-expect-error the placeholder is orderId, not orderID
render("order.shipped", { name: "Ada", orderID: "A1", date: "12 March" });

// @ts-expect-error password.reset has placeholders, so an empty object is not enough
render("password.reset", {});

// @ts-expect-error every value is a string
render("password.reset", { name: "Grace", code: "493201", minutes: 15 });

void [shipped, due, signedOut];
