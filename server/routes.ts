import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { relayMessageSchema } from "@shared/schema";
import { z } from "zod";

const TRANSLATE_API = "https://libretranslate.de/translate"; // free public API

export async function registerRoutes(app: Express): Promise<Server> {
  
  // POST /api/relay - Send message to Discord webhook
  app.post("/api/relay", async (req, res) => {
    try {
      // Validate request body
      const { username, message } = relayMessageSchema.parse(req.body);

      // Get Discord webhook URL from environment
      const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
      if (!webhookUrl) {
        return res.status(500).json({ 
          success: false,
          message: "Discord webhook URL not configured" 
        });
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

      // Format message for Discord with translation
      const discordContent = message === translated 
        ? `**${username}:** ${message}`
        : `**${username}:** ${message}\n*(Translated: ${translated})*`;

      const discordPayload = {
        content: discordContent,
        avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=6366f1&color=fff`
      };

      // Send to Discord webhook
      const discordResponse = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(discordPayload),
      });

      let messageStatus = "delivered";
      if (!discordResponse.ok) {
        messageStatus = "failed";
        console.error("Discord webhook failed:", discordResponse.statusText);
      }

      // Store message in our storage
      const storedMessage = await storage.createMessage({
        username,
        content: message,
      });

      // Update status based on Discord response
      await storage.updateMessageStatus(storedMessage.id, messageStatus);

      if (!discordResponse.ok) {
        return res.status(500).json({ 
          success: false,
          message: "Failed to send message to Discord",
          timestamp: new Date().toISOString()
        });
      }

      res.json({ 
        success: true,
        message: "Message sent successfully",
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          success: false,
          message: "Invalid request data",
          errors: error.errors
        });
      }

      console.error("Relay endpoint error:", error);
      res.status(500).json({ 
        success: false,
        message: "Internal server error" 
      });
    }
  });

  // GET /api/messages - Get recent messages
  app.get("/api/messages", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const messages = await storage.getRecentMessages(limit);
      res.json(messages);
    } catch (error) {
      console.error("Get messages error:", error);
      res.status(500).json({ 
        success: false,
        message: "Failed to fetch messages" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
