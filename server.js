import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env file
const envPath = join(__dirname, '.env');
console.log('Loading environment variables from:', envPath);
dotenv.config({ path: envPath });

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const PIAPI_API_URL = process.env.PIAPI_API_URL || 'https://api.piapi.ai/api/v1/task';
const PIAPI_API_KEY = process.env.PIAPI_API_KEY; // Required

console.log('Using PIAPI endpoint:', PIAPI_API_URL);
if (PIAPI_API_KEY) {
  console.log('Using PIAPI API key:', PIAPI_API_KEY.slice(0, 8) + '...');
} else {
  console.log('No PIAPI API key set.');
}

app.post('/api/replicate', async (req, res) => {
  try {
    // Build the request body according to PIAPI docs, using Qubico/flux1-schnell
    const {
      prompt,
      width,
      height,
      negative_prompt,
      denoise,
      guidance_scale,
      batch_size,
      lora_settings,
      control_net_settings,
      config,
      webhook_config,
      service_mode,
      ...restInput
    } = req.body.input || req.body;

    const body = {
      model: 'Qubico/flux1-schnell',
      task_type: req.body.task_type || 'txt2img',
      input: {
        prompt: prompt || req.body.prompt || '',
        ...(width && { width }),
        ...(height && { height }),
        ...(negative_prompt && { negative_prompt }),
        ...(denoise && { denoise }),
        ...(guidance_scale && { guidance_scale }),
        ...(batch_size && { batch_size }),
        ...(lora_settings && { lora_settings }),
        ...(control_net_settings && { control_net_settings }),
        ...(config && { config }),
        ...(webhook_config && { webhook_config }),
        ...(service_mode && { service_mode }),
        ...restInput // allow any other input fields
      }
    };

    // Remove empty fields from input
    Object.keys(body.input).forEach(key => {
      if (body.input[key] === undefined || body.input[key] === null || body.input[key] === '') {
        delete body.input[key];
      }
    });

    // 1. Create the task
    const response = await fetch(PIAPI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': PIAPI_API_KEY
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('PIAPI error response:', errorText);
      throw new Error(`PIAPI error: ${response.statusText}`);
    }

    const data = await response.json();
    const taskId = data.data?.task_id;
    if (!taskId) throw new Error('No task_id in PIAPI response');

    // 2. Poll for result
    const statusUrl = `https://api.piapi.ai/api/v1/task/${taskId}`;
    let imageUrl = null;
    for (let i = 0; i < 30; i++) {
      await new Promise(resolve => setTimeout(resolve, 3000)); // wait 3s
      const statusRes = await fetch(statusUrl, {
        headers: { 'X-API-Key': PIAPI_API_KEY }
      });
      const statusData = await statusRes.json();
      if (statusData.data?.status === 'Completed' && statusData.data?.output?.image_url) {
        imageUrl = statusData.data.output.image_url;
        break;
      }
      if (statusData.data?.status === 'Failed') {
        throw new Error('Image generation failed');
      }
    }
    if (!imageUrl) throw new Error('No image URL in API response');
    return res.status(200).json({ output: [imageUrl] });
  } catch (error) {
    console.error('Error in PIAPI route:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
}); 