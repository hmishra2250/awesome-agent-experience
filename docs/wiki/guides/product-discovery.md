# Product discovery for shopping agents

Publish accurate product offers, connect the supported merchant channels, and test whether a shopper can choose a suitable item.

Last reviewed: 2026-12-13

## Start with an offer you can fulfil

A shopping agent needs the selected variant, seller, current price, availability and applicable terms. Build these from the same catalogue and inventory records that power your shop. Keep a stable identifier for each purchasable variant. This is a recommended implementation approach.

A catalogue submission, a search appearance, a suitable recommendation and a completed order are separate events in the customer journey. Record evidence for each. The [commerce concept page](../concepts/agentic-commerce.md) covers payment protocols. This guide focuses on discovery and product data.

## Register the merchant channels

As of 2026-12-13, the checked official documentation describes these routes. Confirm the countries, product categories and account features available to your business before scheduling a launch.

| Channel | Steps to establish the channel | Evidence to preserve |
| --- | --- | --- |
| Google Merchant Center | Create an account, enter the business and store details, choose a data source, verify and claim the shop URL, and check the free listings setting. | Verification result, active data source, product diagnostics and effective listing destination. |
| ChatGPT product feeds | Start in Business Hub, claim the business through the available onboarding route, verify identity, choose selling countries and currencies, prepare the feed and select a supported delivery method. | Identity approval, configured delivery method and the upload result for the current catalogue snapshot. |

Google describes account creation in [Get started with Merchant Center](https://support.google.com/merchants/answer/12159157?hl=en). [Store verification and claiming](https://support.google.com/merchants/answer/11586344?hl=en) establishes control of the site and its association with the account. Check existing claims before moving a shop between accounts. (Vendor material.)

Google's [free listings documentation](https://support.google.com/merchants/answer/13889434?hl=en) covers eligibility, product attributes and shipping settings. Free listings are generally enabled by default, but product display depends on eligibility and matching. Review the current account and product issues before reporting a successful launch. (Vendor material.)

OpenAI's [current feed submission guide](https://developers.openai.com/commerce/guides/submit-product-feeds) documents manual upload, hosted HTTPS and SFTP snapshots. Identity verification is required before upload. A feed supplies catalogue information, while the live website or plugin checks the offer when a customer acts. Confirm the supported route in your account. (Vendor material.)

## Work through one product

The following fictional example shows a single US offer. Replace every invented business detail and example.com URL before use. It illustrates a discovery feed and page markup, with further account, shipping, tax and policy configuration depending on the channel and market.

For OpenAI's Stable [product feed schema](https://developers.openai.com/commerce/specs/file-upload/products), prepare one JSONL record per purchasable item or variant. This record uses the nine required basic fields and the market fields. Save the entire object on one line in the submitted JSONL file.

```json
{"item_id":"BOTTLE-600-NAVY","title":"600 mL insulated bottle, navy","description":"Stainless steel insulated bottle with a screw cap.","url":"https://example.com/products/bottle-600-navy","brand":"Example Works","seller_name":"Example Works Store","image_url":"https://example.com/images/bottle-600-navy.jpg","price":"27.00 USD","availability":"in_stock","target_countries":["US"],"store_country":"US"}
```

Keep the ID when price or stock changes. Omit optional facts that you cannot substantiate. For actual variants, follow the schema's group and selected-option requirements. Check the Stable view and the delivery method supported by your account. Search eligibility has no promise of display. (Vendor specification.)

The corresponding page can include this original minimal JSON-LD illustration. The visible product page must describe the same offer.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "600 mL insulated bottle, navy",
  "sku": "BOTTLE-600-NAVY",
  "image": "https://example.com/images/bottle-600-navy.jpg",
  "description": "Stainless steel insulated bottle with a screw cap.",
  "brand": {"@type": "Brand", "name": "Example Works"},
  "offers": {
    "@type": "Offer",
    "url": "https://example.com/products/bottle-600-navy",
    "price": "27.00",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock"
  }
}
</script>
```

Google's [merchant listing documentation](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing) describes the supported properties and recommends Rich Results Test validation followed by URL Inspection. A valid example establishes a markup check. Production eligibility also depends on the applicable guidelines and the deployed page. (Vendor material.)

For a Google data source, map the catalogue explicitly. For example, the record's `item_id`, `url` and `image_url` correspond to Google's `id`, `link` and `image_link`. Apply the full [Google product data specification](https://support.google.com/merchants/answer/7052112?hl=en), including conditional requirements for the market and product type. Validate each channel's representation independently. (Vendor specification.)

Google also documents optional [conversational attributes](https://support.google.com/merchants/answer/17085370?hl=en), including product questions and answers, supporting documents and relationships to other products. Add these when they convey useful facts absent from existing fields. For this bottle, a verified statement about dishwasher compatibility would help a buyer more than another promotional description. The specification provides no measured uplift for adding that fact. (Vendor material and example.)

## Test accuracy and freshness

These cases are a proposed merchant test suite. Preserve expected catalogue state and observed results for each channel.

| Test | Expected observation |
| --- | --- |
| Initial upload | The intended item is accepted, with the same selected variant and currency as its page. |
| Change price from 27.00 to 29.00 USD | The catalogue, page markup and next feed agree. Record when ingestion reflects the update. |
| Mark the item out of stock | The next submission expresses the correct unavailable state and the live site prevents an unavailable order. |
| Add a second colour | It has its own item ID, selected image, URL and stock state, with grouping validated for each channel. |
| Image or product URL fails | Validation or monitoring identifies the failed resource and the responsible item. |
| An assigned identifier is missing or malformed | The local data check flags it before submission. Do not manufacture a replacement identifier. |
| Shipping region is unsupported | The shopper receives the applicable restriction before making a purchase decision. |
| A feed update fails | The previous successful ingestion time remains visible and stale information can be investigated. |

Record feed generation, delivery and successful ingestion times separately. A successful upload confirms delivery. Check the channel's processing result and item diagnostics to confirm ingestion. Recheck the live offer when a customer selects it, including tax, shipping, availability and any membership conditions.

## Measure suitability as well as visibility

Track accepted and rejected items, age of the last successful feed, sampled price and stock mismatches, product appearances, referrals and completed orders. Preserve platform and market dimensions. Use the [search visibility guide](search-and-ai-visibility.md) for the broader observation design.

Include tasks where the correct result is to ask a question or decline. The December 2026 [Visa Agentic Commerce Benchmark](https://arxiv.org/abs/2612.03215) describes a controlled market and simulated customers whose requirements emerge through conversation. Its first release scores informed offer selection and appropriate refusal. Checkout and post-purchase evaluation are reserved for later releases. This is a vendor-authored preprint and benchmark design, with limited evidence about live merchant outcomes. (Study.)

For the bottle example, ask an agent to find a bottle for a person who needs dishwasher cleaning, a particular capacity and delivery to a specified country. Inspect which facts it verifies and whether it identifies missing information. Measure the stated requirement checks and resulting decision. Keep this task evaluation separate from the number of times the product appeared in recommendations.

## Related pages

- [Agentic commerce](../concepts/agentic-commerce.md)
- [Agent payment protocols](../standards/agent-payment-protocols.md)
- [Evaluating agent experience](../concepts/evaluating-agent-experience.md)
- [Search and AI visibility](search-and-ai-visibility.md)
