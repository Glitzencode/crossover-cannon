# The Archive at the Edge of the Scribbylinth

A crossover collaborative world-building app for Echoes of History × Scribbylinth.

## Deploy to Railway in ~5 minutes

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/YOUR_USERNAME/scribbylinth.git
git push -u origin main
```

### 2. Create Railway project

1. Go to railway.app → New Project → Deploy from GitHub repo
2. Select this repo
3. Railway will auto-detect nixpacks.toml

### 3. Add Postgres

In Railway: New → Database → PostgreSQL
- Railway will auto-inject DATABASE_URL into your service

### 4. Set environment variables

In your Railway service → Variables:
```
JWT_SECRET=make-this-long-and-random
NODE_ENV=production
```

### 5. Deploy

Railway deploys automatically on push. First deploy takes ~2 min.

---

## Local development

```bash
npm install
npm install --workspace=client
npm install --workspace=server

# Copy env
cp .env.example .env
# Fill in your local DATABASE_URL

# Run both servers
npm run dev
```

## How multi-device works

- Player creates session → gets 6-char invite code
- Other players join with code + their name
- **Same name = same seat** — rejoining from a new device with the same name restores the existing party member record (no duplicate seats)
- All world state (agreements, pockets, figures, disputes, chat) is stored in Postgres and shared in real time
- Personal notes and limits are stored per-device (device token in JWT)

## Screens

- **Circle** — party members, invite code, canon bridge lore
- **World** — agreements / pockets / echo figures / disputes + export
- **Party Chat** — shared real-time chat (polls every 3s)
- **My Scroll** — private notes + personal limits (X-Card system)
