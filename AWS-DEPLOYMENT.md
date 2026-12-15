# Hosting Happy Haven on AWS

The site is a Node server (pages, welcome video, newsletter sign-up, AI assistant), so it
needs an AWS service that runs a container. This folder's `Dockerfile` builds it.

## What you need before starting

1. **An AWS account** — https://portal.aws.amazon.com/bih/signup (email, phone, card for
   identity verification; the Free Tier covers a small site for 12 months).
2. **AWS CLI v2** on your computer — https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html
3. **Docker Desktop** — https://docs.docker.com/desktop/
4. **An access key** for pushing the image: AWS Console → search *IAM* → *Users* → your user
   → *Security credentials* → *Create access key* (use "Third-party service"), then
   `aws configure` and paste the key and secret.

## Recommended: App Runner (runs the container for you, no server to patch)

```bash
# 1. Build the image for the right chip type
docker build --platform linux/amd64 -t happyhaven .

# 2. Create the repository (do this once)
aws ecr create-repository --repository-name happyhaven --region us-east-1

# 3. Push the image
export AWS_REGION=us-east-1
aws ecr get-login-password | docker login --username AWS \
  --password-stdin "$(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com"
docker tag happyhaven "$(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com/happyhaven:latest"
docker push "$(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com/happyhaven:latest"

# 4. Start the service (first run; App Runner then serves it 24/7)
aws apprunner create-service --region us-east-1 \
  --service-name happyhaven \
  --source-configuration "{
    \"AuthenticationConfiguration\": {\"AccessRoleArn\": \"arn:aws:iam::$(aws sts get-caller-identity --query Account --output text):role/apprunner-ecr-access-role\"},
    \"ImageRepository\": {
      \"ImageRepositoryType\": \"ECR\",
      \"ImageIdentifier\": \"$(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com/happyhaven:latest\",
      \"ImageConfiguration\": {
        \"PortConfiguration\": {\"FixedPort\": 8080},
        \"RuntimeEnvironmentVariables\": {\"LOVABLE_API_KEY\": \"<paste your key>\"}
      }
    }
  }"
```

If step 4 says the role is missing: AWS Console → *App Runner* → *Create service* → choose
your ECR image → the console offers to create that role for you; do that once, then re-run
step 4 (or just finish in the console).

App Runner gives you a URL like `https://d-xxxx.apprunner-us-east-1.awsapprunner.com`.
Every time you change the site: repeat steps 1 and 3, then
`aws apprunner start-deployment --service-arn <arn>` (or press *Create new deployment* in the console).

### Other AWS options
- **ECS Fargate** — same image, more control, more setup. Use it if you expect real traffic.
- **S3 + CloudFront (static only)** — about $1/month, but the AI assistant falls back to a
  "call us" note because there is no server. Only choose this if you don't want the assistant.

## Cheapest full site: Lightsail (~$5–10/month)

The assistant **does** work here — Lightsail runs the exact same image as App Runner, so the
chat answers as long as `LOVABLE_API_KEY` is set on the server. You just look after the
server yourself (occasional updates) instead of AWS doing it.

1. **Create the server**: Lightsail console → *Create instance* → region near Maine (us-east-1),
   *Linux/Unix* → *OS Only* → **Ubuntu 24.04**. Pick the **$10** plan if you want to build the
   site on the server (the build needs about 2 GB of memory); the **$5** plan is fine if you
   build at home and upload the finished image (step 4b).
2. **Open the web port**: on the instance → *Networking* → *Firewall* → *Add rule* →
   **HTTP (80)**, and add **Custom TCP 8080** if you want to test before switching.
3. **Sign in**: on the instance → *Connect using SSH* (the browser terminal), then install Docker:
   ```bash
   curl -fsSL https://get.docker.com | sudo sh
   sudo usermod -aG docker $USER   # then close and reopen the terminal
   ```
