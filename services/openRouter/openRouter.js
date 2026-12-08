const { OpenRouter } = require('@openrouter/sdk');

const client = new OpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY
});

async function estimateBodyFatopenRouter(imageUrl) {
  const prompt = `You are a fitness assistant. Look at this front-facing body photo and give a rough visual estimate of body fat percentage.
                    Respond ONLY with JSON in this exact shape, no extra text:
                    {"bodyFat": number, "confidence": "low" | "medium" | "high"}
                    If the image does not clearly show a person's body from the front, respond {"error": "short reason"}.`
  const response = await client.responses.send({
    responsesRequest: {
      model: process.env.OPENROUTER_MODEL,
      input: [
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: prompt,
            },
            {
              type: 'input_image',
              //find cloudinary url
              imageUrl: imageUrl,
              detail: 'auto',
            },
          ],
        },
      ],
      stream: false,
    },
  });

    if (response.status !== 'completed') {
        throw new Error(response.error?.message ?? `Response ended as ${response.status}`);
    }
    //saca el texto y convierte en objeto
    const message = response.output.find((item) => item.type === 'message');
    const text = message?.content.find((part) => part.type === 'output_text')?.text;
    const output = JSON.parse(text.replace(/```json|```/g, '').trim());

    //validamos y me devuelve un nro para mandar a la DB
    if (output.error) throw new Error(output.error);
    if (typeof output.bodyFat !== 'number') throw new Error('AI did not return a number');
    console.log(output.bodyFat)
    return output.bodyFat;    
}

module.exports = { estimateBodyFatopenRouter };
