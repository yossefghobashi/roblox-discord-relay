import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

const DISCORD_WEBHOOK = process.env.DISCORD_WEBHOOK_URL;
const TRANSLATE_API = "https://libretranslate.de/translate"; // free public API

app.post("/relay", async (req, res) => {
  const { username, message } = req.body;

  if (!DISCORD_WEBHOOK) {
    return res.status(500).json({ error: "Discord webhook URL not configured" });
  }

  // Translate to English (you can change "en" to another target language)
  let translated = message;
  try {
    const response = await fetch(TRANSLATE_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: message,
        source: "auto",  // auto-detect language
        target: "en"
      })
    });

    if (response.ok) {
      const data = await response.json() as any;
      if (data?.translatedText) {
        translated = data.translatedText;
      }
    } else {
      console.error("Translation API returned status:", response.status);
    }
  } catch (err) {
    console.error("Translation error:", err);
    // If translation fails, just use the original message
  }

  // Send to Discord
  await fetch(DISCORD_WEBHOOK, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: `**${username}:** ${message}\n*(Translated: ${translated})*`
    })
  });

  res.sendStatus(200);
});

app.listen(5000, () => console.log("Relay running on port 5000"));
