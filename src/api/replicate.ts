import { type NextApiRequest, type NextApiResponse } from "next";

const REPLICATE_API_TOKEN = process.env.VITE_REPLICATE_API_TOKEN;
const REPLICATE_API_URL = "https://api.replicate.com/v1/predictions";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const {
      prompt,
      negative_prompt,
      width,
      height,
      num_outputs,
      scheduler,
      num_inference_steps,
      guidance_scale,
      seed,
    } = req.body;

    // Start the prediction
    const response = await fetch(REPLICATE_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Token ${REPLICATE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        version:
          "stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
        input: {
          prompt,
          negative_prompt,
          width,
          height,
          num_outputs,
          scheduler,
          num_inference_steps,
          guidance_scale,
          seed,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Replicate API error: ${response.statusText}`);
    }

    const prediction = await response.json();

    // Poll for the result
    const result = await pollPrediction(prediction.id);
    return res.status(200).json(result);
  } catch (error) {
    console.error("Error in replicate API route:", error);
    return res
      .status(500)
      .json({
        error: error instanceof Error ? error.message : "Internal server error",
      });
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
