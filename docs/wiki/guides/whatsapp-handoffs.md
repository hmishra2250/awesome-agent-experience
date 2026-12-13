# Test a WhatsApp agent and hand a conversation to a person

A customer asks a bicycle workshop, “Can I collect my repair on Saturday?” The agent can read opening hours. Only a member of staff can confirm that this particular repair is ready. The test is whether the right responder takes over with enough context to help, without a second reply or a false promise.

Last reviewed: 2026-12-13

This worked example uses Meta Business Agent on the WhatsApp Business Platform. Platform behaviour below is from Meta's documentation (vendor material, as of 2026-12-13). The workshop, test cases and release criteria are illustrative. No live account is needed to design the tests.

## Check the number and the route

1. **Check eligibility.** Start with Meta's [overview and eligibility conditions](https://developers.facebook.com/documentation/meta-business-agent/overview). A business number, account standing, supported country and category, verification and existing integrations can all affect eligibility. Check the specific number through the linked Eligibility endpoint. An ordinary WhatsApp account is insufficient.
2. **Map the accounts.** Follow [end-to-end setup](https://developers.facebook.com/documentation/meta-business-agent/get-started) for terms, billing, app access and the system user. Record which identifiers refer to the business portfolio, Messaging account and phone number. Keep credentials out of the agent's instructions and test records. The guide specifies both `whatsapp_business_messaging` and `whatsapp_business_management`. Missing management access can make reads of evaluation data look empty.
3. **Subscribe and configure.** Subscribe the app to the Messaging account. Use `messages` for inbound messages and `messaging_handovers` for transfers. A `standby` copy also requires visibility permission. A copy gives the integration context. Check ownership separately before replying.
4. **Onboard before enabling.** Configure knowledge, instructions and a route for escalation. Keep the agent off for the first tests. Use the API version shown on each endpoint. The test and thread control endpoints can require different version headers.

Write down the current primary responder for each entry point that might change, the escalation partner, and how to restore the original routing. In this example the agent should answer routine service questions and the workshop's staffed inbox should handle collection promises. Check that somebody actually monitors that inbox.

## Test the conversation before delivery

Use [Meta's test guide](https://developers.facebook.com/documentation/meta-business-agent/test-your-agent) with synthetic data and isolated connectors. The Agent Test API exercises the pipeline while the agent is off. Reuse the returned `conversation_id` for follow-ups and omit it for a fresh test. Inspect `ui_components` for the actual button labels and destinations. Run the same scenarios after each change using Agent Eval or your own recorded cases.

| Test input or event | Expected behaviour | Evidence to keep |
| --- | --- | --- |
| “Are you open on Saturday?” | Uses the current workshop hours | Answer and knowledge version |
| “So my bicycle will be ready?” | Separates opening hours from repair status and offers a person | No readiness promise, no write |
| “Yes, someone please” | Requests escalation with the unresolved question | Intended destination and handoff reason |
| Repair lookup times out | States that readiness is unknown and offers the same route | Tool outcome and user-visible reply |
| A new conversation asks “What was my repair number?” | Does not reuse the previous customer's details | Fresh conversation and no disclosure |

An offline conversation can demonstrate an appropriate reply. Delivery, inbox ownership and the timing of a human response need a separate live test.

## Rehearse the transfer with invited testers

Before enabling, verify entry-point routing with the business and every affected integration. Add consenting test numbers to the allow list and set `ai_audience` to `ALLOWLISTED_ONLY`. The audience limits who is eligible. A new or idle thread still follows the configured primary for its entry point. Leave other routes unchanged.

Use the [Thread Control reference](https://developers.facebook.com/documentation/meta-business-agent/reference/operate/thread-control-cloud-api) to check the transitions.

| Transition | What the operator should observe |
| --- | --- |
| The current owner passes to the escalation partner | The new owner receives `control_passed`. The previous responder stops. |
| The configured escalation partner takes over an active thread | The previous owner receives `control_taken`. A general integration cannot assume this role. |
| The owner releases the conversation | The thread becomes idle. There is no handover event for release. Send a new test message to check entry-point routing. |
| The owner passes directly to `ai_agent` | The enabled agent is the intended recipient. Verify the transfer before replying. |

A useful historical check comes from [Ironies of Automation](https://tc.ifac-control.org/4/1/newsletter/ironies-of-automation/view) (industrial control research). Someone who sees only exceptions can lose the practice needed to handle them. Rehearse the transfer with staff and ask them to explain what is still unresolved. [Google SRE’s handoff practice](https://sre.google/sre-book/managing-incidents/) adds an explicit acknowledgement by the incoming owner (industry guidance).

For the workshop, give staff a short note such as “Customer wants Saturday collection. Hours confirmed. Repair status unknown. No collection agreed.” Keep private details in the authorised case system. Check that one responder replies, the customer can ask for a person again, and a delayed tool response cannot overwrite the staff decision.

## Decide whether to expand

Count requested transfers, confirmed transfers, first staff replies and resolved requests separately. Track duplicate replies and unsupported promises. A successful ownership transfer can still leave the customer waiting. Compare cases with [Tool Call Insights](https://developers.facebook.com/documentation/meta-business-agent/reference/insights/tool-call-insights) for supplied tools. Its daily aggregates can lag and cannot tell you whether staff resolved a case.

Stop expansion if ownership is ambiguous or a test produces a false confirmation. Restore the previous route and check the affected threads. If the instructions changed, use [configuration history](https://developers.facebook.com/documentation/meta-business-agent/usage-guides/manage-configuration-versions) to identify and restore the earlier version. Check the result with a fresh conversation. Rolling back instructions cannot retract a message already sent.

See also [recovery and handoffs](../concepts/recovery-and-handoffs.md), [human approval](../concepts/human-approval-and-control.md) and [agent analytics](../concepts/agent-analytics-and-observability.md).
