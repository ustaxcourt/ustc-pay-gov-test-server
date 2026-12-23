---
"@ustaxcourt/ustc-pay-gov-test-server": patch
---

Add support for retrieving completed transactions by `agency_tracking_id` in the GetDetails API, including Pay.gov SOAP fault 4061 for transactions that were not found. Preserve numeric tracking IDs as strings, including leading zeros, and add unit and integration test coverage.
