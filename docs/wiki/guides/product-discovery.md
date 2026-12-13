# Product discovery for shopping agents

**In one line:** publish one accurate offer per purchasable variant, connect Google Merchant Center and ChatGPT product feeds, keep the feed, page markup and live offer in agreement, and test whether a shopping agent chooses a suitable item or correctly declines.

Last reviewed: 2026-12-14

## Before you start

You need a catalogue and inventory source you control, a live product page for each item, permission to verify the shop's domain, and a business that is eligible in the countries where you sell. The product, business and URLs below are fictional. Validating a feed or page locally is a test; uploading a feed or claiming a domain changes a live account.

## Start with an offer you can fulfil

A shopping agent needs the selected variant, seller, current price, availability and applicable terms. Build these from the same catalogue and inventory records that power your shop, and keep a stable identifier for each purchasable variant. (Opinion: a recommended implementation approach.)

A catalogue submission, a search appearance, a suitable recommendation and a completed order are separate events. Record evidence for each. The [commerce concept page](../concepts/agentic-commerce.md) covers payment protocols. This guide focuses on discovery and product data.

## Register the merchant channels

As of 2026-12-14, the official documentation describes these routes. Confirm the countries, product categories and account features available to your business before scheduling a launch.

| Channel | Steps to establish the channel | Evidence to preserve |
| --- | --- | --- |
| Google Merchant Center | Create an account, enter business and store details, choose checkout options, choose how product data reaches the account, then verify and claim the shop URL and check the free listings setting. | Verification and claim result, active data source, product diagnostics and effective listing destination. |
| ChatGPT product feeds | Start in Business Hub, claim the business through the available route, verify identity in the product section, choose selling countries and currencies, build the feed and select one delivery method. | Identity approval, configured delivery method and the upload report for the current catalogue snapshot. |

