# GramLeekBot

The Supabase function `gramleek-bot` answers Telegram POSTs directly. It does not store messages or wallet queries. Commands include /start, /play, /cafe, /stickers, /leek and /scan followed by a jetton master address. Run tests with `node bot/check.cjs`.

## Connect once
1. Add GRAMLEEK_BOT_TOKEN as an Edge Functions secret in the GramLeek project. Use the existing @GramLeekBot BotFather token. Never add it to Git or browser code.
2. Check that the existing bot can switch to webhook delivery. Stop any previous polling worker first. The endpoint refuses to replace a different webhook.
3. Run this in a private local Bash terminal with shell tracing off. Credentials stay out of shell history and curl arguments.

```bash
read -rsp 'Bot token: ' token
printf '\n'
printf 'x-activation-key: %s\n' "$token" | curl --fail-with-body --header @- --request POST https://iicdizirejrnxwcuncff.supabase.co/functions/v1/gramleek-bot/activate
unset token
```

Expect Connected, then test /start and /leek in Telegram. The endpoint checks getMe for GramLeekBot. Set the Main Mini App in BotFather to https://gramleek.xyz/ if desired. Rotating the secret requires running activation again.
