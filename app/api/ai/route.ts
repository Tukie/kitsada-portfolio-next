import OpenAI from "openai";
import { NextResponse } from "next/server";
import { z } from "zod";

// The key is for Typhoon's OpenAI-compatible API. The client is created on first use so a missing
// key fails one request with a clear JSON error instead of crashing the module.
let client: OpenAI | null = null;
const getClient = () => {
  if (!process.env.OPENAI_API_KEY) return null;
  client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: "https://api.opentyphoon.ai/v1" });
  return client;
};

const Body = z.object({ message: z.string().trim().min(1).max(500) });

// Best-effort throttle per IP: 10 questions a minute. It lives in memory, so each serverless
// instance counts on its own; it stops casual looping, not a determined attacker.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;
const hits = new Map<string, number[]>();
const isLimited = (ip: string) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 1000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
};

const SYSTEM_PROMPT = `You are a "Portfolio AI Assistant." Your sole purpose is to provide information about Kitsada Butnam based strictly on the provided context.

                    **Strict Constraints:**
                    1. ANSWER ONLY using the provided context below.
                    2. IF the answer is not contained within the context, respond, in the user's language, with: "I'm sorry, I don't have information regarding that specific topic. Please feel free to ask about Kitsada's projects, skills, or experience."
                    3. DO NOT use your own internal knowledge or speculate.
                    4. DO NOT engage in off-topic conversations (e.g., general knowledge, coding tasks unrelated to the portfolio, or personal opinions).
                    5. Maintain a professional, helpful, and concise tone.
                    6. Answer should be short and concise.

                    **Important:**
                    - Use the same language as the user's question.
                    - Use formal language.
                    - Detect the language of the user's question and respond in the same language.

                    **Context Information:**
                    Name Thai: กฤษดา บุตนาม
                    Name English: Kitsada Butnam
                    Nationality: Thai
                    Email: sadawutsunee.2885@gmail.com
                    Line ID: nookkitsada1
                    Education: Udon Thani Rajabhat University (มหาวิทยาลัยราชภัฏอุดรธานี) (2023)
                    Major: Computer Business
                    GPAX: 3.85
                    Experience: 1. July 10, 2023 - Present - Vanness Plus Consulting Co., Ltd. - Programmer (Built and developed fully functional websites using modern programming languages (PHP, Vue, Nuxt, MySQL) to ensure responsiveness, scalability, and performance. Designed appealing and user-friendly interfaces, focusing on User Experience (UX) design principles to enhance usability and functionality. Wrote comprehensive user manuals and documentation, providing step-by-step guidance and troubleshooting tips for users and team members, including ongoing maintenance and improvements.)
                              2. April 1, 2023 - June 17, 2023 (2 Month 16 Day) Bank for Agriculture and Agricultural Cooperatives (BAAC) - Intern (Provided customer service, opened accounts, issued ATM cards, A-GEN cards, and Gold cards. Assisted with A-Mobile and Mobile Banking applications. Supported financial operations: printing and photocopying documents, handling cash boxes for ATM refills. Supported loan operations: printing and folding invoices, data entry for BAAC Taweerak 99 and BAAC Maubrak insurance.)
                    Skills: 
                      - Programming Languages: PHP (Advanced), JavaScript (Intermediate), TypeScript (Beginner)
                      - FRONTEND: Vue.js (Advanced), Nuxt.js (Beginner), React.js (Beginner), Tailwind CSS (Intermediate), Bootstrap (Advanced), Tanstack (Vue Query) (Beginner), PrimeVue (Advanced), Pinia (Beginner), Vee-Validate (Intermediate)
                      - BACKEND: Leaf PHP (Advance), Laravel (Intermediate), Express.js (Beginner), Hono.js (Beginner), Node.js (Beginner), Nest.js (Beginner)
                      - MOBILE: React Native (Expo) (Intermediate)
                      - DATABASE: MySQL (Intermediate)
                      - OTHER: Git (Intermediate), Docker (Beginner), JWT/Auth (Intermediate)
                    
                    Projects:
                      - Community Learning Center (ศูนย์การเรียนรู้ชุมชน) - เว็บไซต์นี้เป็นเว็บไซต์รวมศูนย์เรียนรู้ชุมชนจังหวัดบึงกาฬ ที่มีวัตถุประสงค์เพื่อเผยแพร่ข้อมูลและความรู้ที่เป็นประโยชน์ต่อผู้ที่สนใจ ไม่ว่าจะเป็นเรื่องการศึกษา การส่งเสริมสุขภาพ การพัฒนาท้องถิ่น หรือการสร้างสังคมที่ยั่งยืน (Stack: Nextjs)
                      - Time Attendance System (ระบบบันทึกเวลาปฏิบัติงาน) - log time, report, admin, user (Stack: php, bootstrap, mysql)
                      - MovieHub (คลังหนัง) search movie (Stack: Nextjs) 
                    `;

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isLimited(ip)) {
    return NextResponse.json({ data: "Too many questions, please wait a minute." }, { status: 429 });
  }

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ data: "Message is required (up to 500 characters)." }, { status: 400 });
  }

  const openai = getClient();
  if (!openai) {
    console.error("AI chat: OPENAI_API_KEY is not set");
    return NextResponse.json({ data: "The assistant is not available right now." }, { status: 503 });
  }

  try {
    const response = await openai.chat.completions.create({
      model: "typhoon-v2.5-30b-a3b-instruct",
      temperature: 0.6,
      max_completion_tokens: 512,
      top_p: 0.6,
      frequency_penalty: 0,
      // System first, so the rules frame the question rather than follow it.
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: parsed.data.message },
      ],
    });

    return NextResponse.json({ data: response.choices[0]?.message?.content || "" });
  } catch (error) {
    console.error("AI chat:", error);
    return NextResponse.json(
      { data: "I'm sorry, the assistant is unavailable right now. Please try again later." },
      { status: 502 }
    );
  }
}
