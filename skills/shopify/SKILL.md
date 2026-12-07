---
name: shopify
description: The seller's own Shopify store through Shopify's Admin GraphQL API — orders, refunds, transactions, Shopify Payments payouts and balance transactions, products, inventory by location, customers and the other objects the store's app was granted, read and changed through `cx raw`, a page at a time or as a bulk export. The `cx raw` command comes from cx-sources, which installs with this plugin.
---

Shopify is an open door through `cx raw`, the command of cx-sources. The door carries a request's method, path, query, headers and body to the store address the seller saved, less the requests it refuses (below), attaches an Admin API token, and lands Shopify's reply as Shopify gave it, up to the reply bound. The platform charges nothing for it. If Shopify is off, the seller turns its plugin on in Plugins.

```sh
: "${version:?set version to an API version from the Shopify versioning table, as version=YYYY-MM}"
cat > /tmp/q.json <<'JSON'
{"query":"query($q:String){orders(first:100,query:$q,sortKey:CREATED_AT){nodes{id name createdAt currentTotalPriceSet{shopMoney{amount currencyCode}}} pageInfo{hasNextPage endCursor}}}","variables":{"q":"created_at:>='2026-11-01T00:00:00Z' created_at:<'2026-12-01T00:00:00Z'"}}
JSON
cx raw shopify --origin field:store --method POST --path "/admin/api/$version/graphql.json" --header content-type=application/json --body /tmp/q.json
```

Shopify's reference: <https://shopify.dev/docs/api/admin-graphql>.

## The door

- Every request names `--origin field:store`, the door's name for the store address the seller saved (`https://<name>.myshopify.com`); it is not an address, and the door sends only there. A request naming an address, or no origin, is refused.
- Admin GraphQL is one path, `POST /admin/api/<version>/graphql.json`, with a JSON body `{"query": …, "variables": …}` from a file (`--body`). The caller names the version in the path; the door names none.
- The door carries a mutation Shopify authorises as it carries a query, the mutation that starts a bulk read among them. What a call may read or change is the scopes granted to this installation of the store's app.
- The platform holds the seller's three saved fields: the store address, the app's Client ID and its Client secret. The box holds none. On every call the door trades the pair at the store for a token and attaches it as `X-Shopify-Access-Token`; no token is kept. A request naming that header is refused. The plugin's Settings never shows a saved secret again; the app's Settings in Shopify's Dev Dashboard still shows it.
- A trade Shopify refuses ends the call before the request is sent: the receipt says `client-credentials trade, HTTP <status>` with Shopify's words. A store address that is not a `myshopify.com` address is refused before anything is sent, in the door's sentence.
- A `GET` or `HEAD` with a body, `TRACE`, `CONNECT` and `TRACK` are not sent. No redirect is followed, and the door retries nothing.
- One reply is kept up to 16 MiB. A call the store answered with a failure lands the store's reply, if one came, within that bound; a refused trade sends no request. A bulk export's file is not a reply of the door's: the box downloads it itself.

## What Shopify answers

- Many errors come inside a `200`. A reply's body can hold `data`, `errors[]`, or both, and an error may carry a code in `extensions.code`; a `200` does not mean every field answered, and a field that failed can read `null` in `data`. The codes Shopify's page lists, in its words: `ACCESS_DENIED`, "the client doesn't have correct authentication credentials"; `THROTTLED`, "the client has exceeded the rate limit"; `SHOP_INACTIVE`; `INTERNAL_SERVER_ERROR`. Others may appear, `MAX_COST_EXCEEDED` among them.
- Protected customer data: a missing scope answers `ACCESS_DENIED`; a type the app is not approved for answers a `200` with an error; a field the app is not approved for is redacted (<https://shopify.dev/docs/apps/launch/protected-customer-data>).
- A reply may carry `extensions.cost`: `requestedQueryCost`, `actualQueryCost` and `throttleStatus` (`maximumAvailable`, `currentlyAvailable`, `restoreRate`). The limit is per app and store. How a cost is computed, a query's maximum cost and each plan's restore rate are on <https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits>.
- A status outside `2xx` is a failure with Shopify's reply kept; Shopify's page names `402`, `403`, `423` and `5xx` among them.

## The version

Shopify releases a version each quarter and supports each stable version for at least 12 months. The supported versions are in the table on <https://shopify.dev/docs/api/usage/versioning>. A request naming a version Shopify no longer serves is answered by the oldest stable version it still serves, and the reply's `X-Shopify-API-Version` header (in `--json`, at `paths[].http_headers`, in any letter case) names the version that answered.

## Reading much

- A connection pages forward with `first`/`after` and `pageInfo { hasNextPage endCursor }`, or back with `last`/`before` and `pageInfo { hasPreviousPage startCursor }`, at most 250 nodes a page. One connection reaches at most 25,000 objects, and a count above that answers 25,001.
- A connection's `query` takes the filters its page lists; a field it does not list is ignored, and every row is returned (<https://shopify.dev/docs/api/usage/search-syntax>).
- A bulk export is one `bulkOperationRunQuery` mutation, whose `userErrors` hold Shopify's validation errors for the supplied query (a top-level `errors[]` can still come), then polls of its status. `COMPLETED` gives a `url`, null where the query found nothing; `FAILED` may give a `partialDataUrl`, part of the export only; `CANCELED` ends it; `EXPIRED` means the result's address has expired. A bulk query has rules of its own. Steps, rules and the owner's switch: [references/admin-graphql.md](references/admin-graphql.md).

## What was granted

The token carries the scopes granted to this installation of the store's app. `GET /admin/oauth/access_scopes.json` (no version in the path) answers `{"access_scopes":[{"handle":…}]}`, and `query { currentAppInstallation { accessScopes { handle } } }` answers them through GraphQL. The door checks the seller's fields with that `GET` when they are saved; its pass shows the grant, not that a given object or field can be read.

A reply is what Shopify answered at that call: an order's totals, a payout's status and an inventory quantity can change after it.

Orders, refunds and returns, money fields, Shopify Payments, inventory, bulk steps and what is not established: [references/admin-graphql.md](references/admin-graphql.md).
