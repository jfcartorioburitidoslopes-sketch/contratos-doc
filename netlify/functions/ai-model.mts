import type { Config, Context } from "@netlify/functions";

type AiRequest = {
  model?: string;
  input?: string;
  schema?: Record<string, unknown>;
};

export default async (req: Request, _context: Context) => {
  if (req.method !== "POST") {
    return Response.json({ error: { message: "Method not allowed." } }, { status: 405 });
  }

  const apiKey = Netlify.env.get("OPENAI_API_KEY");
  if (!apiKey) {
    return Response.json(
      { error: { message: "OPENAI_API_KEY nao configurada no Netlify." } },
      { status: 500 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as AiRequest;
  if (!body.input || !body.schema) {
    return Response.json(
      { error: { message: "Requisicao incompleta para gerar o modelo." } },
      { status: 400 }
    );
  }

  const upstream = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: body.model || "gpt-5-mini",
      store: false,
      input: body.input,
      text: {
        format: {
          type: "json_schema",
          name: "contratosdoc_modelo",
          strict: true,
          schema: body.schema
        }
      }
    })
  });

  const payload = await upstream.text();
  return new Response(payload, {
    status: upstream.status,
    headers: {
      "Content-Type": "application/json"
    }
  });
};

export const config: Config = {
  path: "/api/ai-model"
};
