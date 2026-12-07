---
name: shopify
description: The seller's own Shopify store through Shopify's Admin GraphQL API — orders, refunds, transactions, Shopify Payments payouts and balance transactions, products, inventory by location, customers and every other object the store's app was granted, read through `cx raw`, a page at a time or as a bulk export. Use before the first call that reads the seller's Shopify store. Needs cx-sources; if no cx-sources skill is listed, it is not installed, and the seller installs it in Plugins.
---

Shopify is an open door through `cx raw`; read cx-sources first. The door carries any method, path, query, header and body to the store address the seller saved, attaches an Admin API token, and lands Shopify's reply as Shopify gave it: nothing renamed, converted or left out. The platform charges nothing for it. If Shopify is off, the seller turns its plugin on in Plugins.

```sh
cat > /tmp/q.json <<'JSON'
{"query":"query($q:String){orders(first:100,query:$q,sortKey:CREATED_AT){nodes{id name createdAt currentTotalPriceSet{shopMoney{amount currencyCode}}} pageInfo{hasNextPage endCursor}}}","variables":{"q":"created_at:>='2026-11-01T00:00:00Z' created_at:<'2026-12-01T00:00:00Z'"}}
JSON
cx raw shopify --origin field:store --method POST --path /admin/api/<version>/graphql.json --header content-type=application/json --body /tmp/q.json
```

Shopify's reference: <https://shopify.dev/docs/api/admin-graphql>.

## The door

- Every request names `--origin field:store`, the door's name for the store address the seller saved (`https://<name>.myshopify.com`); it is not an address, and the door sends only there. A request naming an address, or no origin, is refused.
- Admin GraphQL is one path, `POST /admin/api/<version>/graphql.json`, with a JSON body `{"query": …, "variables": …}` from a file (`--body`). The caller names the version in the path; the door pins none.
- The platform holds the seller's three saved fields: the store address, the app's Client ID and its Client secret. The box holds none. On every call the door trades the pair at the store for a token, attaches it as `X-Shopify-Access-Token`, and keeps nothing; a request naming that header is refused.
- A trade Shopify refuses ends the call before the request is sent: the receipt says `client-credentials trade, HTTP <status>` with Shopify's words. A store address that is not a `myshopify.com` address is refused before anything is sent, in the door's sentence.
- A `GET` or `HEAD` with a body, `TRACE`, `CONNECT` and `TRACK` are not sent. No redirect is followed, and the door retries nothing.
- One reply is kept up to 16 MiB. A bulk export's file is not a reply of the door's: the box downloads it itself (below).

## What Shopify answers

- GraphQL errors can come inside a `200`. A whole `200` lands as an answer whatever its body says, so read `errors[]` and `errors[].extensions.code` before `data`: `ACCESS_DENIED` (a scope or permission the app lacks), `THROTTLED` (the bucket is empty), `MAX_COST_EXCEEDED` (one query asks for more than a query may cost), `SHOP_INACTIVE`, `INTERNAL_SERVER_ERROR`; Shopify says others may appear.
- A field the store's plan withholds, such as protected customer data, comes back as Shopify gives it, with its errors.
- Shopify's reply carries `extensions.cost`, holding `requestedQueryCost`, `actualQueryCost` and `throttleStatus` (`maximumAvailable`, `currentlyAvailable`, `restoreRate`): the store's own bucket now. A query's maximum cost and each plan's restore rate are on <https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits>. The difference between the requested and the actual cost is refunded to the bucket.
- A status outside `2xx` is a failure with Shopify's reply kept; a `401` names a token the store did not accept.

## The version

Shopify releases a version each quarter and supports each for at least 12 months. The supported versions, and which is latest stable, are in the table on <https://shopify.dev/docs/api/usage/versioning>, which the box reads itself (`curl`); on 2026-12-07 it named `2026-10` latest stable. A request naming a version Shopify no longer serves is answered by the oldest version it still serves, and every reply's `X-Shopify-API-Version` header (in `--json`, `http_headers`) names the version that answered.

## Reading much

- Each query's page in Shopify's reference (`https://shopify.dev/docs/api/admin-graphql/latest/queries/<name>`, an object's connection on its object's page) lists the filters its `query` argument takes and its sort keys; a filter one connection takes another may not.

- A connection pages with `first`/`after` (or `last`/`before`), at most 250 nodes a page, and `pageInfo { hasNextPage endCursor }`. One connection reaches at most 25,000 objects: past that, split by a filter such as date windows on `query`, or export in bulk.
- A bulk export is one `bulkOperationRunQuery` mutation, polled until `COMPLETED`, then a JSONL file at its `url`. Its steps, limits and the owner's switch: [references/admin-graphql.md](references/admin-graphql.md).

## What a reply is

A reply is the store as it stood when Shopify answered: an order's totals, a payout's status and an inventory quantity can change after it, and the reply does not say for how long it holds.

## What was granted

The token carries what the owner ticked when they installed the store's app; nothing is narrowed. `GET /admin/oauth/access_scopes.json` (no version in the path) answers `{"access_scopes":[{"handle":…}]}`, and `query { currentAppInstallation { accessScopes { handle } } }` answers the same through GraphQL. The door checks the seller's fields with that `GET` when they are saved.

Orders and which of their totals is which, money fields, Shopify Payments, inventory, bulk steps and what is not established: [references/admin-graphql.md](references/admin-graphql.md).
