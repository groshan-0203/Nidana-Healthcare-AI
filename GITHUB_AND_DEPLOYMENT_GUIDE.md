# GitHub Push and Prototype Deployment Guide

## Option 1 — Push with GitHub CLI

Install GitHub CLI and log in:

```bash
gh auth login
```

From inside this project folder:

```bash
git init
git add .
git commit -m "Build Nidana.AI hackathon prototype"
gh repo create nidana-ai --public --source=. --remote=origin --push
```

Your GitHub repo will be:

```text
https://github.com/YOUR_USERNAME/nidana-ai
```

## Option 2 — Push manually without GitHub CLI

1. Go to GitHub.
2. Create a new public repository called `nidana-ai`.
3. Do not add README/license from GitHub because this folder already has files.
4. In terminal, run:

```bash
git init
git add .
git commit -m "Build Nidana.AI hackathon prototype"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/nidana-ai.git
git push -u origin main
```

## Deploy on GitHub Pages

1. Open your GitHub repo.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose branch `main` and folder `/root`.
5. Click **Save**.
6. Use the URL shown by GitHub Pages.

Expected format:

```text
https://YOUR_USERNAME.github.io/nidana-ai/
```

## Deploy on Netlify quickly

1. Go to Netlify Drop.
2. Drag and drop the project folder or zip.
3. Copy the live site URL.
4. Rename the site to `nidana-ai-command-center` if available.

Expected format:

```text
https://nidana-ai-command-center.netlify.app/
```

## Final hackathon form entries

GitHub repo:

```text
https://github.com/YOUR_USERNAME/nidana-ai
```

Working prototype:

```text
https://YOUR_USERNAME.github.io/nidana-ai/
```

or your Netlify URL.
