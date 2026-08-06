export default async (req, context) => {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Only POST is allowed" }),
      {
        status: 405,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  try {
    const apiKey = process.env.DASHSCOPE_API_KEY;
    const baseUrl = process.env.DASHSCOPE_BASE_URL;
    const model = process.env.DASHSCOPE_MODEL || "qwen3-vl-flash";

    if (!apiKey || !baseUrl) {
      return new Response(
        JSON.stringify({
          error: "Missing server environment variables",
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const body = await req.json();
    const image = body?.image;

    if (!image || typeof image !== "string") {
      return new Response(
        JSON.stringify({
          error: "Request body must contain image (base64 data URL)",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const endpoint = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;

    const qwenResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "你是摄影场景分析助手。不要猜测精确拍摄地点，只分析图片中可用于摄影地点匹配的视觉特征。",
          },
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: {
                  url: image,
                },
              },
              {
                type: "text",
                text: `分析这张摄影参考图。只输出合法 JSON，不要使用 Markdown 代码块，不要附加解释。格式如下：
{
  "sceneTypes": [],
  "backgroundElements": [],
  "architecture": [],
  "terrain": [],
  "vegetation": [],
  "lighting": [],
  "colorTone": [],
  "spatialFeatures": [],
  "recommendedStyles": [],
  "confidence": 0
}
所有标签使用简洁中文。`,
              },
            ],
          },
        ],
        stream: false,
      }),
    });

    const responseText = await qwenResponse.text();

    if (!qwenResponse.ok) {
      return new Response(
        JSON.stringify({
          error: "Qwen request failed",
          detail: responseText,
        }),
        {
          status: qwenResponse.status,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const data = JSON.parse(responseText);
    const content = data?.choices?.[0]?.message?.content;

    let parsed;
    try {
      parsed = typeof content === "string" ? JSON.parse(content) : content;
    } catch {
      parsed = { raw: content };
    }

    return new Response(
      JSON.stringify({
        success: true,
        model,
        analysis: parsed,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        detail: error instanceof Error ? error.message : String(error),
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};