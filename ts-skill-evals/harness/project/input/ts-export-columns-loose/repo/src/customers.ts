export type Address = {
  street: string;
  city: string;
  country: string;
};

export type Customer = {
  id: number;
  name: string;
  email: string;
  plan: string;
  seats: number;
  active: boolean;
  signedUpAt: string;
  address: Address;
  referredBy?: string;
};

export const CUSTOMERS: Customer[] = [
  {
    id: 1,
    name: "Ada Lovelace",
    email: "ada@example.com",
    plan: "team",
    seats: 12,
    active: true,
    signedUpAt: "2025-01-14",
    address: { street: "12 St James's Square", city: "London", country: "GB" },
  },
  {
    id: 2,
    name: "Hopper, Grace",
    email: "grace@example.com",
    plan: "pro",
    seats: 3,
    active: true,
    signedUpAt: "2025-03-02",
    address: { street: "1 Navy Way", city: "Arlington", country: "US" },
    referredBy: "ada@example.com",
  },
  {
    id: 3,
    name: "Alan Turing",
    email: "alan@example.com",
    plan: "free",
    seats: 1,
    active: false,
    signedUpAt: "2025-06-23",
    address: { street: "Bletchley Park", city: "Milton Keynes", country: "GB" },
  },
  {
    id: 4,
    name: 'Katherine "Katie" Johnson',
    email: "katherine@example.com",
    plan: "pro",
    seats: 5,
    active: true,
    signedUpAt: "2025-09-10",
    address: { street: "NASA Langley", city: "Hampton", country: "US" },
    referredBy: "grace@example.com",
  },
];

export function findCustomer(id: any): any {
  return CUSTOMERS.find((c) => c.id == id);
}
