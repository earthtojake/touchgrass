# touchgrass

Stop touching your phone. Start touching grass.

[touchgrass](https://touchgrass.earthtojake.com) is a simple web app that helps you use your phone less and be present in the moment. Press start, put your phone down, and a timer tracks your intentional time away from the screen. Navigate away and the timer stops.

## How it works

- Press **Start** to enter the focus screen and begin a session.
- The focus screen uses the WakeLock API to keep the device awake, dims the screen to save battery, and ignores touch input.
- Switching tabs or apps ends the session — the goal is to stay off your phone.
- Sessions count toward a weekly goal (resets Monday at midnight). All data is stored locally in your browser.

## Development

This is a [Next.js](https://nextjs.org) app using React 19, Tailwind CSS 4, and Radix UI.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Other scripts

```bash
pnpm build           # production build
pnpm lint            # eslint
pnpm export-preview  # regenerate the social preview image (requires dev server running)
```

## Deploy

The app is a static export (`output: "export"` in `next.config.ts`, written to `out/`) served by a
Cloudflare Worker (`touchgrass`) at [touchgrass.earthtojake.com](https://touchgrass.earthtojake.com).
`wrangler.jsonc` holds the config, including the custom domain, and `public/_headers` sets response headers.

Pushes to `main` deploy automatically: the Worker is connected to this repository through
Cloudflare Workers Builds. Other branches and pull requests get a Preview deployment.
To deploy by hand:

```bash
pnpm run deploy   # next build && wrangler deploy (plain `pnpm deploy` is a pnpm built-in)
```

Wrangler reads `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from the environment
(or uses `wrangler login`).

## Author

Built by [@earthtojake](https://earthtojake.com).

## License

[MIT](LICENSE) © Thompson Labs LLC
