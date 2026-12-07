Connect your Shopify store to cx so it can read the store's orders, refunds, Shopify Payments payouts, products and inventory at each location. The steps below grant reads only; a write scope you add lets cx change what that scope covers. It connects through the Admin API, Shopify's official interface, with an app made for the store in Shopify.

Some things you can ask:

- How many orders did my Shopify store take last month, and for how much?
- Which Shopify Payments payouts reached my bank account last week, and for how much?
- How much of each product is left at each location?

## Connecting your store

The person step 1 names makes an app for the store in Shopify's Dev Dashboard, then enters the store's myshopify.com URL and the app's Client ID and Client secret in the Shopify plugin's settings in ComChatX.

1. You need a Shopify user with app development permissions in the organisation the store belongs to. The app and the store must belong to the same organisation; owning a store, or having an app installed on it, does not place it in your organisation. ([Create apps using the Dev Dashboard](https://shopify.dev/docs/apps/build/dev-dashboard/create-apps-using-dev-dashboard), requirements; [client credentials grant](https://shopify.dev/docs/apps/build/authentication-authorization/client-credentials-grant))
2. On desktop, in the store's admin, click the store name, then **View Dev Dashboard**. ([Dev Dashboard](https://shopify.dev/docs/apps/build/dev-dashboard))
3. On **Apps**, select **Create app**, then **Start from Dev Dashboard**. Name the app, then select **Create**. ([Create apps using the Dev Dashboard](https://shopify.dev/docs/apps/build/dev-dashboard/create-apps-using-dev-dashboard), step 1)
4. On the app's **Versions** page, create a version, fill it in as below, then release it. (Same page, step 2)
   - **App URL**: this app is not embedded in the Shopify admin, so enter the address Shopify gives, `https://shopify.dev/apps/default-app-home`.
   - **Allowed redirection URL(s)**: leave it empty.
   - **Webhooks API version**: typically the newest version.
   - **Scopes**: tick these.
     - `read_orders` and `read_all_orders`. `read_all_orders` reaches orders older than 60 days when declared beside `read_orders` or `write_orders`; here its companion is `read_orders`. It needs no Shopify approval for an app made in the Dev Dashboard under the store's own organisation. ([Access scopes](https://shopify.dev/docs/api/usage/access-scopes), orders permissions)
     - `read_shopify_payments_accounts` and `read_shopify_payments_payouts`
     - `read_products`, `read_inventory` and `read_locations`

   cx uses every scope you grant, a write scope too: it reads and changes what the scopes allow.
5. Optional, for large exports: in the app's **Settings**, under **Access requests**, enable bulk queries; Shopify grants it at once. An app that has started no bulk query for 31 days must have it enabled again. ([Bulk operations](https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries))
6. Open the app and select **Install app** on the **Installs** card. In the new tab, choose the store, then select **Install**, approving the scopes. ([Create apps using the Dev Dashboard](https://shopify.dev/docs/apps/build/dev-dashboard/create-apps-using-dev-dashboard), step 3; [access scopes](https://shopify.dev/docs/api/usage/access-scopes))
7. In the app's **Settings**, copy the **Client ID** and the **Client secret**. (Same page, step 4)
8. The store's myshopify.com URL is on the **Domains** page of the store's admin. It is neither the store's own domain nor an `admin.shopify.com` address. ([Domains](https://help.shopify.com/en/manual/domains))
9. In ComChatX, open the Shopify plugin's settings, enter the myshopify.com URL, `https://<name>.myshopify.com`, the Client ID and the Client secret, then save. cx checks them with Shopify at once.

To add a scope later, release a new version of the app with it, then approve the change in the store's admin. The Client ID never changes. ComChatX does not show a saved Client secret again; the app's **Settings** in the Dev Dashboard still shows it, and Shopify's credentials page describes rotating it. ([Client credentials grant](https://shopify.dev/docs/apps/build/authentication-authorization/client-credentials-grant); [manage credentials](https://shopify.dev/docs/apps/build/authentication-authorization/manage-credentials))

## What it costs

Nothing from ComChatX. Shopify limits how much the store's app can read and write each second, by the store's plan.

## What it needs

Someone with app development permissions in the store's Shopify organisation creates an app for the store and gives its myshopify.com URL, Client ID and Client secret. These stay with ComChatX and are never given to cx.
