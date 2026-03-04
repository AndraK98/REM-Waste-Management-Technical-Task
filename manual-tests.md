# Manual Test Cases — REM Waste Booking Flow

> **Total: 40 test cases** | 12 Positive | 12 Negative | 6 Edge Cases | 5 API Failure | 5 State Transition

---

## Positive Flow Tests

| ID | Category | Test Case | Steps | Expected Result | Priority | Type |
|----|----------|-----------|-------|-----------------|----------|------|
| TC-001 | Positive | General waste happy path booking | 1. Enter "SW1A 1AA" 2. Click "Find Address" 3. Select first address 4. Click Continue 5. Select General Waste 6. Click Continue 7. Select 4-yard skip 8. Click Continue 9. Verify review 10. Click Confirm | Booking confirmed with ID starting "BK-" displayed on success page | P0 | Functional |
| TC-002 | Positive | Heavy waste happy path booking | 1. Enter "SW1A 1AA" 2. Lookup and select address 3. Select Heavy Waste 4. Click Continue 5. Select enabled skip (8-yard) 6. Continue to review 7. Confirm booking | Booking confirmed successfully; review shows "Heavy Waste" | P0 | Functional |
| TC-003 | Positive | Heavy waste with plasterboard (Separate Collection) | 1. Complete postcode step 2. Select Heavy Waste 3. Check "Contains Plasterboard" 4. Select "Separate Collection" 5. Continue through skip and review 6. Confirm | Review shows plasterboard option; no surcharge applied | P0 | Functional |
| TC-004 | Positive | Plasterboard with Mixed Load surcharge | 1. Complete postcode step 2. Select any waste type 3. Check "Contains Plasterboard" 4. Select "Mixed Load" 5. Continue to review | Price breakdown shows £30 surcharge line; total includes surcharge + VAT | P0 | Functional |
| TC-005 | Positive | Plasterboard with Bag and Label option | 1. Complete postcode step 2. Check plasterboard 3. Select "Bag and Label" 4. Continue to review | Review summary shows "Bag and Label" for plasterboard handling | P1 | Functional |
| TC-006 | Positive | Manual address entry when addresses found | 1. Enter "SW1A 1AA" and lookup 2. Click "Enter address manually instead" 3. Fill Line 1: "99 Custom Road" and City: "London" 4. Click "Use This Address" | Selected address shows "99 Custom Road, London"; can proceed to next step | P1 | Functional |
| TC-007 | Positive | Manual address entry when no addresses found | 1. Enter "EC1A 1BB" 2. Click "Find Address" 3. See "No addresses found" message 4. Fill manual form 5. Click "Use This Address" | Manual address accepted; "Selected Address" card visible with entered details | P0 | Functional |
| TC-008 | Positive | Select each of 8 skip sizes | 1. Navigate to skip selection (general waste) 2. Click each skip option one by one | Each skip shows highlighted state when selected; price updates in summary | P1 | Functional |
| TC-009 | Positive | Verify all 12+ addresses for SW1A 1AA | 1. Enter "SW1A 1AA" 2. Click lookup | Dropdown shows at least 12 address options; count label shows "12 addresses found" | P1 | Functional |
| TC-010 | Positive | VAT calculation accuracy | 1. Select general waste, 4-yard skip (£120) 2. Go to review | Base: £120.00, VAT (20%): £24.00, Total: £144.00 | P0 | Functional |
| TC-011 | Positive | Successful retry after API error | 1. Enter "BS1 4DJ" 2. Click lookup (first call fails) 3. Click "Try Again" | First call shows error; retry shows address list successfully | P0 | Functional |
| TC-012 | Positive | New booking after success | 1. Complete a full booking 2. Click "Make Another Booking" | Form resets to Step 1; all fields cleared; stepper shows step 1 active | P1 | Functional |

---

## Negative Tests

| ID | Category | Test Case | Steps | Expected Result | Priority | Type |
|----|----------|-----------|-------|-----------------|----------|------|
| TC-013 | Negative | Empty postcode submission | 1. Leave postcode field empty 2. Click "Find Address" | Validation error: "Please enter a postcode" | P0 | Validation |
| TC-014 | Negative | Invalid postcode format | 1. Enter "INVALID" 2. Click "Find Address" | Validation error: "Please enter a valid UK postcode" | P0 | Validation |
| TC-015 | Negative | Partial postcode (numbers only) | 1. Enter "12345" 2. Click "Find Address" | Validation error about invalid format | P1 | Validation |
| TC-016 | Negative | Special characters in postcode | 1. Enter "<script>alert(1)</script>" 2. Click "Find Address" | Validation error; no XSS execution | P0 | Security |
| TC-017 | Negative | SQL injection in postcode | 1. Enter "'; DROP TABLE addresses; --" 2. Click "Find Address" | Validation error; no server impact | P1 | Security |
| TC-018 | Negative | Proceed without selecting address | 1. Lookup "SW1A 1AA" 2. Do NOT select any address 3. Click Continue | Continue button is disabled; cannot proceed to Step 2 | P0 | Validation |
| TC-019 | Negative | Proceed without selecting plasterboard option | 1. Navigate to waste type step 2. Check "Contains Plasterboard" 3. Do NOT select an option 4. Click Continue | Continue button is disabled; cannot advance | P0 | Validation |
| TC-020 | Negative | Click disabled skip in heavy waste mode | 1. Select Heavy Waste 2. Navigate to skip selection 3. Click on a disabled (greyed out) skip | Skip is not selected; no selection summary appears; button shows "N/A" badge | P0 | Functional |
| TC-021 | Negative | Proceed without selecting skip | 1. Navigate to skip selection 2. Do NOT select any skip 3. Click Continue | Continue button is disabled | P1 | Validation |
| TC-022 | Negative | Manual address with empty required fields | 1. Open manual address form 2. Leave Line 1 empty 3. Fill City 4. Click "Use This Address" | Button disabled; address not submitted | P1 | Validation |
| TC-023 | Negative | Manual address with empty city | 1. Open manual address form 2. Fill Line 1 3. Leave City empty 4. Click "Use This Address" | Button disabled; address not submitted | P1 | Validation |
| TC-024 | Negative | Extremely long postcode input | 1. Enter a 500-character string in postcode 2. Click "Find Address" | Validation error; no crash; field handles overflow gracefully | P2 | Robustness |

