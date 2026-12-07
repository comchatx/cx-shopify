# Shopify Admin GraphQL through the door

Facts from Shopify's pages, read 2026-12-07; each section names its page. Where a value changes, the page or the reply that gives it is named instead.

## Filters and order

- A connection's `query` argument takes Shopify's search syntax: `field:value`, with the comparators `:<`, `:>`, `:<=` and `:>=`; a date value is a quoted string, and terms side by side are both required. A field the connection does not list is ignored, and every row is returned. <https://shopify.dev/docs/api/usage/search-syntax>
- Each connection's page lists the filters its `query` takes and its sort keys; a filter one connection takes another may not.

## Orders, refunds and returns

- `orders` sorts by `PROCESSED_AT` unless `sortKey` names another key, such as `CREATED_AT`. Its `query` lists `created_at`, `processed_at` and `updated_at` among its date filters, and no refund date. <https://shopify.dev/docs/api/admin-graphql/latest/queries/orders>
- By default only the last 60 days of a store's orders can be read; `read_all_orders`, declared beside `read_orders`, reaches the older ones. <https://shopify.dev/docs/api/admin-graphql/latest/objects/Order>, <https://shopify.dev/docs/api/usage/access-scopes>
- A `MoneyBag` holds one amount twice: `shopMoney` in the store's base currency and `presentmentMoney` in the currency the customer chose. <https://shopify.dev/docs/api/admin-graphql/latest/objects/MoneyBag>
- Three totals, each a `MoneyBag` and each including taxes and discounts: `originalTotalPriceSet`, at the time the order was created; `totalPriceSet`, before returns; `currentTotalPriceSet`, after returns.
- A `Refund` carries `processedAt`, when it was processed, and its `transactions`; Shopify's page says a refund's existence does not guarantee the money was returned to the customer. <https://shopify.dev/docs/api/admin-graphql/latest/objects/Refund>
- A `Return` is a buyer's intent to send items back, with its own status, and needs `read_returns` or `read_marketplace_returns`. <https://shopify.dev/docs/api/admin-graphql/latest/objects/Return>
- An order's `transactions` are its payment events, each with its `kind` and `status`. <https://shopify.dev/docs/api/admin-graphql/latest/objects/OrderTransaction>

## Shopify Payments

<https://shopify.dev/docs/api/admin-graphql/latest/objects/ShopifyPaymentsAccount>

