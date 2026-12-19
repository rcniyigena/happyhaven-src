# Happy Haven on AWS Lightsail

The website is already reachable at the Lightsail public IP. Keep the existing domain unchanged until the checks below pass.

## What stays on Lovable Cloud

AWS runs the website server. Lovable Cloud still stores staff accounts, page text, services, gallery, Herald and newsletter subscribers. The website reads only public content using its publishable settings; staff writes still require their accounts and editor permissions. No private database key needs to be copied to AWS.

The AI assistant uses a signed connection to the same site's published FAQ service. It accepts only Happy Haven conversation messages, loads the latest saved website content, and uses a fixed model and instructions. Do not try to export LOVABLE_API_KEY: it is managed by Lovable. AI usage continues to bill this workspace, and the published Lovable site must stay online.

Existing media and staff uploads can load from https://happyhaven.lovable.app. Welcome emails still need sender-domain setup; changing hosting does not enable them.

## 1. Publish the updated Lovable site

Publish the current version before changing AWS. This makes the new `/api/public/faq` and media handling available. `FAQ_PROXY_SECRET` is already saved in Lovable's Project Settings → Secrets. AWS must use the identical value you saved through the secure form. Do not paste it into chat or commit it to GitHub. If you did not keep it, replace it securely in Project Settings → Secrets, keep your new value privately, and publish again.

## 2. Update the code on Lightsail

Use the instance's Connect using SSH terminal. In your existing website folder:

```bash
cd ~/happyhaven-src
git pull --ff-only
sudo docker build -t happyhaven:updated .
```

Your GitHub repository must contain these latest changes before pulling. If the pull reports local changes or diverged history, stop and inspect that message rather than force-overwriting files. The build finishes before replacing the running website, so a failed build leaves the old container running.

## 3. Save the connection privately on Lightsail

Paste this block into the SSH terminal. At the prompt, enter the same FAQ shared secret you saved in Lovable; characters are hidden. This writes outside the source folder and does not put the secret into shell history.

```bash
umask 077
read -r -s -p 'Enter the saved FAQ shared secret: ' FAQ_SECRET
printf '\n'
if [ -n "$FAQ_SECRET" ]; then
  printf '%s\n' \
    'FAQ_PROXY_URL=https://happyhaven.lovable.app/api/public/faq' \
    "FAQ_PROXY_SECRET=$FAQ_SECRET" \
    'SITE_MEDIA_ORIGIN=https://happyhaven.lovable.app' \
    > "$HOME/happyhaven-runtime.env"
else
  printf 'No secret entered; the environment file was not changed.\n'
fi
unset FAQ_SECRET
```

Do not print or share that environment file. It should have permissions 600.

## 4. Replace the running container

After a successful build and saving the environment file:

```bash
sudo docker rm -f happyhaven
sudo docker run -d --name happyhaven --restart unless-stopped \
  -p 80:8080 --env-file "$HOME/happyhaven-runtime.env" happyhaven:updated
sudo docker ps --filter name=happyhaven
```

Open `http://56.228.19.114/` (the public IPv4 address you provided). Confirm it is attached as a static IP before using it for DNS. Use the public IP, not a private address beginning `172.26`. HTTP (80) must be allowed in the Lightsail firewall. This replacement briefly interrupts the website.

## 5. Verify before changing your domain

- Open Home, Our Programs, Gallery and Our Herald; check styling, photos and PDFs.
- Ask the assistant “What are your office hours?” It should answer, not show the fallback apology.
- Sign in at https://happyhaven.lovable.app/admin with your staff account. Change a small detail, then refresh AWS and ask the assistant about it. Restore the detail afterward if it was only a test.
- Upload a gallery photo and check it opens on AWS. Private storage remains private; files are delivered through the website's media link.
- Staff sign-in directly on AWS should be checked after HTTPS is configured. Do not enter staff credentials through plain HTTP. Any confirmation/reset redirect URLs needed for the final domain must be added in Lovable Cloud authentication settings.
- Newsletter consent/sign-up and welcome email delivery are separate checks. Do not assume welcome emails send until the sender setup is finished.

For server problems, inspect locally:

```bash
sudo docker logs --tail 80 happyhaven
```

Review logs for private information before sharing them. A 401 assistant connection usually means the two shared secrets differ, or the new Lovable version has not been published.

## 6. Domain and HTTPS — only after verification

First open the Lightsail instance's Networking tab. A blue pushpin beside its public IP indicates it is static. If there is no pushpin, use Lightsail's main Networking page → Create static IP, choose the same region, select your instance and create/attach it. This may give you a different public IP: use the new address for testing and DNS. [AWS instructions](https://docs.aws.amazon.com/lightsail/latest/userguide/lightsail-create-static-ip.html)

At the provider managing DNS for happyhaven.info, point the website's root A record to the attached static address, and point www to the root hostname (or use an A record to the same static address). Preserve email MX and email-related TXT records. Do not assume the DNS provider is Route 53.

Configure HTTPS with a reverse proxy and certificate before staff use the AWS portal. Keep HTTP 80 for redirects/certificate verification and allow HTTPS 443. This still needs the actual static public IP and the DNS provider's current records; no DNS changes have been made by this project.

## Other hosting options

The same Docker image can run in App Runner/ECS. Configure FAQ_PROXY_URL, FAQ_PROXY_SECRET and SITE_MEDIA_ORIGIN as runtime settings there, not LOVABLE_API_KEY. A static S3 upload does not run this server and is not equivalent to the full dynamic website.

## Credits and costs

Check AWS Billing for your account's credit balance, expiry and the selected Lightsail bundle price. AWS credits do not pay this workspace's Lovable Cloud or AI usage. Keeping AWS online does not remove its dependency on Lovable Cloud in this setup.

## Verification status

The preview assistant answered the office-hours question successfully in a browser, and an unsigned FAQ request returned 401. Five regression tests passed, covering caller verification, rejection of caller-supplied model/system settings, fresh staff context on each question, a signed FAQ response and public content loading without a private key. The content tests use simulated rows, not a real staff dashboard save.

The Cloud public-content function exists and grants anonymous execution only for its page-text result. The latest project typecheck passed. This environment could not reach 56.228.19.114 by HTTP and cannot access your Lightsail terminal or DNS account; that does not establish a problem with your server. AWS deployment, real dashboard saves and uploaded-file delivery still need checking after you update the container.
