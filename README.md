# touchgrass.fm

Stop touching your phone. Start touching grass.

[touchgrass.fm](https://touchgrass.fm) is a simple web app that helps you use your phone less and be present in the moment. Press start, put your phone down, and a timer tracks your intentional time away from the screen. Navigate away and the timer stops.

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

## Author

Built by [@earthtojake](https://earthtojake.com).

## License

[MIT](LICENSE) © Thompson Labs LLC
