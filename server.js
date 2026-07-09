import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

console.log(
  process.env.OPENAI_API_KEY ? "API Key Loaded" : "API Key Not Found"
);

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY?.trim(),
});

app.get("/", (req, res) => {
  res.send("ReadUp AI Server is running");
});

app.post("/report", async (req, res) => {
  try {
    const {
      totalSolved = 0,
      correctSolved = 0,
      wrongWords = [],
      scoreHistory = [],
    } = req.body;

    const wrongSolved = totalSolved - correctSolved;
    const accuracy =
      totalSolved === 0 ? 0 : Math.round((correctSolved / totalSolved) * 100);

    const prompt = `
너는 ReadUp 앱의 AI 문해력·독해력 학습 코치야.

사용자의 학습 기록은 다음과 같아.

- 전체 풀이 수: ${totalSolved}
- 정답 수: ${correctSolved}
- 오답 수: ${wrongSolved}
- 정답률: ${accuracy}%
- 오답 단어: ${wrongWords.length === 0 ? "없음" : wrongWords.join(", ")}
- 점수 변화: ${scoreHistory.length === 0 ? "기록 없음" : scoreHistory.join(" → ")}

아래 형식으로 한국어 학습 리포트를 작성해줘.

[현재 학습 상태]
[자주 틀린 부분]
[문해력 향상을 위한 추천 학습 방법]
[다음 학습 목표]

학생이 이해하기 쉽게, 너무 길지 않게 작성해줘.
`;

    const response = await client.responses.create({
      model: "gpt-5.2",
      input: prompt,
    });

    res.json({
      success: true,
      report: response.output_text,
    });
  } catch (error) {
    console.error("AI report error:", error);

    res.status(500).json({
      success: false,
      error: "AI 리포트 생성 중 오류가 발생했습니다.",
    });
  }
});

app.post("/generateQuestion", async (req, res) => {
  try {
    const { category = "문해력" } = req.body;

    const prompt = `
너는 대한민국 최고의 문해력 교육 전문가이다.

${category} 분야의 객관식 문해력 문제를 1개 생성해라.

반드시 JSON만 출력한다.
설명, 마크다운, \`\`\`json 표시는 절대 출력하지 않는다.

{
  "word": "",
  "question": "",
  "options": [
    "",
    "",
    "",
    ""
  ],
  "correctAnswer": 0,
  "explanation": "",
  "exampleSentence": "",
  "category": "${category}"cd C:\ReadUpServer
`;

    const completion = await client.responses.create({
      model: "gpt-5.2",
      input: prompt,
    });

    const text = completion.output_text.trim();

    res.json({
      success: true,
      question: JSON.parse(text),
    });
  } catch (error) {
    console.error("AI question error:", error);

    res.status(500).json({
      success: false,
      error: "AI 문제 생성 중 오류가 발생했습니다.",
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`ReadUp AI Server Running on port ${PORT}`);
});