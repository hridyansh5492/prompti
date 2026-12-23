# Prompti — Unit Economics

## Assumptions

Meterline is a fictional company. The following numbers
are illustrative assumptions for evaluating the potential
commercial viability of Prompti.

| Metric | Assumption |
|---|---:|
| Monthly customer contract | $2,000 |
| Annual contract value | $24,000 |
| Gross margin | 15% |
| Monthly gross profit | $300 |
| Annual gross profit | $3,600 |

The customer contract represents revenue from committed
LLM capacity and routing services, rather than a subscription
to Prompti itself.

## Customer Acquisition Funnel

For the first 100 visitors, assume:

| Funnel stage | Expected volume |
|---|---:|
| Visitors | 100 |
| Completed reports | 40 |
| Qualified reports | 10 |
| Consultation requests | 2 |
| Calls booked | 1 |
| Paying customers | 0.25 |

The conversion assumptions are:

- Visitor to completed report: 40%.
- Completed report to consultation request: 5%.
- Consultation request to booked call: 50%.
- Booked call to paying customer: 25%.

The expected 0.25 customers is a statistical planning
estimate, not a fractional real customer.

## Customer Acquisition Cost

Assume founder time is valued at $15 per hour and incremental
infrastructure costs are estimated at $0.05 per completed report.

| Channel | Visitors | Time | Estimated CAC |
|---|---:|---:|---:|
| Direct outreach | 40 | 8 hours | $1,208 |
| Community launch | 35 | 4 hours | $694 |
| Technical content | 15 | 4 hours | $1,608 |
| Organic sharing | 10 | 2 hours | $1,208 |

Channel-level CAC assumes the same conversion rate across
channels until genuine analytics establish otherwise.

Total distribution labour cost:

18 hours × $15 = $270

Estimated infrastructure cost:

40 reports × $0.05 = $2

Assume $50 of sales effort per booked call.

Total acquisition cost:

$270 + $2 + $50 = $322

Expected blended CAC:

$322 / 0.25 = $1,288

Estimated gross-margin payback period:

$1,288 / $300 = approximately 4.3 months

## Break-Even Conversion Rates

Let b represent the proportion of completed reports
resulting in booked calls, and c represent the proportion
of booked calls converting into customers.

The simplified first-year break-even condition is:

40 × b × ($3,600 × c - $50) > $272

At a 25% call-to-customer conversion rate, approximately
0.8% of completed reports must result in booked calls.

At the assumed 2.5% report-to-call booking rate, at least
approximately 8.95% of booked calls must convert into
paying customers.

These calculations exclude churn, taxes, fixed overhead
and financing costs.

## Path to $1 Million ARR in 18 Months

At an annual contract value of $24,000:

$1,000,000 / $24,000 = 41.67

Meterline would require 42 active customers.

Annualised revenue:

42 × $24,000 = $1,008,000

Assuming no churn and the proposed conversion funnel:

- 168 booked calls.
- 6,720 completed reports.
- 16,800 targeted visitors.
- Approximately 933 visitors per month on average.

This would require significant distribution growth beyond
the initial 100-user experiment. Retention, sufficient
customer demand, sustainable provider margins and effective
sales execution would also be necessary.

The $1 million target represents annualised contracted
revenue, not annual profit or guaranteed revenue.

## Cost Control

Prompti keeps cost calculations deterministic and limits
LLM usage to structured intake. Server-side rate limits,
budget reservations and manual fallback reduce exposure
to unpredictable API expenditure.

Actual infrastructure costs and acquisition conversion
rates must be measured before treating this model as
validated business economics.