- `query { shopifyPaymentsAccount { … } }` is the store's Shopify Payments account; the object needs `read_shopify_payments` or `read_shopify_payments_accounts`. The query's page describes the account as for merchants using Shopify Payments and does not say what it answers for a store without one.
- `payouts` are payouts in both directions: `transactionType` is the direction, into the bank account or back to Shopify Payments. They sort by `ISSUED_AT` unless `sortKey` names another; the argument `transactionType` filters the direction, and `query` lists `issued_at`, `status`, `amount`, `currency`, `id`, `ledger_type`, `bank_account` and `transaction_dates`.
- `balanceTransactions` are each movement of the balance, with `amount`, `fee`, `net`, `transactionDate`, `type` and `associatedPayout`. They sort by `PROCESSED_AT` unless `sortKey` names another; `hideTransfers` leaves out transfers, and `query` lists `payout_date`, `payout_status`, `processed_at`, `created_at`, `available_on`, `payments_transfer_id`, `transaction_type`, `currency`, `id`, `payment_method_name`, `credit_card_last4` and `tax_reporting_exempt`. <https://shopify.dev/docs/api/admin-graphql/latest/objects/ShopifyPaymentsBalanceTransaction>
- `read_shopify_payments_payouts` is the scope for payouts and balance transactions (<https://shopify.dev/docs/api/usage/access-scopes>). The payout, balance transaction and associated payout pages each print "The user must have the `view_payouts` permission"; what that means for a token from this grant is not established (below).

## Inventory

- Levels need `read_inventory` (<https://shopify.dev/docs/api/admin-graphql/latest/objects/InventoryLevel>); a `Location` takes `read_locations`, `read_inventory` or `read_markets_home` (<https://shopify.dev/docs/api/admin-graphql/latest/objects/Location>).
- An `InventoryLevel` is one item at one location. `Location.inventoryLevels` lists a location's items, and `InventoryItem.inventoryLevels` an item's locations.
- `quantities(names: [...])` takes the inventory states by name: `incoming`, `on_hand`, `available`, `committed`, `reserved`, `damaged`, `safety_stock`, `quality_control`. <https://shopify.dev/docs/apps/build/inventory-management-apps/manage-quantities-states>

## Bulk export

<https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries>

- **The owner's switch.** The store's app must have bulk queries enabled: in the Dev Dashboard, the app's Settings, Access requests, where access is granted at once without review. An app that has started no bulk query in the last 31 days must have it enabled again. A bulk query the app is not enabled for is refused with an access-denied error.
- **The bulk query's own rules**, not an ordinary query's: one top-level field; at least one connection, at most five; connections nested at most two deep; each connection's type implements `Node`; no top-level `node` or `nodes`. The operation must finish within 10 days.
- **Start.** `mutation { bulkOperationRunQuery(query: """…""") { bulkOperation { id status } userErrors { field message } } }`. Shopify checks the query and answers its refusals in `userErrors`, with no operation started. The argument `groupObjects` puts each child under its parent in the file, and Shopify says it slows the operation and makes a timeout likelier. <https://shopify.dev/docs/api/admin-graphql/latest/mutations/bulkOperationRunQuery>
- **Poll.** `query { bulkOperation(id: "<id>") { status errorCode url partialDataUrl } }` (from 2026-01; before it, `currentBulkOperation`). Each poll is a call through the door. The statuses are `CREATED`, `RUNNING`, `COMPLETED`, `FAILED` (its reason in `errorCode`), `CANCELING`, `CANCELED` and `EXPIRED` (the result's address has expired). <https://shopify.dev/docs/api/admin-graphql/latest/enums/BulkOperationStatus>
- **The file.** On `COMPLETED`, `url` is a signed address of a JSONL file, or null where the query found nothing. On `FAILED` with some data read, `partialDataUrl` holds what was read before the failure: part of the export only. Both addresses expire after seven days.
- **Download.** The address carries its own signature, so the box fetches it itself, with `curl` or any HTTP client, and no secret. It is not a request through the door: no receipt, and no record of the door holds it.
- **JSONL.** One object a line. Each connection's order is kept, a nested object comes after its parent, and it carries `__parentId`, its parent's `id`; without `groupObjects` nothing more is said of where it sits.
- **At once.** From 2026-01 an app runs up to five bulk queries at a time on one store; before it, one.

## What was granted, and what costs

- `GET /admin/oauth/access_scopes.json` or `currentAppInstallation { accessScopes { handle } }` lists the scopes granted to this installation. A pass of the save check shows the grant, not that a given object or field can be read.
- A query's cost is in its reply, where Shopify gives `extensions.cost`. Shopify publishes how a cost is computed, the single-query maximum and each plan's restore rate: <https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits>. A month of orders read page by page costs as many calls as pages, and each call is one trade and one receipt; a bulk export is one call, its polls and one download.

## The three saved fields

| Field | What it holds |
|---|---|
| `store` | the store's myshopify.com URL, `https://<name>.myshopify.com`, not its own domain |
| `client_id` | the Client ID of the app the owner made for the store in Shopify's Dev Dashboard |
| `client_secret` | that app's Client secret; secret, and not shown again once saved |

The door trades the pair for a token at the store on every call and keeps no token. The owner adds a scope by releasing a new version of the app and approving it on the store. The Client ID never changes; Shopify's credentials page describes rotating the secret. <https://shopify.dev/docs/apps/build/authentication-authorization/manage-credentials>

## Not established

Without a real store, these were not seen:

- Shopify's words when the Client ID or secret is wrong, and when the app is not installed on the store.
- Whether Shopify limits how often the pair can be traded for a token.
- Whether a token traded with the app's pair passes a check that names a staff member's permission, such as `view_payouts` on payouts and balance transactions.
- What a month of orders costs in points and time read page by page, and how long a bulk export of it runs.
- Which protected customer data the store's plan gives this app.
- Whether `GET /admin/oauth/access_scopes.json` answers an app made in the Dev Dashboard.
- Whether Shopify asks an app in the store's own organisation to delete what it read after a period; no Shopify page read gives one.
- The Dev Dashboard's screens and the install prompt as an owner sees them.