4. **Get the site onto the server** — pick one:
   - **4a. Build there**: `git clone https://github.com/<you>/<repo>.git && cd <repo>`
     then `docker build -t happyhaven .`
   - **4b. Build at home, upload the finished image** (for the $5 plan):
     ```bash
     docker save happyhaven -o happyhaven.tar          # on your computer
     scp happyhaven.tar bitnami@<your-lightsail-ip>:   # upload it
     ssh bitnami@<your-lightsail-ip>
     docker load -i happyhaven.tar                     # on the server
     ```
5. **Run it**, with the assistant's key:
   ```bash
   docker run -d --restart unless-stopped -p 80:8080 \
     -e LOVABLE_API_KEY=<paste your key> happyhaven
   ```
   Open `http://<your-lightsail-ip>/` — the welcome video, the newsletter and the assistant
   should all work.
6. **Your domain**: Lightsail → *Networking* → attach a **static IP** so the address never
   changes, then in Route 53 point `happyhaven.info` and `www` at that IP. HTTPS needs a
   certificate — the easy way is to put CloudFront in front and use an ACM certificate, or
   install certbot on the server.
7. **Updating the site later**: rebuild the image, upload it, then
   `docker rm -f happyhaven && docker run ...` again.

I could not run these steps here (no AWS access from this sandbox), so expect to adjust small
details — tell me where you get stuck and I'll walk you through it.

## Environment variables

| Name | Needed for | Where |
| --- | --- | --- |
| `LOVABLE_API_KEY` | the AI assistant answering questions | runtime (App Runner env var / secret) |
| `PORT` | which port the server listens on | already set to 8080 in the image |
| `VITE_ASSET_ORIGIN` | where photos, PDFs and the video load from | build time (`--build-arg`) |

Without `LOVABLE_API_KEY` everything else still works — the chat just tells visitors to call.

## Photos, PDFs and the welcome video

They are stored on Lovable's media service, and the image is built with
`VITE_ASSET_ORIGIN=https://happyhaven.lovable.app` so the AWS site loads them from there.
That means the AWS site depends on that address staying live.

To be fully independent, copy the files to S3 and point the build at it:

```bash
aws s3 mb s3://happyhaven-media --region us-east-1
# download each file once, then upload with the same path structure
aws s3 sync ./media s3://happyhaven-media/__l5e/assets-v1
aws s3 website s3://happyhaven-media --index-document index.html
# then build with:  --build-arg VITE_ASSET_ORIGIN=https://<your-s3-website-url>
```

## Your domain

In Route 53 (or wherever `happyhaven.info` is managed) point the site at the AWS URL:
- Create an **A** record for `happyhaven.info` and a **CNAME** for `www` to your App Runner
  domain, then add the domain in the App Runner console under *Custom domains* and verify the
  TXT record it shows. HTTPS is set up automatically.
- Until you do this, `happyhaven.info` keeps serving the old WordPress site.

## Checking it works

```bash
curl -I https://<your-apprunner-url>/          # expect 200
curl -s https://<your-apprunner-url>/ | grep -c "134 Main St"   # expect 1 or more
```

Then open the URL in a browser: the welcome video should appear on the first visit, the
newsletter sign-up should save, and the chat assistant should answer.

## Cost, roughly

A small site like this on App Runner is usually **$5–15/month** (it bills while running),
plus S3/CloudFront if you host the media yourself. Lightsail is about **$3.50/month**.
AWS bills monthly by credit card — set a **billing alert** in the Billing console the first day.

## What was checked

The site was built with this exact Docker recipe's steps (`NITRO_PRESET=node_server`, then
`node .output/server/index.mjs`) and driven in a real browser:

- all four pages return 200 with the full stylesheet and no layout overflow
- the welcome video plays (WebM), and the assistant answered a question using `LOVABLE_API_KEY`
- every photo, PDF and video address resolves

Not checked here: the newsletter save. This sandbox cannot reach the database host at all, so
the sign-up could not be submitted — it needs the deployed server to be able to reach
`*.supabase.co` on port 443, which any normal AWS setup allows. Confirm it once on AWS by
subscribing with your own address and checking the subscriber list.
