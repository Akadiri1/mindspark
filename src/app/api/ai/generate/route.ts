import { NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { prisma } from "@/lib/db";

// Versatile AI content generation endpoint
// POST body: { type: "story" | "timetable" | "progress_insights" | "handwriting_feedback" | "document_analysis" | "communication_assessment", context: {...} }

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { grade: true, gradeLevel: true, name: true, level: true, xp: true, streak: true, profileData: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { type, context } = await req.json();
    const apiKey = process.env.OPENAI_API_KEY;

    if (!type) {
      return NextResponse.json({ error: "Missing 'type' parameter" }, { status: 400 });
    }

    const prompt = buildPrompt(type, context, user);

    if (apiKey) {
      try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o",
            temperature: 0.8,
            messages: [
              { role: "system", content: "You are an expert educational AI assistant for the MindSpark platform. Return ONLY valid JSON, no markdown fences or explanations." },
              { role: "user", content: prompt },
            ],
          }),
        });

        const data = await response.json();
        const content = data.choices[0].message.content;
        const cleaned = content.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
        const result = JSON.parse(cleaned);

        return NextResponse.json({ success: true, data: result, source: "ai" });
      } catch (err) {
        console.error("AI generation failed, using fallback:", err);
      }
    }

    // Fallback: generate locally
    const fallback = generateFallback(type, context, user);
    return NextResponse.json({ success: true, data: fallback, source: "generated" });

  } catch (error) {
    console.error("AI Generate error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

function buildPrompt(type: string, context: Record<string, unknown>, user: Record<string, unknown>): string {
  const grade = (user.grade as string) || "Primary 3";
  const gradeLevel = (user.gradeLevel as string) || "primary";
  const name = (user.name as string) || "Student";

  switch (type) {
    case "story":
      return `Generate an educational story for a ${grade} student (${gradeLevel} level).
Subject: ${context?.subject || "General"}
Topic: ${context?.topic || "any educational topic"}

Return JSON:
{
  "title": "Story Title",
  "subject": "${context?.subject || "General"}",
  "pages": [
    { "text": "paragraph of story text (2-3 sentences)", "illustration": "brief description of what to illustrate" }
  ],
  "quiz": [
    { "question": "...", "options": ["A", "B", "C", "D"], "correct": 0 }
  ],
  "moral": "The lesson learned"
}

Requirements:
- ${gradeLevel === "kindergarten" ? "3-4 pages, very simple language, 1-2 quiz questions" : ""}
- ${gradeLevel === "primary" ? "5-6 pages, age-appropriate, 2-3 quiz questions" : ""}
- ${gradeLevel === "secondary" ? "6-8 pages, more complex themes, 3-4 quiz questions" : ""}
- ${gradeLevel === "university" ? "5-7 pages, academic tone, 3 quiz questions" : ""}
- Make it engaging and educational`;

    case "timetable":
      return `Generate a weekly class timetable for a ${grade} student (${gradeLevel} level).
Enrolled subjects: ${JSON.stringify(context?.subjects || [])}

Return JSON:
{
  "periods": [
    { "subject": "Subject Name", "teacher": "Teacher Name", "time": "09:00", "duration": 60, "days": ["Monday", "Wednesday"], "room": "Room 101" }
  ]
}

Requirements:
- Generate 5-8 periods spread across weekdays
- ${gradeLevel === "kindergarten" ? "30-40 minute classes, include play time and snack breaks" : ""}
- ${gradeLevel === "primary" ? "40-60 minute classes" : ""}
- ${gradeLevel === "secondary" ? "45-60 minute classes, include practical/lab sessions" : ""}
- ${gradeLevel === "university" ? "60-120 minute lectures, include seminars" : ""}
- Realistic Nigerian/international school teacher names
- No classes before 8:00 or after 16:00`;

    case "progress_insights":
      return `Generate personalized progress insights for student "${name}" in ${grade}.
Stats: Level ${user.level}, XP: ${user.xp}, Streak: ${user.streak} days
Subjects: ${JSON.stringify(context?.subjects || [])}

Return JSON:
{
  "weeklyData": [
    { "day": "Mon", "hours": 1.5, "lessons": 2 }
  ],
  "insights": [
    { "type": "strength", "message": "..." },
    { "type": "improvement", "message": "..." },
    { "type": "tip", "message": "..." }
  ],
  "subjectPerformance": [
    { "name": "Subject", "score": 85, "grade": "A", "trend": "up" }
  ],
  "weeklyGoal": { "target": 10, "completed": 7, "unit": "lessons" }
}

Generate realistic but encouraging data.`;

    case "handwriting_feedback":
      return `Analyze handwriting practice for a ${grade} student practicing "${context?.letter || "A"}".
Practice type: ${context?.practiceType || "uppercase"}

Return JSON:
{
  "score": 85,
  "feedback": "Detailed feedback about letter formation",
  "tips": ["Specific tip 1", "Specific tip 2"],
  "encouragement": "Motivational message"
}`;

    case "document_analysis":
      return `Analyze this educational document for a ${grade} student:
Document name: "${context?.fileName || "document"}"
Content preview: "${context?.preview || ""}"

Return JSON:
{
  "summary": "2-3 sentence summary of the document",
  "keyTopics": ["topic1", "topic2", "topic3"],
  "difficulty": "easy|medium|hard",
  "studyTips": ["tip1", "tip2"],
  "flashcards": [
    { "front": "Question", "back": "Answer" }
  ]
}`;

    case "communication_assessment":
      return `Generate a communication skills assessment for a ${grade} student who has completed ${context?.sessionsCompleted || 0} practice sessions.

Return JSON:
{
  "skills": {
    "listening": 75,
    "speaking": 68,
    "writing": 72,
    "assertiveness": 55,
    "empathy": 80,
    "conflictResolution": 45
  },
  "weeklyActivity": [
    { "day": "Mon", "sessions": 1 },
    { "day": "Tue", "sessions": 2 },
    { "day": "Wed", "sessions": 0 },
    { "day": "Thu", "sessions": 3 },
    { "day": "Fri", "sessions": 1 },
    { "day": "Sat", "sessions": 4 },
    { "day": "Sun", "sessions": 2 }
  ],
  "badges": ${context?.sessionsCompleted || 0 > 5 ? 3 : context?.sessionsCompleted || 0 > 2 ? 2 : 1},
  "nextMilestone": "Complete 5 more sessions to earn the 'Confident Speaker' badge",
  "personalizedTip": "Specific improvement suggestion"
}`;

    default:
      return `Generate educational content for a ${grade} student. Type: ${type}. Context: ${JSON.stringify(context)}. Return valid JSON.`;
  }
}

function generateFallback(type: string, context: Record<string, unknown>, user: Record<string, unknown>) {
  const grade = (user.grade as string) || "Primary 3";
  const gradeLevel = (user.gradeLevel as string) || "primary";

  switch (type) {
    case "story": {
      const subject = (context?.subject as string) || "Science";
      const stories: Record<string, { title: string; subject?: string; pages: { text: string; illustration: string }[]; quiz: { question: string; options: string[]; correct: number }[]; moral: string }> = {
        Science: {
          title: "The Water Droplet's Journey",
          subject: "Science",
          pages: [
            { text: "Deep in the ocean, a tiny water droplet named Dewey dreamed of seeing the world above. Every day, Dewey watched the warm sun beaming down through the water.", illustration: "A smiling water droplet in the ocean looking up at sunbeams" },
            { text: "One particularly warm day, Dewey felt lighter and lighter. 'I'm evaporating!' Dewey shouted with excitement as it rose up into the sky as invisible water vapor.", illustration: "The droplet rising from the ocean surface as vapor" },
            { text: "High up in the sky, Dewey met millions of other water droplets. Together they formed a big fluffy cloud. 'We're a cumulus cloud!' they cheered, floating across the blue sky.", illustration: "Many droplets forming together into a white cloud" },
            { text: "As the cloud climbed higher, it got colder and colder. The droplets grew bigger and heavier. 'I think it's time to rain!' said Dewey, and down they fell as raindrops.", illustration: "Rain falling from a dark cloud onto green fields" },
            { text: "Dewey landed in a river that flowed all the way back to the ocean. 'What an adventure!' Dewey said. 'I traveled through the entire water cycle — evaporation, condensation, precipitation, and collection!'", illustration: "A river flowing into the ocean completing the cycle" },
          ],
          quiz: [
            { question: "What happens when water heats up and rises into the sky?", options: ["Condensation", "Evaporation", "Precipitation", "Collection"], correct: 1 },
            { question: "What forms when water droplets gather in the sky?", options: ["Rainbow", "Cloud", "Storm", "Snow"], correct: 1 },
            { question: "What is it called when water falls from clouds?", options: ["Evaporation", "Condensation", "Precipitation", "Filtration"], correct: 2 },
          ],
          moral: "Water is always on a journey through the water cycle — evaporating, forming clouds, raining down, and flowing back to the ocean, over and over again!",
        },
        Mathematics: {
          title: "The Kingdom of Fractions",
          subject: "Mathematics",
          pages: [
            { text: "In the Kingdom of Numbers, there lived a young prince named One-Half. He was always exactly half of everything — half a pizza, half a cake, half an apple.", illustration: "A prince character that looks like 1/2 in a number kingdom" },
            { text: "One day, One-Half met a stranger called One-Quarter. 'I'm smaller than you,' said One-Quarter. 'It takes four of me to make a whole, but only two of you!'", illustration: "Two fraction characters comparing sizes" },
            { text: "Together they visited the Wise Whole Number. 'When you add one-half and one-quarter, you get three-quarters,' the Wise One explained. 'Because one-half is the same as two-quarters!'", illustration: "A wise number character teaching at a board" },
            { text: "One-Half was amazed! 'So fractions can be written in different ways but mean the same thing? One-half equals two-quarters equals four-eighths?' 'Exactly!' said the Wise One. 'Those are called equivalent fractions.'", illustration: "Fraction equivalence shown visually with pie charts" },
            { text: "From that day on, One-Half and One-Quarter worked together to solve problems in the kingdom. They learned that understanding fractions makes sharing fair and equal for everyone!", illustration: "The fraction characters happily solving problems together" },
          ],
          quiz: [
            { question: "How many halves make a whole?", options: ["1", "2", "3", "4"], correct: 1 },
            { question: "What is one-half plus one-quarter?", options: ["One-quarter", "One-half", "Three-quarters", "One whole"], correct: 2 },
            { question: "Which fraction is equivalent to one-half?", options: ["1/3", "2/4", "3/5", "1/4"], correct: 1 },
          ],
          moral: "Fractions help us understand parts of a whole. Different fractions can represent the same amount — these are called equivalent fractions!",
        },
      };
      return stories[subject] || stories.Science;
    }

    case "timetable": {
      const subjects = (context?.subjects as string[]) || ["Mathematics", "English", "Science", "Social Studies"];
      const teachers = ["Mr. Okonkwo", "Ms. Adeyemi", "Dr. Nnamdi", "Mrs. Balogun", "Mr. Ibrahim", "Ms. Eze", "Mrs. Obi", "Mr. Abubakar"];
      const periods = subjects.slice(0, 6).map((subject, idx) => ({
        subject,
        teacher: teachers[idx % teachers.length],
        time: `${8 + Math.floor(idx * 1.5)}:${idx % 2 === 0 ? "00" : "30"}`,
        duration: gradeLevel === "kindergarten" ? 35 : gradeLevel === "primary" ? 45 : gradeLevel === "university" ? 90 : 60,
        days: [["Monday", "Wednesday", "Friday"], ["Tuesday", "Thursday"], ["Monday", "Thursday"], ["Wednesday", "Friday"], ["Tuesday", "Wednesday"], ["Monday", "Friday"]][idx % 6],
        room: gradeLevel === "university" ? `Hall ${101 + idx}` : `Class ${idx + 1}`,
      }));
      return { periods };
    }

    case "progress_insights": {
      const level = (user.level as number) || 1;
      const xp = (user.xp as number) || 0;
      const streak = (user.streak as number) || 0;
      return {
        weeklyData: [
          { day: "Mon", hours: 1.5, lessons: 2 },
          { day: "Tue", hours: 2.0, lessons: 3 },
          { day: "Wed", hours: 1.0, lessons: 1 },
          { day: "Thu", hours: 2.5, lessons: 4 },
          { day: "Fri", hours: 1.8, lessons: 2 },
          { day: "Sat", hours: 0.5, lessons: 1 },
          { day: "Sun", hours: 0, lessons: 0 },
        ],
        insights: [
          { type: "strength", message: `Great consistency! You've maintained a ${streak}-day learning streak.` },
          { type: "improvement", message: "Try to practice more on weekends to reinforce what you learned during the week." },
          { type: "tip", message: `At Level ${level} with ${xp} XP, you're making steady progress. Keep pushing to unlock the next level!` },
        ],
        subjectPerformance: (context?.subjects as string[] || ["Mathematics", "English", "Science"]).map((s: string, i: number) => ({
          name: s,
          score: 75 + (i * 5) % 20,
          grade: ["A", "B+", "A-", "B", "A+"][i % 5],
          trend: i % 3 === 0 ? "up" : i % 3 === 1 ? "stable" : "up",
        })),
        weeklyGoal: { target: 10, completed: Math.min(level + 2, 10), unit: "lessons" },
      };
    }

    case "handwriting_feedback": {
      const letter = (context?.letter as string) || "A";
      return {
        score: 70 + Math.floor(Math.random() * 25),
        feedback: `Your ${letter} is looking good! Focus on keeping the strokes consistent and the proportions even. The key is smooth, confident lines.`,
        tips: [
          `For "${letter}", start from the top and work downward with steady pressure.`,
          "Take your time — slow and steady strokes produce neater letters.",
          "Try tracing the dotted guide lines first before writing freehand.",
        ],
        encouragement: "Every letter you practice makes you a better writer. Keep going!",
      };
    }

    case "document_analysis": {
      const fileName = (context?.fileName as string) || "document";
      return {
        summary: `This document covers key concepts related to ${fileName.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ")}. It introduces foundational ideas and provides examples for practice.`,
        keyTopics: ["Key Concept 1", "Key Concept 2", "Key Concept 3"],
        difficulty: "medium",
        studyTips: [
          "Read through the material once to get an overview, then re-read slowly taking notes.",
          "Create flashcards for the key terms and definitions.",
          "Try explaining the concepts to someone else to test your understanding.",
        ],
        flashcards: [
          { front: "What is the main topic of this document?", back: `${fileName.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ")}` },
          { front: "Name one key concept covered", back: "Key Concept 1 — refer to the document for details" },
        ],
      };
    }

    case "communication_assessment": {
      const sessions = (context?.sessionsCompleted as number) || 0;
      return {
        skills: {
          listening: 60 + Math.min(sessions * 3, 30),
          speaking: 55 + Math.min(sessions * 4, 35),
          writing: 65 + Math.min(sessions * 2, 25),
          assertiveness: 45 + Math.min(sessions * 5, 40),
          empathy: 70 + Math.min(sessions * 2, 20),
          conflictResolution: 40 + Math.min(sessions * 4, 35),
        },
        weeklyActivity: [
          { day: "Mon", sessions: 1 },
          { day: "Tue", sessions: 2 },
          { day: "Wed", sessions: 0 },
          { day: "Thu", sessions: 3 },
          { day: "Fri", sessions: 1 },
          { day: "Sat", sessions: 4 },
          { day: "Sun", sessions: 2 },
        ],
        badges: sessions > 5 ? 3 : sessions > 2 ? 2 : 1,
        nextMilestone: sessions < 5
          ? `Complete ${5 - sessions} more sessions to earn the 'Active Communicator' badge`
          : "Keep practicing to maintain your communication skills!",
        personalizedTip: "Try to practice active listening by summarizing what others say before responding.",
      };
    }

    default:
      return { message: "Content generated successfully" };
  }
}