Google describes account creation in [Get started with Merchant Center](https://support.google.com/merchants/answer/12159157?hl=en). [Store verification and claiming](https://support.google.com/merchants/answer/11586344?hl=en) treats these as two steps: verification shows that you own the site, and claiming associates the URL with one Merchant Center account. As of 2026-12-14, a single URL can be claimed by only one account, so check existing claims before moving a shop between accounts. (Vendor material.)

Google's [free listings documentation](https://support.google.com/merchants/answer/13889434?hl=en) covers eligibility, product attributes and shipping settings. It states that free listings are on by default in most cases, and that shipping settings or costs are required in a listed set of countries. Display still depends on eligibility, so review account and product issues before reporting a successful launch. (Vendor material.)

OpenAI's [feed submission guide](https://developers.openai.com/commerce/guides/submit-product-feeds) documents three delivery routes for full catalogue snapshots: manual upload, a hosted HTTPS URL and SFTP. As of 2026-12-14, identity verification is required before you can upload products. The feed supplies catalogue information only: it does not update a cart or confirm a purchase, and the live website or plugin still checks the offer when a customer acts. (Vendor material.)

## Work through one product

The following fictional example shows a single US offer. Replace every invented detail and example.com URL before use. Further account, shipping, tax and policy configuration depends on the channel and market.

OpenAI's [product feed schema](https://developers.openai.com/commerce/specs/file-upload/products) lists, as of 2026-12-14, eleven required fields: nine basic product fields and two geo-tagging fields (`target_countries` and `store_country`). The schema notes that standard uploads currently use the US for both geo fields regardless of their values. Prepare one record per purchasable item or variant and write each complete record on one line of the JSONL file.

```json
{"item_id":"BOTTLE-600-NAVY","title":"600 mL insulated bottle, navy","description":"Stainless steel insulated bottle with a screw cap.","url":"https://example.com/products/bottle-600-navy","brand":"Example Works","seller_name":"Example Works Store","image_url":"https://example.com/images/bottle-600-navy.jpg","price":"27.00 USD","availability":"in_stock","target_countries":["US"],"store_country":"US"}
```

**Check:** `price` uses the `amount CURRENCY` format and `availability` uses one of the listed values; the schema states that an omitted or unrecognised availability value rejects the row. Keep the ID when price or stock changes, and omit optional facts you cannot substantiate. For real variants, each row needs its own `item_id`, a shared `group_id` that differs from every `item_id`, `listing_has_variations` set to `true` and a `variant_dict` of selected options. OpenAI states that search eligibility does not guarantee display. (Vendor specification.)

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

Google's [merchant listing documentation](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing) requires `name`, `image` and `offers` on the Product, with a price and currency on the Offer; `availability` is recommended rather than required. **Check:** validate with the Rich Results Test, then deploy a few pages and inspect them with the URL Inspection tool, as the documentation recommends. A valid result is a markup check only; eligibility also depends on the guidelines and the deployed page. (Vendor material.)

For a Google data source, map the catalogue explicitly. For example, `item_id`, `url` and `image_url` correspond to Google's `id`, `link` and `image_link`. Apply the full [Google product data specification](https://support.google.com/merchants/answer/7052112?hl=en), including conditional requirements such as `brand`, `gtin` or `mpn`, and apparel attributes in listed countries. Validate each channel's representation independently. (Vendor specification.)

Google also documents optional [conversational attributes](https://support.google.com/merchants/answer/17085370?hl=en), including product questions and answers, document links and related products. Google states that they are optional and do not affect the approval of existing products. For this bottle, a verified statement about dishwasher compatibility gives a buyer a checkable fact. The page reports no measured effect from adding such attributes. (Vendor material and example.)

## Test accuracy and freshness

These cases are a proposed merchant test suite. Preserve expected catalogue state and observed results for each channel.

| Test | Expected observation |
| --- | --- |
| Initial upload | The intended item is accepted, with the same selected variant and currency as its page. |
| Change price from 27.00 to 29.00 USD | The catalogue, page markup and next feed agree. Record when ingestion reflects the update. |
| Mark the item out of stock | The next submission sends `out_of_stock` and the live site prevents an unavailable order. |
| Add a second colour | It has its own item ID, image, URL and stock state, with grouping validated for each channel. |
| Image or product URL fails | Validation or monitoring identifies the failed resource and the responsible item. |
| An assigned identifier is missing or malformed | The local data check flags it before submission. Do not manufacture a replacement identifier. |
| Shipping region is unsupported | The shopper sees the restriction before making a purchase decision. |
| A feed update fails | The previous successful ingestion time remains visible and stale information can be investigated. |

Record feed generation, delivery and successful ingestion times separately. A successful upload confirms delivery; check the channel's upload report and item diagnostics to confirm ingestion. Recheck the live offer when a customer selects it, including tax, shipping, availability and any membership conditions.

## Measure suitability as well as visibility

Track accepted and rejected items, age of the last successful feed, sampled price and stock mismatches, product appearances, referrals and completed orders, by platform and market. Use the [search visibility guide](search-and-ai-visibility.md) for the broader observation design.

Include tasks where the correct result is to ask a question or decline. The December 2026 [Visa Agentic Commerce Benchmark](https://arxiv.org/abs/2612.03215) uses a controlled market built from real products and simulated customers whose decisive circumstances surface only through questions. Its first release scores offer selection and correct declining; the paper states that checkout and post-purchase steps follow in later releases. It is a preprint by Visa Research describing a benchmark design, with limited evidence about live merchant outcomes. (Study.)

For the bottle example, ask an agent to find a bottle for a person who needs dishwasher cleaning, a particular capacity and delivery to a specified country. **Failure case:** the agent recommends the bottle without confirming dishwasher compatibility or the delivery country. Record which facts it verified and whether it identified missing information, and keep this task evaluation separate from how often the product appeared in recommendations.

## Related pages

- [Agentic commerce](../concepts/agentic-commerce.md)
- [Agent payment protocols](../standards/agent-payment-protocols.md)
- [Evaluating agent experience](../concepts/evaluating-agent-experience.md)
- [Search and AI visibility](search-and-ai-visibility.md)
