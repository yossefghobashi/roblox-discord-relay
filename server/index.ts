import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

const DISCORD_WEBHOOK = process.env.DISCORD_WEBHOOK_URL;

app.post("/relay", async (req, res) => {
  const { username, message } = req.body;

  if (!DISCORD_WEBHOOK) {
    return res.status(500).json({ error: "Discord webhook URL not configured" });
  }

  await fetch(DISCORD_WEBHOOK, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: `**${username}:** ${message}`
    })
  });

  res.sendStatus(200);
});

app.listen(5000, () => console.log("Relay running on port 5000"));
