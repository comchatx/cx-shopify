REPLACE: what cx gets done with the plugin, then the data and how far it reaches. WRITING-A-PACKAGE.md, "Shipping it", gives this README's order, and the copy page it names gives its words.

Some things you can ask:

- REPLACE
- REPLACE
- REPLACE

## Connecting your store

The store's owner makes an app for the store in Shopify's Dev Dashboard and gives cx its address, Client ID and Client secret. These steps are written from Shopify's pages, each named after its step; none was seen on a real screen.

1. Open the Dev Dashboard of the organisation the store belongs to: in the store's admin, click the store name, then **View Dev Dashboard**. The app and the store must belong to the same Shopify organisation. ([Dev Dashboard](https://shopify.dev/docs/apps/build/dev-dashboard); [client credentials grant](https://shopify.dev/docs/apps/build/authentication-authorization/client-credentials-grant))
2. On **Apps**, select **Create app**, then **Start from Dev Dashboard**. Name the app, then select **Create**. ([Create apps using the Dev Dashboard](https://shopify.dev/docs/apps/build/dev-dashboard/create-apps-using-dev-dashboard), step 1)
3. On the app's **Versions** page, leave **Allowed redirection URL(s)** empty, tick the scopes below under **Scopes**, then select **Release**. (Same page, step 2)
   - `read_orders` and `read_all_orders` (orders older than 60 days need the second)
   - `read_shopify_payments_accounts` and `read_shopify_payments_payouts`
   - `read_products`, `read_inventory` and `read_locations`

   Any other read scope you tick is read too. A scope Shopify must approve can be ticked once Shopify approves it.
4. For month-sized exports, optional: in the app's **Settings**, under **Access requests**, enable bulk queries; Shopify grants it at once. An app that has run no bulk query for 31 days must have it enabled again. ([Bulk operations](https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries))
5. Open the app and select **Install app** on the **Installs** card. In the new tab, choose the store and select **Install**. ([Create apps using the Dev Dashboard](https://shopify.dev/docs/apps/build/dev-dashboard/create-apps-using-dev-dashboard), step 3)
6. In the app's **Settings**, copy the **Client ID** and the **Client secret**. (Same page, step 4)
7. In ComChatX, open the Shopify plugin's settings and enter the store's address, `https://<name>.myshopify.com` (not the store's own domain), the Client ID and the Client secret, then save. cx checks them with Shopify at once. No Shopify page read names where the owner sees the `myshopify.com` address.

To add a scope later, release a new version of the app with it, then approve the change in the store's admin; the Client ID does not change. ([Client credentials grant](https://shopify.dev/docs/apps/build/authentication-authorization/client-credentials-grant); [manage credentials](https://shopify.dev/docs/apps/build/authentication-authorization/manage-credentials))

## What it costs

REPLACE

## What it needs

REPLACE
