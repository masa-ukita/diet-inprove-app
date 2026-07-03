import Anthropic from "@anthropic-ai/sdk";
import { MEAL_TYPE_LABELS } from "./types";
import type { MealAnalysis, MealType } from "./types";

let cachedClient: Anthropic | null = null;

function getClient(): Anthropic {
  if (!cachedClient) {
    cachedClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return cachedClient;
}

const MEAL_ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    dish_name: {
      type: "string",
      description: "写真に写っている料理の名前(日本語、簡潔に)",
    },
    ingredients: {
      type: "array",
      items: { type: "string" },
      description: "主な食材(日本語)。3〜8件程度。",
    },
    calories: {
      type: "number",
      description: "推定カロリー(kcal、1食分の合計)",
    },
    protein_g: { type: "number", description: "推定たんぱく質量(g)" },
    fat_g: { type: "number", description: "推定脂質量(g)" },
    carbs_g: { type: "number", description: "推定炭水化物量(g)" },
    deficient_nutrients: {
      type: "array",
      items: { type: "string" },
      description: "この食事で不足していそうな栄養素(日本語)。最大3件。",
    },
    suggested_foods: {
      type: "array",
      items: { type: "string" },
      description: "不足を補うために追加すると良い具体的な食品の提案(日本語)。最大3件。",
    },
  },
  required: [
    "dish_name",
    "ingredients",
    "calories",
    "protein_g",
    "fat_g",
    "carbs_g",
    "deficient_nutrients",
    "suggested_foods",
  ],
  additionalProperties: false,
};

interface AnalyzeMealPhotoArgs {
  base64: string;
  mediaType: string;
  mealType: MealType;
}

/**
 * 食事写真をClaude(claude-opus-4-8, Vision + 構造化出力)で解析し、
 * 料理名・食材・推定カロリー/PFC・不足栄養素・提案食品を取得する。
 */
export async function analyzeMealPhoto({
  base64,
  mediaType,
  mealType,
}: AnalyzeMealPhotoArgs): Promise<MealAnalysis> {
  const requestBody = {
    model: "claude-opus-4-8",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: mediaType,
              data: base64,
            },
          },
          {
            type: "text",
            text:
              `これは${MEAL_TYPE_LABELS[mealType]}として食べた料理の写真です。` +
              "写真から料理名・主な食材・推定カロリー・PFC(たんぱく質/脂質/炭水化物)を推定してください。" +
              "また、この食事の栄養バランスを見て、不足していそうな栄養素と、それを補うために追加すると良い" +
              "具体的な食品も提案してください。数値は写真から妥当な範囲で推定した概算で構いません。",
          },
        ],
      },
    ],
    output_config: {
      format: {
        type: "json_schema",
        schema: MEAL_ANALYSIS_SCHEMA,
      },
    },
  };

  // output_config.format(構造化出力)はインストール済みSDKの型定義より新しい
  // フィールドの可能性があるため、リクエストボディはここでのみ型チェックを回避する。
  const response = await getClient().messages.create(
    requestBody as unknown as Anthropic.MessageCreateParamsNonStreaming,
  );

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("AIからの応答を取得できませんでした");
  }

  return JSON.parse(textBlock.text) as MealAnalysis;
}
