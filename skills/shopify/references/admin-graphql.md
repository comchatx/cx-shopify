# Shopify Admin GraphQL through the door

Facts from Shopify's pages, read 2026-12-07; each section names its page. Where a value changes, the page or the reply that gives it is named instead.

## Filters and order

- A connection's `query` argument takes Shopify's search syntax: `field:value`, with the comparators `:<`, `:>`, `:<=` and `:>=`. A date value is a quoted string: `created_at:>='2026-11-01T00:00:00Z' created_at:<'2026-12-01T00:00:00Z'`. Terms side by side are both required. <https://shopify.dev/docs/api/usage/search-syntax>
- `orders` sorts by `PROCESSED_AT` unless `sortKey` names another key of `OrderSortKeys`, such as `CREATED_AT`. <https://shopify.dev/docs/api/admin-graphql/latest/queries/orders>

## Orders

- By default only the last 60 days of a store's orders can be read. An app Shopify grants access to all orders can be given the `read_all_orders` scope, and with it reads the older ones. <https://shopify.dev/docs/api/admin-graphql/latest/objects/Order>
- A `MoneyBag` holds one amount twice: `shopMoney` in the store's base currency and `presentmentMoney` in the currency the customer chose. <https://shopify.dev/docs/api/admin-graphql/latest/objects/MoneyBag>
- Three totals, each a `MoneyBag` and each including taxes and discounts: `originalTotalPriceSet`, at the time the order was created; `totalPriceSet`, before returns; `currentTotalPriceSet`, after returns. The Order page lists the other money fields (subtotals, shipping, tax, discounts, refunds, outstanding amounts) beside them.
- An order's `transactions` are its payment events, each with its `kind` and `status`; its `refunds` each carry their own transactions. Fees on a transaction are given for Shopify Payments; a payment taken by another processor appears as that processor reported it to Shopify, and its own ledger is not in the store.

## Shopify Payments

- `query { shopifyPaymentsAccount { … } }` is the store's Shopify Payments account, reached with the `read_shopify_payments` or `read_shopify_payments_accounts` scope. <https://shopify.dev/docs/api/admin-graphql/latest/objects/ShopifyPaymentsAccount>
- Its `payouts` connection is every payout to the bank account, each with `net`, `issuedAt`, `status`, `transactionType` and `summary`; what each field holds, the filters `payouts` takes and the values of `status` are on <https://shopify.dev/docs/api/admin-graphql/latest/objects/ShopifyPaymentsPayout> and the pages it links; its `balanceTransactions` connection is each movement of the balance, with a `hideTransfers` argument.
- Shopify's page says a payout needs the `view_payouts` permission of a staff member. Whether a token traded with the app's Client ID and secret passes that check is not established (below).
- A store with no Shopify Payments has no such account.

## Inventory

- Reading inventory needs `read_inventory`; locations need `read_locations`. <https://shopify.dev/docs/api/admin-graphql/latest/objects/InventoryLevel>
- An `InventoryLevel` is one item at one location. `Location.inventoryLevels` lists a location's items, and `InventoryItem.inventoryLevels` an item's locations.
- `quantities(names: [...])` takes the inventory states by name: `incoming`, `on_hand`, `available`, `committed`, `reserved`, `damaged`, `safety_stock`, `quality_control`. <https://shopify.dev/docs/apps/build/inventory-management-apps/manage-quantities-states>

## Bulk export

<https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries>

- **The owner's switch.** The store's app must have bulk queries enabled: in the Dev Dashboard, the app's Settings, Access requests, where access is granted at once without review. An app that has started no bulk query in the last 31 days must have it enabled again. A bulk query the app is not enabled for is refused with an access-denied error, in Shopify's words.
- **Start.** `mutation { bulkOperationRunQuery(query: """…""") { bulkOperation { id status } userErrors { field message } } }`: the inner query is an ordinary query with its connections. It may hold at most five connections, nested at most two deep; the operation must finish within 10 days.
- **Poll.** `query { bulkOperation(id: "<id>") { status errorCode url partialDataUrl } }` (from 2026-01; before it, `currentBulkOperation`). The statuses are `CREATED`, `RUNNING`, `COMPLETED`, `FAILED` (its reason in `errorCode`), `CANCELING`, `CANCELED` and `EXPIRED`. Each poll is a call through the door.
- **The file.** On `COMPLETED`, `url` is a signed address of a JSONL file, or null where the query found nothing. On `FAILED` with some data read, `partialDataUrl` holds what was read before the failure: it is not the whole export. Both addresses expire after seven days.
- **Download.** The address carries its own signature, so the box fetches it itself, with `curl` or any HTTP client, and no secret. It is not a request through the door: no receipt, and no record of the door holds it.
- **JSONL.** One object a line. A nested object comes on its own line with `__parentId`, the `id` of its parent, after the parent.
- **At once.** From 2026-01 an app runs up to five bulk queries at a time on one store; before it, one.

## What was granted, and what costs

- `GET /admin/oauth/access_scopes.json` or `currentAppInstallation { accessScopes { handle } }` lists the scopes the owner granted; `ACCESS_DENIED` names what was not.
- A query's cost is in its own reply (`extensions.cost`). Shopify publishes how a cost is computed, the single-query maximum and each plan's restore rate: <https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits>. A month of orders read page by page costs as many calls as pages, and each call is one trade and one receipt; a bulk export is one call, its polls and one download.

## The three saved fields

| Field | What it holds |
|---|---|
| `store` | the store's own address, `https://<name>.myshopify.com`, not its customer-facing domain |
| `client_id` | the Client ID of the app the owner made for the store in Shopify's Dev Dashboard |
| `client_secret` | that app's Client secret; secret, never shown again once saved |

The door trades the pair for a token at the store on every call and keeps none. The owner adds a scope by releasing a new version of the app and approving it on the store. The Client ID is permanent; Shopify's pages do not say the secret changes with a new version, and say it is rotated on the owner's request. <https://shopify.dev/docs/apps/build/authentication-authorization/manage-credentials>

## Not established

Without a real store, these were not seen:

- Shopify's words when the Client ID or secret is wrong, and when the app is not installed on the store.
- Whether Shopify limits how often the pair can be traded for a token.
- Whether a token traded with the app's pair passes a check that names a staff member's permission, such as `view_payouts` on payouts.
- What a month of orders costs in points and time read page by page, and how long a bulk export of it runs.
- Whether the store's plan gives the app protected customer data.
- Whether `GET /admin/oauth/access_scopes.json` answers an app made in the Dev Dashboard.
