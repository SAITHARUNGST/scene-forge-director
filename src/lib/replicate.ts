import { type Scene, type Shot } from "@/types/schema";

// Debug all environment variables
console.log("All env variables:", import.meta.env);

const REPLICATE_API_TOKEN = import.meta.env.VITE_REPLICATE_API_TOKEN;
const REPLICATE_API_URL = "https://api.replicate.com/v1/predictions";

// Debug logging
console.log(
  "Replicate API Token:",
  REPLICATE_API_TOKEN ? "Token is present" : "Token is missing",
);
console.log("API URL:", REPLICATE_API_URL);

interface GenerateStoryboardParams {
  scene: Scene;
  shot: Shot;
  style: string;
  aspectRatio: string;
  customPrompt?: string;
}

export async function generateStoryboard({
  scene,
  shot,
  style,
  aspectRatio,
  customPrompt,
}: GenerateStoryboardParams): Promise<string> {
  // Construct the prompt based on scene and shot details
  const basePrompt =
    customPrompt ||
    `${scene.heading} - ${shot.type} shot${shot.angle ? ` from ${shot.angle}` : ""}${shot.description ? ` showing ${shot.description}` : ""}`;

  // Add style-specific modifiers
  const styleModifiers = {
    cinematic:
      "cinematic lighting, dramatic, high contrast, professional film look",
    noir: "black and white, film noir style, high contrast, dramatic shadows",
    animation: "stylized animation, vibrant colors, expressive, cartoon style",
    documentary: "documentary style, natural lighting, realistic, candid",
    vintage: "vintage film look, aged, muted colors, film grain",
    scifi:
      "sci-fi style, futuristic, high-tech, cool tones, advanced technology",
  };

  const fullPrompt = `${basePrompt}, ${styleModifiers[style as keyof typeof styleModifiers] || styleModifiers.cinematic}, ${aspectRatio} aspect ratio, storyboard frame`;

  try {
    console.log("Sending request to local API with prompt:", fullPrompt);

    const response = await fetch("/api/replicate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: fullPrompt,
        negative_prompt:
          "text, watermark, signature, blurry, low quality, distorted, deformed",
        width:
          aspectRatio === "16:9"
            ? 1024
            : aspectRatio === "4:3"
              ? 768
              : aspectRatio === "1:1"
                ? 768
                : 768,
        height:
          aspectRatio === "16:9"
            ? 576
            : aspectRatio === "4:3"
              ? 576
              : aspectRatio === "1:1"
                ? 768
                : 1024,
        num_outputs: 1,
        scheduler: "K_EULER",
        num_inference_steps: 50,
        guidance_scale: 7.5,
        seed: Math.floor(Math.random() * 1000000),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("API error response:", errorData);
      throw new Error(
        errorData.error ||
          `Failed to generate storyboard: ${response.statusText}`,
      );
    }

    const result = await response.json();
    console.log("Received response from API:", result);

    if (!result.output || !result.output[0]) {
      throw new Error("No image URL in API response");
    }

    return result.output[0];
  } catch (error) {
    console.error("Error generating storyboard:", error);
    throw error;
  }
}

async function pollPrediction(predictionId: string): Promise<any> {
  const maxAttempts = 30;
  const interval = 2000; // 2 seconds

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const response = await fetch(`${REPLICATE_API_URL}/${predictionId}`, {
      headers: {
        Authorization: `Token ${REPLICATE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Replicate API error: ${response.statusText}`);
    }

    const prediction = await response.json();

    if (prediction.status === "succeeded") {
      return prediction;
    } else if (prediction.status === "failed") {
      throw new Error("Storyboard generation failed");
    }

    // Wait before next attempt
    await new Promise((resolve) => setTimeout(resolve, interval));
  }

  throw new Error("Storyboard generation timed out");
}
