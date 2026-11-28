# Ahmed El Araby · Selected work

A portfolio landing page for [@ahmedcreative_](https://www.instagram.com/ahmedcreative_/), built with HTML, CSS and JavaScript and hosted on Cloudflare Workers Static Assets.

**[Open the live portfolio](https://ahmedcreative-portfolio.sabkhaled.workers.dev)**

See [the research and credit notes](RESEARCH.md) for the film credits, published photography and [RawTake](https://rawtake.app/), the Mac app from Ahmed’s studio.

## Run it locally

From the repository root, install the locked dependencies, build the gallery, and start the local preview.

```sh
npm ci
npm run build
npm run dev
```

Open the local address printed in the terminal. The project pins Wrangler to version 4.151.0.

## Update the work

Edit `public/films.json` to add or change a gallery entry. Copy an existing entry to keep the field names consistent, then update the title, source and media references. Run `npm run build` to regenerate the gallery and check the entry in the local preview.

The page is in `public/index.html`, the shared layout and cover styles are in `public/style.css`, and interactions are in `public/app.js`. The film grid uses `public/archive.css`. RawTake, publications, contact and the film player use `public/details.css`. The gallery builder is `scripts/build.mjs`. Keep verified credits with the work and use media cleared for website publication.

## Update photography

The `#photography` section in `public/index.html` contains the original Instagram carousels and a TRAVEL INSIDE article embed. The set buttons are matched to figures by their `data-photo-choice` and `data-photo-set` values. Keep the source link and coauthor credit with each set. Responsive layout lives in `public/photography.css`; `public/app.js` handles set selection and Instagram's frame-height messages.

## Publish

On a new machine, run `npx wrangler login` and use `npx wrangler whoami` to check the destination account. Build and deploy from the repository root.

```sh
npm run build
npm run deploy
```

Open the deployment URL printed by Wrangler and check a film and its source link. To publish automatically on future pushes, open the existing Worker in Cloudflare, go to **Settings → Builds**, and connect this GitHub repository. Select the production branch, set the build command to `npm run build` and the deploy command to `npx wrangler deploy`. [Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)

## Connect ahmedelaraby.com

At handoff, GoDaddy is the registrar, the domain points to a Hostinger default page, and Hostinger handles incoming mail. The domain administrator can connect the site in these steps.

1. Export the current DNS records from the DNS host. Add `ahmedelaraby.com` as a zone in the Cloudflare account that hosts the Worker. Compare the imported records with the export, including any MX, SPF, DKIM, DMARC and verification records.
2. At GoDaddy, switch the domain to the nameservers Cloudflare assigns. Wait until Cloudflare shows the zone as **Active**. Check that the public mail records still match the export and send a test message from an external address.
3. In the Worker's **Settings → Domains & Routes**, add `ahmedelaraby.com` and `www.ahmedelaraby.com` as custom domains. Replace the old Hostinger web records for those two names if Cloudflare reports a conflict. Check both HTTPS addresses once their certificates are active. [Cloudflare custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
