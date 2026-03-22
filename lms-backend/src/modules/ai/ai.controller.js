const axios = require('axios');

const HF_MODEL = 'meta-llama/Llama-3.1-8B-Instruct';
const HF_API_URL = 'https://router.huggingface.co/v1/chat/completions';
const MAX_RETRIES = 3;

async function callHuggingFace(message, retries = 0) {
  try {
    const response = await axios.post(
      HF_API_URL,
      {
        model: HF_MODEL,
        messages: [
          { role: 'system', content: 'You are a helpful LMS tutor. Explain concepts clearly and simply.' },
          { role: 'user',   content: message },
        ],
        max_tokens: 512,
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );

    // OpenAI-compatible response format
    return response.data?.choices?.[0]?.message?.content?.trim() || '';
  } catch (err) {
    if (retries < MAX_RETRIES && (err.response?.status === 503 || err.response?.status === 429)) {
      await new Promise((r) => setTimeout(r, 2000));
      return callHuggingFace(message, retries + 1);
    }
    throw err;
  }
}

async function chat(req, res) {
  const { message } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ success: false, message: 'Message is required.' });
  }

  try {
    const reply = await callHuggingFace(message.trim());
    return res.json({ success: true, reply: reply || 'I could not generate a response. Please try again.' });
  } catch (err) {
    console.error('[AI] Error:', err.response?.status, err.response?.data || err.message);
    return res.json({
      success: true,
      reply: 'AI is currently unavailable. Please try again later.',
    });
  }
}

module.exports = { chat };
