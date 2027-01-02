# Ledger rules

How each part of the package treats each kind of event. All amounts are whole cents.

## Charge and payout (today)

| Part | Charge | Payout |
| --- | --- | --- |
| Balance change | plus the amount | minus the amount |
| Statement line | `Charge c-1: $12.50` | `Payout to Main Street Bank: $50.00` |
| Processing fee | 2.9% of the amount, rounded, plus 30 | 0 |
| Report label | `Charge` | `Payout` |
| Summary total | counts toward `charged` | counts toward `paidOut` |

The statement CSV (`statementCsv`) has one line per event with the label, the balance change, the fee and the statement line.

## Refund (planned)

A refund returns money to a customer for an earlier charge. It has an `amount` and the `chargeId` of the charge it refunds.

| Part | Refund |
| --- | --- |
| Balance change | minus the amount |
| Statement line | `Refund of charge c-1: $12.50` |
| Processing fee | a flat 25, whatever the amount |
| Report label | `Refund` |
| Summary total | counts toward `refunded` only. It is not a payout and does not change `charged` or `paidOut`. |
