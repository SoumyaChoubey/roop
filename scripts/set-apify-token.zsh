#!/bin/zsh
# Saves your Apify API token into .env without showing it on screen or putting it in shell history.
cd "${0:A:h}/.." || exit 1
print -n "Paste your Apify API token (it won't show as you paste), then press Enter: "
read -rs token
print
if [[ "$token" != apify_api_* ]]; then
  print "That doesn't look like an Apify API token (it should start with apify_api_). Nothing was saved."
  unset token
  exit 1
fi
sed -i '' "s|^APIFY_TOKEN=.*|APIFY_TOKEN=$token|" .env
chmod 600 .env
unset token
print "Saved. You can close this tab."