---

## Edge Cases

| ID | Category | Test Case | Steps | Expected Result | Priority | Type |
|----|----------|-----------|-------|-----------------|----------|------|
| TC-025 | Edge | Postcode with extra whitespace | 1. Enter "  SW1A   1AA  " 2. Click "Find Address" | Postcode normalized; addresses returned successfully | P1 | Edge |
| TC-026 | Edge | Lowercase postcode input | 1. Enter "sw1a 1aa" 2. Click "Find Address" | Addresses returned; postcode accepted case-insensitively | P1 | Edge |
| TC-027 | Edge | Rapid double-click on Confirm button | 1. Complete booking flow 2. Rapidly double-click "Confirm Booking" | Only one booking created; no duplicate submission | P0 | Edge |
| TC-028 | Edge | Switch waste type after skip selection (back nav) | 1. Select General Waste, pick a skip 2. Go back to Step 2 3. Switch to Heavy Waste 4. Continue to skips | Previously selected skip is cleared; disabled skips now visible | P0 | Edge |
| TC-029 | Edge | Toggle plasterboard on/off | 1. Check "Contains Plasterboard" 2. Select "Mixed Load" 3. Uncheck plasterboard 4. Check plasterboard again | Plasterboard option resets to null when unchecked; must reselect | P1 | Edge |
| TC-030 | Edge | Browser refresh mid-flow | 1. Complete Step 1 and 2 2. Refresh the browser on Step 3 | Application returns to Step 1; state is reset (expected for SPA without persistence) | P2 | Edge |

---

## API Failure Tests

| ID | Category | Test Case | Steps | Expected Result | Priority | Type |
|----|----------|-----------|-------|-----------------|----------|------|
| TC-031 | API Failure | Postcode lookup 500 error | 1. Enter "BS1 4DJ" 2. Click "Find Address" | Error message displayed with red border; "Try Again" link visible | P0 | Error Handling |
| TC-032 | API Failure | Network offline during postcode lookup | 1. Disable network (DevTools) 2. Enter valid postcode 3. Click "Find Address" | Error message: "Request failed" or network error; retry available | P1 | Error Handling |
| TC-033 | API Failure | Network offline during booking confirm | 1. Complete flow to Step 4 2. Disable network 3. Click "Confirm Booking" | Error displayed below confirm button; button re-enables for retry | P1 | Error Handling |
| TC-034 | API Failure | Slow response for M1 1AE postcode | 1. Enter "M1 1AE" 2. Click "Find Address" | Loading spinner visible for ~2 seconds; then addresses appear | P1 | Error Handling |
| TC-035 | API Failure | Retry success after initial failure | 1. Enter "BS1 4DJ" 2. Lookup (fails) 3. Click "Try Again" 4. Verify addresses load | Error disappears; address list appears on retry | P0 | Error Handling |

---

## State Transition Tests

| ID | Category | Test Case | Steps | Expected Result | Priority | Type |
|----|----------|-----------|-------|-----------------|----------|------|
| TC-036 | State | Back navigation preserves selected address | 1. Complete Step 1 (select address) 2. Go to Step 2 3. Click "Back" | Step 1 shows previously selected address highlighted | P0 | State |
| TC-037 | State | Changing waste type clears skip selection | 1. Select General Waste 2. Pick a skip on Step 3 3. Go back to Step 2 4. Switch to Heavy Waste | Skip selection is cleared; skips reload with disabled options | P0 | State |
| TC-038 | State | Plasterboard option resets on uncheck | 1. Check plasterboard 2. Select "Separate Collection" 3. Uncheck plasterboard 4. Re-check plasterboard | Option panel appears with no option pre-selected | P1 | State |
| TC-039 | State | Stepper reflects current step | 1. Navigate through each step 2. Observe stepper | Active step highlighted green with ring; completed steps show checkmark; future steps greyed | P1 | UI/State |
| TC-040 | State | Confirm success resets flow on new booking | 1. Complete booking successfully 2. Click "Make Another Booking" | All state reset; Step 1 active; postcode field empty; no addresses shown | P1 | State |

---

## Test Execution Summary

| Category | Count | Requirement | Status |
|----------|-------|-------------|--------|
| Positive | 12 | — | Covered |
| Negative | 12 | ≥ 10 | Covered |
| Edge Cases | 6 | ≥ 6 | Covered |
| API Failure | 5 | ≥ 4 | Covered |
| State Transition | 5 | ≥ 4 | Covered |
| **Total** | **40** | **≥ 35** | **Covered** |
