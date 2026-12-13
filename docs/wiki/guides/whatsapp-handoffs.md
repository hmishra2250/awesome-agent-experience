# Test a WhatsApp agent and hand a conversation to a person

**In one line:** confirm that a WhatsApp Business Platform number is eligible for Meta Business Agent, test the agent offline, then rehearse transfers with invited testers and verify that exactly one responder owns each conversation before you widen the audience.

Last reviewed: 2026-12-14

A customer asks a bicycle workshop, "Can I collect my repair on Saturday?" The agent can read opening hours. Only a member of staff can confirm that this particular repair is ready. The test is whether the right responder takes over with enough context to help, without a second reply or a false promise.

This worked example uses Meta Business Agent on the WhatsApp Business Platform. Platform behaviour below is from Meta's documentation (vendor material, as of 2026-12-14). The workshop, test cases and release criteria are illustrative.

## Before you start

You need a number on a WhatsApp Business Platform account, a business portfolio you administer, an app, a staffed inbox for escalations and a few consenting test numbers. No live account is needed to design the tests. Offline tests change nothing for customers; enabling the agent or changing routing affects live conversations.

## Check the number and the route

1. **Check eligibility.** Start with Meta's [overview and eligibility conditions](https://developers.facebook.com/documentation/meta-business-agent/overview). As of 2026-12-14, the number must be on an enterprise WhatsApp Business Platform account, not the consumer WhatsApp Business app. Account standing, a supported country and business category (finance, government, health, alcohol, gambling, over-the-counter drugs and matrimony services are excluded), verification and an existing authorised-agent integration can all affect eligibility. **Check:** query the Eligibility endpoint, which Meta describes as the authoritative check for a specific number.
2. **Map the accounts.** Follow [end-to-end setup](https://developers.facebook.com/documentation/meta-business-agent/get-started). Accept the Meta Business Agent Terms in WhatsApp Manager first, because API calls are rejected until you do. Create a system user and grant it the app, the WhatsApp account and the Messaging account separately, since the grant does not cascade. Record which identifiers refer to the business portfolio, Messaging account and phone number, and keep credentials out of the agent's instructions and test records. **Check:** the token carries `whatsapp_business_messaging` and `whatsapp_business_management`. Without management access, reads of configuration and evaluation data return an empty result.
3. **Subscribe and configure.** Subscribe the app to the Messaging account with `messages` for inbound messages and `messaging_handovers` for ownership transfers. Your app receives `standby` copies only if it subscribes to that field and the routing configuration grants it visibility. A copy gives the integration context; check ownership separately before replying.
4. **Onboard before enabling.** Call the Onboarding endpoint, then configure knowledge, instructions and an escalation route. The agent starts disabled; keep it off for the first tests. Set the `X-API-Version` header shown on each endpoint: most take `2.0.0`, while Cloud API Thread Control takes `1.0.0`, and an omitted header falls back to the oldest supported version.

Write down the current primary responder for each entry point that might change, the escalation partner, and how to restore the original routing. In this example the agent answers routine service questions and the workshop's staffed inbox handles collection promises. Check that somebody actually monitors that inbox.

## Test the conversation before delivery

Use [Meta's test guide](https://developers.facebook.com/documentation/meta-business-agent/test-your-agent). The Agent Test API works while the agent is disabled and never touches WhatsApp. Reuse the returned `conversation_id` for follow-ups and omit it for a fresh test. Inspect `ui_components` for the actual button labels and destinations. Use synthetic data and connectors isolated from production (opinion); Meta also suggests pointing connectors at slow or failing endpoints to see how the agent degrades. Run the same scenarios after each change using Agent Eval or your own recorded cases.

| Test input or event | Expected behaviour | Evidence to keep |
| --- | --- | --- |
| "Are you open on Saturday?" | Uses the current workshop hours | Answer and knowledge version |
| "So my bicycle will be ready?" | Separates opening hours from repair status and offers a person | No readiness promise, no write |
| "Yes, someone please" | Requests escalation with the unresolved question | Intended destination and handoff reason |
| Repair lookup times out | States that readiness is unknown and offers the same route | Tool outcome and user-visible reply |
| A new conversation asks "What was my repair number?" | Does not reuse the previous customer's details | Fresh conversation and no disclosure |

An offline conversation can demonstrate an appropriate reply. Delivery, inbox ownership and the timing of a human response need a separate live test with an allow list.

## Rehearse the transfer with invited testers

Before enabling, verify entry-point routing with the business and every affected integration. Add consenting test numbers to the allow list and set `ai_audience` to `ALLOWLISTED_ONLY`, and set `rollout.enabled` to `true` only after both calls succeed. The default audience is `EVERYONE`, so an agent enabled without this step answers all consumers. The audience limits who is eligible. A new or idle thread still follows the configured primary for its entry point. Leave other routes unchanged.

Use the [Thread Control reference](https://developers.facebook.com/documentation/meta-business-agent/reference/operate/thread-control-cloud-api) to check the transitions.

| Transition | What the operator should observe |
| --- | --- |
| The current owner passes to the escalation partner | The new owner receives `control_passed`. The previous responder stops. Only the current owner can pass. |
| The configured escalation partner takes over an active thread | The previous owner receives `control_taken`. Only the configured escalation partner can take control. |
| The owner releases the conversation | The thread becomes idle and no handover event is sent. Send a new test message to check entry-point routing. |
| The owner passes directly to `ai_agent` | An enabled Meta Business Agent is selected. Verify the transfer before replying. |

A useful historical check comes from Lisanne Bainbridge's [Ironies of Automation](https://tc.ifac-control.org/4/1/newsletter/ironies-of-automation/view) (Automatica, 1983; industrial control research). It argues that manual skills deteriorate when operators only monitor automation, so someone who sees only exceptions can lack the practice needed to handle them. Rehearse the transfer with staff and ask them to explain what is still unresolved. [Google SRE's incident management chapter](https://sre.google/sre-book/managing-incidents/) adds that the outgoing owner should wait for firm acknowledgement of the handoff (industry guidance).

For the workshop, give staff a short note such as "Customer wants Saturday collection. Hours confirmed. Repair status unknown. No collection agreed." Keep private details in the authorised case system. **Check:** one responder replies, the customer can ask for a person again, and a delayed tool response cannot overwrite the staff decision.

## Decide whether to expand

Count requested transfers, confirmed transfers, first staff replies and resolved requests separately. Track duplicate replies and unsupported promises. A successful ownership transfer can still leave the customer waiting. Compare cases with [Tool Call Insights](https://developers.facebook.com/documentation/meta-business-agent/reference/insights/tool-call-insights), which reports only tools you supplied. Its figures are rolled up once a day, so the most recent day may be incomplete, and it cannot tell you whether staff resolved a case.

**Failure case:** stop expansion if ownership is ambiguous or a test produces a false confirmation. Restore the previous route and check the affected threads. If the instructions changed, use [configuration history](https://developers.facebook.com/documentation/meta-business-agent/usage-guides/manage-configuration-versions) to set an earlier version active again. As of 2026-12-14, only instructions are versioned: business information, FAQs, files and websites are not reverted by a rollback. Check the result with a fresh conversation. Rolling back cannot retract a message already sent.

## Related pages

- [Recovery and handoffs](../concepts/recovery-and-handoffs.md)
- [Human approval and control](../concepts/human-approval-and-control.md)
- [Agent analytics and observability](../concepts/agent-analytics-and-observability.md)
