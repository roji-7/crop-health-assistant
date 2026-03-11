import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import express from "express";

// Increase JSON body limit for image uploads
const jsonParser = express.json({ limit: "50mb" });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.use(jsonParser);

  // GET /api/analyses
  app.get(api.analyses.list.path, async (req, res) => {
    try {
      const allAnalyses = await storage.getAnalyses();
      res.json(allAnalyses);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // GET /api/analyses/:id
  app.get(api.analyses.get.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid ID" });
      }
      const analysis = await storage.getAnalysis(id);
      if (!analysis) {
        return res.status(404).json({ message: "Analysis not found" });
      }
      res.json(analysis);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // POST /api/analyses
  app.post(api.analyses.create.path, async (req, res) => {
    try {
      const input = api.analyses.create.input.parse(req.body);
      const { imageUrl } = input;

      // Ensure HF_TOKEN is present
      if (!process.env.HF_TOKEN) {
        return res.status(500).json({ message: "Missing HF_TOKEN for HuggingFace inference" });
      }

      // We expect imageUrl to be a base64 data URL: data:image/jpeg;base64,...
      const match = imageUrl.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
      if (!match) {
        return res.status(400).json({ message: "Invalid image data format. Expected base64 data URL." });
      }

      const base64Data = match[2];

      // Use OpenAI Vision API to analyze the crop leaf image
      const openai = new OpenAI({
        apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
        baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
      });

      const visionResponse = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: { url: imageUrl },
              },
              {
                type: "text",
                text: `You are an expert agricultural specialist. Analyze this crop leaf image and identify any diseases present. 
                
Respond in JSON format ONLY (no markdown):
{
  "disease": "name of disease or 'Healthy'",
  "confidence": 0.95,
  "description": "brief description of symptoms"
}

If the image is not a crop leaf or unclear, still provide a confidence score and description.`,
              },
            ],
          },
        ],
      });

      const responseText = visionResponse.choices[0]?.message?.content || "{}";
      let analysisData;
      try {
        analysisData = JSON.parse(responseText);
      } catch {
        return res.status(500).json({ message: "Failed to parse disease analysis response" });
      }

      const diseaseName = analysisData.disease || "Unknown";
      const confidence = analysisData.confidence || 0.5;

      // Get treatment recommendations in Malayalam

      const prompt = `You are an expert digital farming assistant helping farmers in Kerala (Marayoor, Kanthalloor, Munnar).
A crop leaf has been identified with the disease: "${diseaseName}".
Provide a very brief explanation and practical, actionable treatment recommendations for this disease. 
The explanation and treatment MUST be written completely in Malayalam language.`;

      const aiResponse = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [{ role: "user", content: prompt }]
      });

      const treatmentMalayalam = aiResponse.choices[0]?.message?.content || "ക്ഷമിക്കണം, പ്രതിവിധി ലഭ്യമായില്ല. (Sorry, treatment not available.)";

      // Save to database
      const savedAnalysis = await storage.createAnalysis({
        diseaseName,
        treatmentMalayalam,
        confidence,
        imageUrl
      });

      res.status(201).json(savedAnalysis);

    } catch (err) {
      console.error(err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
