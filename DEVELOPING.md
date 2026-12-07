# Developing cx-shopify

A [pi](https://pi.dev) package that lets cx read the seller's own Shopify store from a [ComChatX](https://comchatx.com) box. Install it in your own pi with `pi install npm:@comchatx/cx-shopify`.

## How it is built

- **One skill, `skills/shopify/SKILL.md`, with one reference, `references/admin-graphql.md`, and no extension.** It tells cx how to send Admin GraphQL requests through cx-sources' open door, `cx raw shopify --origin field:store …`: the door, what Shopify answers inside a `200`, the cost and throttle fields, where the API versions are read, paging, bulk exports, the order, payment and inventory objects, and what was not established without a real store.
- **It holds no key.** The box holds none either: the gate half, `src/source-packages/cx-shopify/` in ComChatX, trades the seller's saved Client ID and secret at the store for a token on every call, outside the box.
- **`dependencies` names `cx-sources`**, which installs with it and gives cx the `cx raw` door. The layout of `package.json` and its `comchatx` field follows `@comchatx/cx-s3-storage`; the skill's form and its one reference follow `cx-amazon-sp-api`.
- **The `comchatx` field** carries the card's words, the skill's line, the mark and the data source, `source`: its name, `shopify`, a help link, and the label of each of the three fields the Settings form asks for (`store`, `client_id`, `client_secret`), in both languages.

## The owner's steps

The README's "Connecting your store" is written from Shopify's pages, each named after its step. None of it was seen on a real screen: the Dev Dashboard's labels, the install prompt's wording and where the admin's Domains page sits are as Shopify's pages give them, and a store walk settles them. What was not established without a store is listed at the end of `skills/shopify/references/admin-graphql.md`.

## Tests

`npm run typecheck` and `npm test`. `test/package.test.ts`: the pinned pi lists the skill and the templates the `comchatx` field names, each template in Chinese there and sending its own description; the package ships its skill, its templates, its READMEs and its licence, and nothing else; the source and its three fields, each labelled in both languages; the one skill the gate's manifest names, and READMEs with no title. `test/template.test.ts` fails until no placeholder of the template is left.

## Release

`.github/workflows/release.yml` publishes each version on a `v<version>` tag on `main`, by npm trusted publishing with provenance, once this repository is the package's trusted publisher on npm. WRITING-A-PACKAGE.md, "Shipping it", gives the steps of the first release.
