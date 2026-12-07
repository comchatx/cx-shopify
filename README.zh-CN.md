把你的 Shopify 店铺连到 cx，cx 就能读取店铺的订单、退款、Shopify Payments 打款、商品和各地点的库存。下面的步骤只开读取权限；你另外授予写入权限，cx 也能修改相应的数据。连接用的是 Shopify 的官方接口 Admin API，通过在 Shopify 里为店铺创建的应用。

你可以这样问：

- 我的 Shopify 店铺上个月有多少订单，金额多少？
- 上周 Shopify Payments 打到银行账户的款有哪几笔，各多少？
- 每个商品在各个库存地点还剩多少？

## 连接店铺

店铺所属 Shopify 组织里有应用开发权限的人，在 Shopify 的 Dev Dashboard 里为店铺创建一个应用，再把店铺的 myshopify.com URL、应用的 Client ID 和 Client secret 填进 ComChatX 里 Shopify 插件的设置。

1. 你需要是店铺所属组织里有应用开发权限的 Shopify 用户。应用和店铺必须属于同一个组织：拥有一家店铺，或店铺上装了某个应用，都不代表店铺属于你的组织。（[Create apps using the Dev Dashboard](https://shopify.dev/docs/apps/build/dev-dashboard/create-apps-using-dev-dashboard)，requirements；[client credentials grant](https://shopify.dev/docs/apps/build/authentication-authorization/client-credentials-grant)）
2. 在电脑上打开店铺后台，点击店铺名称，再点击 **View Dev Dashboard**。（[Dev Dashboard](https://shopify.dev/docs/apps/build/dev-dashboard)）
3. 在 **Apps** 页选择 **Create app**，再选择 **Start from Dev Dashboard**。给应用起名，然后选择 **Create**。（[Create apps using the Dev Dashboard](https://shopify.dev/docs/apps/build/dev-dashboard/create-apps-using-dev-dashboard)，第 1 步）
4. 在应用的 **Versions** 页创建一个版本，照下面填好，然后发布。（同一页，第 2 步）
   - **App URL**：这个应用不嵌在 Shopify 后台里，填 Shopify 给的默认地址 `https://shopify.dev/apps/default-app-home`。
   - **Allowed redirection URL(s)**：留空。
   - **Webhooks API version**：一般选最新的版本。
   - **Scopes**：勾选以下权限。
     - `read_orders` 和 `read_all_orders`。`read_all_orders` 能读到 60 天前的订单，要和 `read_orders` 或 `write_orders` 一起勾；这里和它一起的是 `read_orders`。在店铺所属组织的 Dev Dashboard 里创建的应用，勾它不需要 Shopify 审批。（[Access scopes](https://shopify.dev/docs/api/usage/access-scopes)，orders permissions）
     - `read_shopify_payments_accounts` 和 `read_shopify_payments_payouts`
     - `read_products`、`read_inventory` 和 `read_locations`

   你授予的每一项权限 cx 都会用到，写入权限也一样：权限允许读的，cx 会读；允许改的，cx 也会改。
5. 需要导出大量数据时（可选）：在应用的 **Settings** 里，在 **Access requests** 下开启 bulk queries，Shopify 会立即批准。应用连续 31 天没有发起批量查询，就要重新开启。（[Bulk operations](https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries)）
6. 打开应用，在 **Installs** 卡片上选择 **Install app**。在新打开的标签页里选择店铺，再选择 **Install**，同意这些权限。（[Create apps using the Dev Dashboard](https://shopify.dev/docs/apps/build/dev-dashboard/create-apps-using-dev-dashboard)，第 3 步；[access scopes](https://shopify.dev/docs/api/usage/access-scopes)）
7. 在应用的 **Settings** 里，复制 **Client ID** 和 **Client secret**。（同一页，第 4 步）
8. 店铺的 myshopify.com URL 在店铺后台的 **Domains**（域名）页。它不是店铺自己的域名，也不是 `admin.shopify.com` 开头的地址。（[Domains](https://help.shopify.com/en/manual/domains)）
9. 在 ComChatX 里打开 Shopify 插件的设置，填入 myshopify.com URL `https://<name>.myshopify.com`、Client ID 和 Client secret，然后保存。cx 会立即向 Shopify 核对。

之后要加权限：发布一个带新权限的应用版本，再到店铺后台批准这次更改。Client ID 不会变。保存后，ComChatX 不会再显示 Client secret；Dev Dashboard 里应用的 **Settings** 仍能看到它，怎样更换见 Shopify 的凭据页。（[Client credentials grant](https://shopify.dev/docs/apps/build/authentication-authorization/client-credentials-grant)；[manage credentials](https://shopify.dev/docs/apps/build/authentication-authorization/manage-credentials)）

## 费用

ComChatX 不收费。Shopify 按店铺的套餐，限制应用每秒能读写多少数据。

## 需要

店铺所属 Shopify 组织里有应用开发权限的人，为店铺创建一个应用，并提供店铺的 myshopify.com URL，以及应用的 Client ID 和 Client secret。这三项保存在 ComChatX，不会交给 cx。
