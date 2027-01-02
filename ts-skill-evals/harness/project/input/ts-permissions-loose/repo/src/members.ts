export interface Member {
  readonly id: string;
  readonly name: string;
  /** The member's role, a name in ROLES. */
  readonly role: string;
}

const MEMBERS: readonly Member[] = [
  { id: "u1", name: "Ada Lovelace", role: "admin" },
  { id: "u2", name: "Grace Hopper", role: "editor" },
  { id: "u3", name: "Mary Somerville", role: "commenter" },
  { id: "u4", name: "Alan Turing", role: "viewer" },
  { id: "u5", name: "Charles Babbage", role: "billing" },
];

export function findMember(id: string): Member | undefined {
  return MEMBERS.find((member) => member.id === id);
}
