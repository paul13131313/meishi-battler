import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  const { image } = await req.json();

  if (!image) {
    return NextResponse.json({ error: "画像が必要です" }, { status: 400 });
  }

  const mediaTypeMatch = image.match(/data:([^;]+);base64,/);
  const mediaType = mediaTypeMatch ? mediaTypeMatch[1] : "image/jpeg";
  const base64Data = image.replace(/^data:[^;]+;base64,/, "");

  const response = await client.messages.create({
    model: "claude-sonnet-5-5",
    ...({ thinking: { type: "between_tools" } } as object),
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: mediaType as
                | "image/jpeg"
                | "image/png"
                | "image/gif"
                | "image/webp",
              data: base64Data,
            },
          },
          {
            type: "text",
            text: `この名刺画像を解析し、以下の情報をJSON形式で返してください。

必ず以下のフォーマットで返してください（JSON以外のテキストは不要）:
{
  "company": "会社名（読み取れない場合は'不明'）",
  "title": "肩書き（読み取れない場合は'不明'）",
  "name": "氏名（読み取れない場合は'不明'）",
  "qualifications": ["資格1", "資格2"],
  "special": "特記事項（金箔・エンボス・特殊素材等があれば記載、なければ'なし'）",
  "companyType": "上場大手 | 中堅 | スタートアップ | 個人事業主 | 不明",
  "titleLevel": "代表・CEO | 役員・部長 | 課長 | 一般 | 不明",
  "isSpecialQualification": false,
  "kanjiInName": "名前の漢字のみ抽出（例：田中太郎）",
  "strokeCount": 0
}

companyType: 会社名から推測してください。上場企業や大手は"上場大手"、一般的な企業は"中堅"。
titleLevel: CEO/代表取締役/社長は"代表・CEO"、取締役/執行役員/部長は"役員・部長"、課長/マネージャーは"課長"、それ以外は"一般"。
isSpecialQualification: 医師・弁護士・公認会計士のいずれかがあればtrue。
kanjiInName: 名前から漢字だけ抽出。
strokeCount: kanjiInNameの全漢字の画数合計を計算。`,
          },
        ],
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return NextResponse.json(
      { error: "解析結果のパースに失敗しました", raw: text },
      { status: 500 }
    );
  }

  const companyMultiplier =
    {
      上場大手: 2.0,
      中堅: 1.5,
      スタートアップ: 1.2,
      個人事業主: 1.0,
    }[parsed.companyType as string] || 1.0;

  const titleScore =
    {
      "代表・CEO": 500,
      "役員・部長": 400,
      課長: 300,
      一般: 200,
      不明: 150,
    }[parsed.titleLevel as string] || 150;

  const qualCount = (parsed.qualifications || []).length;
  const qualScore = parsed.isSpecialQualification
    ? 300 + (qualCount - 1) * 50
    : qualCount * 50;

  const strokeScore = (parsed.strokeCount || 0) * 3;

  const specialBonus = parsed.special !== "なし" && parsed.special !== "不明" ? 200 : 0;

  const basePower = titleScore + qualScore + strokeScore + specialBonus;
  const totalPower = Math.round(basePower * companyMultiplier);

  return NextResponse.json({
    company: parsed.company,
    title: parsed.title,
    name: parsed.name,
    qualifications: parsed.qualifications || [],
    special: parsed.special,
    companyType: parsed.companyType,
    titleLevel: parsed.titleLevel,
    strokeCount: parsed.strokeCount || 0,
    breakdown: {
      companyMultiplier,
      titleScore,
      qualScore,
      strokeScore,
      specialBonus,
    },
    power: totalPower,
  });
}
