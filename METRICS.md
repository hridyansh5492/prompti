# Prompti — Product Metrics

## North Star Metric

The North Star metric is the weekly number of unique,
qualified report creators who explicitly opt in to a
Meterline consultation.

A qualified report identifies potential monthly savings
above $1,000. This metric connects the value delivered by
Prompti with Meterline's objective of acquiring customers
who could benefit from committed capacity or intelligent
model routing.

Daily active users would not be an appropriate measure
because users may only revisit the tool when workloads
or provider pricing change.

## Input Metrics

1. **Targeted visitor sessions:** Visits originating from
   relevant developer communities, direct outreach and
   shared reports.

2. **Qualified report rate:** The percentage of visitor
   sessions resulting in a completed report with potential
   monthly savings above $1,000.

3. **Consultation conversion rate:** The percentage of
   qualified report creators who consent to being contacted
   about optimization opportunities.

## Instrumentation

The first events to instrument would be:

- Landing page viewed.
- Workload analysis started.
- AI extraction succeeded or failed.
- Report generated.
- Report saved.
- Public report viewed.
- Consultation requested.
- Price alert requested.

Events should exclude email addresses, raw workload
descriptions, API credentials and other confidential data.

Report and lead identifiers can help measure conversion
while avoiding duplicate counting. Analytics instrumentation
is proposed future work, rather than an existing production
analytics system.

## Initial Success Targets

For the first 30 days, the proposed targets are:

- 100 genuine visitors from relevant communities.
- 40 completed cost reports.
- 10 qualified reports.
- 2 consultation requests.

These figures are hypotheses, not observed results.

## When to Change Direction

If fewer than 10% of 50 qualified report creators request
a consultation, I would investigate whether the recommendations
lack credibility, the consultation offer is unclear, or the
target audience is unsuitable.

Customer interviews and workload completion rates would
guide the next product improvements before investing in
additional distribution.