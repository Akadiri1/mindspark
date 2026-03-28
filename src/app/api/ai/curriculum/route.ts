import { NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { prisma } from "@/lib/db";

interface Topic {
  name: string;
  completed: boolean;
  locked: boolean;
}

interface Subject {
  name: string;
  icon: string;
  color: string;
  topics: Topic[];
}

interface TermData {
  term1: Subject[];
  term2: Subject[];
  term3: Subject[];
}

export async function GET() {
  try {
    const session = await verifySession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { grade: true, gradeLevel: true, profileData: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const grade = user.grade || "Primary 3";
    const gradeLevel = user.gradeLevel || "primary";

    // Check if we have cached curriculum in profileData
    let profileObj: Record<string, unknown> = {};
    if (user.profileData) {
      try {
        profileObj = JSON.parse(user.profileData);
        if (
          profileObj.cachedCurriculum &&
          profileObj.cachedCurriculumGrade === grade
        ) {
          return NextResponse.json({
            curriculum: profileObj.cachedCurriculum,
            grade,
            gradeLevel,
            source: "cached",
          });
        }
      } catch {
        // Invalid JSON, continue
      }
    }

    // Try AI generation
    const apiKey = process.env.OPENAI_API_KEY;
    let curriculum: TermData;

    if (apiKey) {
      try {
        const prompt = buildPrompt(grade, gradeLevel);
        const response = await fetch(
          "https://api.openai.com/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: "gpt-4o",
              temperature: 0.7,
              messages: [
                {
                  role: "system",
                  content:
                    "You are an expert education curriculum designer. Return ONLY valid JSON, no markdown or explanation.",
                },
                { role: "user", content: prompt },
              ],
            }),
          }
        );

        const data = await response.json();
        const content = data.choices[0].message.content;

        // Parse AI response - strip markdown fences if present
        const cleaned = content
          .replace(/```json\s*/g, "")
          .replace(/```\s*/g, "")
          .trim();
        curriculum = JSON.parse(cleaned);
      } catch (err) {
        console.error("AI curriculum generation failed, using fallback:", err);
        curriculum = generateFallbackCurriculum(grade, gradeLevel);
      }
    } else {
      curriculum = generateFallbackCurriculum(grade, gradeLevel);
    }

    // Cache in profileData
    profileObj.cachedCurriculum = curriculum;
    profileObj.cachedCurriculumGrade = grade;

    await prisma.user.update({
      where: { id: session.userId },
      data: { profileData: JSON.stringify(profileObj) },
    });

    return NextResponse.json({
      curriculum,
      grade,
      gradeLevel,
      source: apiKey ? "ai" : "generated",
    });
  } catch (error) {
    console.error("Curriculum API error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Force regenerate curriculum
export async function POST() {
  try {
    const session = await verifySession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Clear cached curriculum
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { profileData: true },
    });

    if (user?.profileData) {
      try {
        const profileObj = JSON.parse(user.profileData);
        delete profileObj.cachedCurriculum;
        delete profileObj.cachedCurriculumGrade;
        await prisma.user.update({
          where: { id: session.userId },
          data: { profileData: JSON.stringify(profileObj) },
        });
      } catch {
        // ignore
      }
    }

    // Re-fetch via GET logic by redirecting
    return NextResponse.json({ cleared: true });
  } catch (error) {
    console.error("Curriculum clear error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

function buildPrompt(grade: string, gradeLevel: string): string {
  return `Generate a comprehensive school curriculum for a student in "${grade}" (level: ${gradeLevel}).

Return a JSON object with this exact structure:
{
  "term1": [subjects...],
  "term2": [subjects...],
  "term3": [subjects...]
}

Each subject must have:
{
  "name": "Subject Name",
  "icon": "one of: Calculator, BookOpen, Microscope, Globe, Palette, Music, Code, Atom, BookMarked, Scale, Heart, Cpu",
  "color": "one of: from-blue-500 to-indigo-500, from-green-500 to-emerald-500, from-purple-500 to-violet-500, from-orange-500 to-red-500, from-pink-500 to-rose-500, from-cyan-500 to-teal-500, from-amber-500 to-yellow-500, from-red-500 to-pink-500",
  "topics": [
    { "name": "Topic Name", "completed": false, "locked": false }
  ]
}

Requirements:
- ${gradeLevel === "kindergarten" ? "4-5 subjects with 3-4 simple topics each (colors, shapes, letters, numbers, etc.)" : ""}
- ${gradeLevel === "primary" ? "5-6 subjects with 5-7 topics each appropriate for " + grade : ""}
- ${gradeLevel === "secondary" ? "6-8 subjects with 6-8 topics each at secondary school level for " + grade : ""}
- ${gradeLevel === "university" ? "5-6 courses with 6-10 topics each at university level for " + grade : ""}
- Term 1 should have all subjects with full topics
- Term 2 should continue with advanced topics (all locked: true)
- Term 3 should have review/assessment topics (all locked: true)
- Make topics specific and educational, not generic
- Only term1 first 2-3 topics per subject should have locked: false, rest locked: true`;
}

function generateFallbackCurriculum(
  grade: string,
  gradeLevel: string
): TermData {
  const curriculumMap: Record<string, () => TermData> = {
    kindergarten: () => ({
      term1: [
        {
          name: "Numbers & Counting",
          icon: "Calculator",
          color: "from-blue-500 to-indigo-500",
          topics: [
            { name: "Counting 1-10", completed: false, locked: false },
            { name: "Recognizing Numbers", completed: false, locked: false },
            { name: "Counting Objects", completed: false, locked: true },
            { name: "Number Tracing", completed: false, locked: true },
          ],
        },
        {
          name: "Letters & Sounds",
          icon: "BookOpen",
          color: "from-green-500 to-emerald-500",
          topics: [
            { name: "Uppercase Letters A-M", completed: false, locked: false },
            { name: "Uppercase Letters N-Z", completed: false, locked: false },
            { name: "Lowercase Letters", completed: false, locked: true },
            { name: "Letter Sounds (Phonics)", completed: false, locked: true },
          ],
        },
        {
          name: "Colors & Shapes",
          icon: "Palette",
          color: "from-pink-500 to-rose-500",
          topics: [
            { name: "Primary Colors", completed: false, locked: false },
            {
              name: "Basic Shapes (Circle, Square, Triangle)",
              completed: false,
              locked: false,
            },
            { name: "Secondary Colors", completed: false, locked: true },
            { name: "3D Shapes", completed: false, locked: true },
          ],
        },
        {
          name: "Nature & Science",
          icon: "Microscope",
          color: "from-cyan-500 to-teal-500",
          topics: [
            { name: "Animals and Their Sounds", completed: false, locked: false },
            { name: "Parts of the Body", completed: false, locked: false },
            { name: "Weather & Seasons", completed: false, locked: true },
          ],
        },
      ],
      term2: [
        {
          name: "Numbers & Counting",
          icon: "Calculator",
          color: "from-blue-500 to-indigo-500",
          topics: [
            { name: "Counting 11-20", completed: false, locked: true },
            { name: "Simple Addition", completed: false, locked: true },
            { name: "Comparing Numbers", completed: false, locked: true },
          ],
        },
        {
          name: "Letters & Sounds",
          icon: "BookOpen",
          color: "from-green-500 to-emerald-500",
          topics: [
            { name: "Sight Words", completed: false, locked: true },
            { name: "Simple 3-Letter Words", completed: false, locked: true },
            { name: "Rhyming Words", completed: false, locked: true },
          ],
        },
      ],
      term3: [
        {
          name: "Numbers & Counting",
          icon: "Calculator",
          color: "from-blue-500 to-indigo-500",
          topics: [
            { name: "End of Year Number Review", completed: false, locked: true },
          ],
        },
        {
          name: "Letters & Sounds",
          icon: "BookOpen",
          color: "from-green-500 to-emerald-500",
          topics: [
            { name: "End of Year Reading Review", completed: false, locked: true },
          ],
        },
      ],
    }),

    primary: () => {
      const gradeNum = parseInt(grade.replace(/\D/g, "")) || 3;
      return {
        term1: [
          {
            name: "Mathematics",
            icon: "Calculator",
            color: "from-blue-500 to-indigo-500",
            topics: getPrimaryMathTopics(gradeNum),
          },
          {
            name: "English Language",
            icon: "BookOpen",
            color: "from-green-500 to-emerald-500",
            topics: getPrimaryEnglishTopics(gradeNum),
          },
          {
            name: "Basic Science",
            icon: "Microscope",
            color: "from-purple-500 to-violet-500",
            topics: getPrimaryScienceTopics(gradeNum),
          },
          {
            name: "Social Studies",
            icon: "Globe",
            color: "from-orange-500 to-red-500",
            topics: [
              { name: "Our Community & Leaders", completed: false, locked: false },
              { name: "Nigerian States & Capitals", completed: false, locked: false },
              { name: "Cultural Heritage", completed: false, locked: true },
              { name: "Transport & Communication", completed: false, locked: true },
              { name: "National Symbols", completed: false, locked: true },
            ],
          },
          {
            name: "Creative Arts",
            icon: "Palette",
            color: "from-pink-500 to-rose-500",
            topics: [
              { name: "Drawing & Painting", completed: false, locked: false },
              { name: "Music & Rhythm", completed: false, locked: false },
              { name: "Paper Craft & Design", completed: false, locked: true },
              { name: "Traditional Art Forms", completed: false, locked: true },
            ],
          },
        ],
        term2: [
          {
            name: "Mathematics",
            icon: "Calculator",
            color: "from-blue-500 to-indigo-500",
            topics: [
              { name: `Advanced ${gradeNum <= 3 ? "Multiplication" : "Fractions"}`, completed: false, locked: true },
              { name: `${gradeNum <= 3 ? "Division Basics" : "Decimals & Percentages"}`, completed: false, locked: true },
              { name: "Measurement & Geometry", completed: false, locked: true },
              { name: "Data Handling", completed: false, locked: true },
            ],
          },
          {
            name: "English Language",
            icon: "BookOpen",
            color: "from-green-500 to-emerald-500",
            topics: [
              { name: "Essay Writing", completed: false, locked: true },
              { name: "Comprehension Passages", completed: false, locked: true },
              { name: "Oral English & Diction", completed: false, locked: true },
            ],
          },
        ],
        term3: [
          {
            name: "Mathematics",
            icon: "Calculator",
            color: "from-blue-500 to-indigo-500",
            topics: [
              { name: "End of Year Math Review", completed: false, locked: true },
              { name: "Problem Solving Challenge", completed: false, locked: true },
            ],
          },
          {
            name: "English Language",
            icon: "BookOpen",
            color: "from-green-500 to-emerald-500",
            topics: [
              { name: "End of Year English Review", completed: false, locked: true },
              { name: "Spelling Bee Preparation", completed: false, locked: true },
            ],
          },
        ],
      };
    },

    secondary: () => ({
      term1: [
        {
          name: "Mathematics",
          icon: "Calculator",
          color: "from-blue-500 to-indigo-500",
          topics: getSecondaryMathTopics(grade),
        },
        {
          name: "English Language",
          icon: "BookOpen",
          color: "from-green-500 to-emerald-500",
          topics: [
            { name: "Comprehension & Summary", completed: false, locked: false },
            { name: "Essay Writing (Narrative)", completed: false, locked: false },
            { name: "Parts of Speech (Advanced)", completed: false, locked: true },
            { name: "Vocabulary Development", completed: false, locked: true },
            { name: "Oral English", completed: false, locked: true },
            { name: "Literature: Prose", completed: false, locked: true },
          ],
        },
        {
          name: "Physics",
          icon: "Atom",
          color: "from-cyan-500 to-teal-500",
          topics: [
            { name: "Measurement & Units", completed: false, locked: false },
            { name: "Motion & Speed", completed: false, locked: false },
            { name: "Forces & Pressure", completed: false, locked: true },
            { name: "Energy & Work", completed: false, locked: true },
            { name: "Heat & Temperature", completed: false, locked: true },
          ],
        },
        {
          name: "Chemistry",
          icon: "Microscope",
          color: "from-purple-500 to-violet-500",
          topics: [
            { name: "Introduction to Chemistry", completed: false, locked: false },
            { name: "States of Matter", completed: false, locked: false },
            { name: "Elements & Compounds", completed: false, locked: true },
            { name: "Atomic Structure", completed: false, locked: true },
            { name: "Chemical Reactions", completed: false, locked: true },
          ],
        },
        {
          name: "Biology",
          icon: "Heart",
          color: "from-red-500 to-pink-500",
          topics: [
            { name: "Cell Biology", completed: false, locked: false },
            { name: "Classification of Living Things", completed: false, locked: false },
            { name: "Human Body Systems", completed: false, locked: true },
            { name: "Ecology & Environment", completed: false, locked: true },
            { name: "Reproduction", completed: false, locked: true },
          ],
        },
        {
          name: "Computer Science",
          icon: "Cpu",
          color: "from-amber-500 to-yellow-500",
          topics: [
            { name: "Introduction to Computers", completed: false, locked: false },
            { name: "Binary & Number Systems", completed: false, locked: false },
            { name: "Basic Programming Logic", completed: false, locked: true },
            { name: "Internet & Networking", completed: false, locked: true },
          ],
        },
      ],
      term2: [
        {
          name: "Mathematics",
          icon: "Calculator",
          color: "from-blue-500 to-indigo-500",
          topics: [
            { name: "Trigonometry", completed: false, locked: true },
            { name: "Statistics & Probability", completed: false, locked: true },
            { name: "Coordinate Geometry", completed: false, locked: true },
          ],
        },
        {
          name: "English Language",
          icon: "BookOpen",
          color: "from-green-500 to-emerald-500",
          topics: [
            { name: "Essay Writing (Argumentative)", completed: false, locked: true },
            { name: "Literature: Drama", completed: false, locked: true },
            { name: "Figures of Speech", completed: false, locked: true },
          ],
        },
      ],
      term3: [
        {
          name: "Mathematics",
          icon: "Calculator",
          color: "from-blue-500 to-indigo-500",
          topics: [
            { name: "Exam Revision & Practice", completed: false, locked: true },
          ],
        },
      ],
    }),

    university: () => ({
      term1: [
        {
          name: "Core Course I",
          icon: "BookMarked",
          color: "from-blue-500 to-indigo-500",
          topics: [
            { name: "Introduction & Fundamentals", completed: false, locked: false },
            { name: "Theoretical Framework", completed: false, locked: false },
            { name: "Research Methods", completed: false, locked: true },
            { name: "Case Studies & Applications", completed: false, locked: true },
            { name: "Advanced Concepts", completed: false, locked: true },
            { name: "Mid-Semester Project", completed: false, locked: true },
          ],
        },
        {
          name: "Core Course II",
          icon: "Code",
          color: "from-green-500 to-emerald-500",
          topics: [
            { name: "Foundations & Principles", completed: false, locked: false },
            { name: "Practical Applications", completed: false, locked: false },
            { name: "Lab Work & Experiments", completed: false, locked: true },
            { name: "Analysis & Report Writing", completed: false, locked: true },
            { name: "Final Presentation", completed: false, locked: true },
          ],
        },
        {
          name: "Elective Course",
          icon: "Globe",
          color: "from-purple-500 to-violet-500",
          topics: [
            { name: "Survey of the Field", completed: false, locked: false },
            { name: "Key Theories & Debates", completed: false, locked: false },
            { name: "Contemporary Issues", completed: false, locked: true },
            { name: "Seminar Discussions", completed: false, locked: true },
          ],
        },
        {
          name: "General Studies",
          icon: "Scale",
          color: "from-orange-500 to-red-500",
          topics: [
            { name: "Communication Skills", completed: false, locked: false },
            { name: "Critical Thinking", completed: false, locked: false },
            { name: "Ethics & Society", completed: false, locked: true },
            { name: "Entrepreneurship", completed: false, locked: true },
          ],
        },
      ],
      term2: [
        {
          name: "Core Course I",
          icon: "BookMarked",
          color: "from-blue-500 to-indigo-500",
          topics: [
            { name: "Advanced Theory", completed: false, locked: true },
            { name: "Semester Project", completed: false, locked: true },
            { name: "Final Examination Prep", completed: false, locked: true },
          ],
        },
        {
          name: "Core Course II",
          icon: "Code",
          color: "from-green-500 to-emerald-500",
          topics: [
            { name: "Capstone Project", completed: false, locked: true },
            { name: "Peer Review", completed: false, locked: true },
          ],
        },
      ],
      term3: [
        {
          name: "Research & Assessment",
          icon: "BookMarked",
          color: "from-blue-500 to-indigo-500",
          topics: [
            { name: "Final Research Paper", completed: false, locked: true },
            { name: "Comprehensive Assessment", completed: false, locked: true },
          ],
        },
      ],
    }),
  };

  const generator = curriculumMap[gradeLevel] || curriculumMap.primary;
  return generator!();
}

function getPrimaryMathTopics(gradeNum: number): Topic[] {
  if (gradeNum <= 2) {
    return [
      { name: "Counting & Number Recognition (1-100)", completed: false, locked: false },
      { name: "Addition of 2-digit Numbers", completed: false, locked: false },
      { name: "Subtraction of 2-digit Numbers", completed: false, locked: true },
      { name: "Introduction to Multiplication", completed: false, locked: true },
      { name: "Shapes & Patterns", completed: false, locked: true },
      { name: "Telling Time", completed: false, locked: true },
    ];
  }
  if (gradeNum <= 4) {
    return [
      { name: "Multiplication Tables (1-12)", completed: false, locked: false },
      { name: "Long Division", completed: false, locked: false },
      { name: "Introduction to Fractions", completed: false, locked: true },
      { name: "Money & Shopping Calculations", completed: false, locked: true },
      { name: "Perimeter & Area", completed: false, locked: true },
      { name: "Word Problems", completed: false, locked: true },
    ];
  }
  return [
    { name: "Fractions, Decimals & Percentages", completed: false, locked: false },
    { name: "Ratio & Proportion", completed: false, locked: false },
    { name: "Algebra Basics", completed: false, locked: true },
    { name: "Geometry: Angles & Triangles", completed: false, locked: true },
    { name: "Data Collection & Graphs", completed: false, locked: true },
    { name: "Probability Basics", completed: false, locked: true },
  ];
}

function getPrimaryEnglishTopics(gradeNum: number): Topic[] {
  if (gradeNum <= 2) {
    return [
      { name: "Phonics & Word Building", completed: false, locked: false },
      { name: "Sentence Construction", completed: false, locked: false },
      { name: "Nouns & Verbs", completed: false, locked: true },
      { name: "Reading Comprehension", completed: false, locked: true },
      { name: "Handwriting Practice", completed: false, locked: true },
    ];
  }
  if (gradeNum <= 4) {
    return [
      { name: "Parts of Speech (Nouns, Verbs, Adjectives)", completed: false, locked: false },
      { name: "Reading Comprehension", completed: false, locked: false },
      { name: "Paragraph Writing", completed: false, locked: true },
      { name: "Spelling & Vocabulary", completed: false, locked: true },
      { name: "Creative Writing: Short Stories", completed: false, locked: true },
      { name: "Grammar: Tenses", completed: false, locked: true },
    ];
  }
  return [
    { name: "Advanced Grammar & Syntax", completed: false, locked: false },
    { name: "Essay Writing (Descriptive)", completed: false, locked: false },
    { name: "Comprehension & Summary", completed: false, locked: true },
    { name: "Vocabulary & Word Power", completed: false, locked: true },
    { name: "Letter Writing (Formal & Informal)", completed: false, locked: true },
    { name: "Literature: Short Stories", completed: false, locked: true },
  ];
}

function getPrimaryScienceTopics(gradeNum: number): Topic[] {
  if (gradeNum <= 2) {
    return [
      { name: "Living and Non-Living Things", completed: false, locked: false },
      { name: "Parts of the Human Body", completed: false, locked: false },
      { name: "Animals and Their Homes", completed: false, locked: true },
      { name: "Plants Around Us", completed: false, locked: true },
    ];
  }
  if (gradeNum <= 4) {
    return [
      { name: "The Human Body Systems", completed: false, locked: false },
      { name: "Plants: Photosynthesis", completed: false, locked: false },
      { name: "The Water Cycle", completed: false, locked: true },
      { name: "Simple Machines", completed: false, locked: true },
      { name: "The Solar System", completed: false, locked: true },
    ];
  }
  return [
    { name: "Matter & Its Properties", completed: false, locked: false },
    { name: "Force, Energy & Motion", completed: false, locked: false },
    { name: "Human Reproductive System", completed: false, locked: true },
    { name: "Ecosystems & Food Chains", completed: false, locked: true },
    { name: "Electricity & Magnetism", completed: false, locked: true },
  ];
}

function getSecondaryMathTopics(grade: string): Topic[] {
  const g = grade.toLowerCase();
  if (g.includes("jss 1") || g.includes("jss1")) {
    return [
      { name: "Number Bases", completed: false, locked: false },
      { name: "Whole Numbers & Operations", completed: false, locked: false },
      { name: "Algebraic Expressions", completed: false, locked: true },
      { name: "Geometry: Lines & Angles", completed: false, locked: true },
      { name: "Statistics: Data Collection", completed: false, locked: true },
    ];
  }
  if (g.includes("jss")) {
    return [
      { name: "Indices & Standard Form", completed: false, locked: false },
      { name: "Linear Equations", completed: false, locked: false },
      { name: "Simultaneous Equations", completed: false, locked: true },
      { name: "Mensuration (Area & Volume)", completed: false, locked: true },
      { name: "Trigonometric Ratios", completed: false, locked: true },
    ];
  }
  if (g.includes("sss 1") || g.includes("sss1")) {
    return [
      { name: "Quadratic Equations", completed: false, locked: false },
      { name: "Logarithms", completed: false, locked: false },
      { name: "Sets & Venn Diagrams", completed: false, locked: true },
      { name: "Surds", completed: false, locked: true },
      { name: "Matrices", completed: false, locked: true },
      { name: "Sequence & Series", completed: false, locked: true },
    ];
  }
  return [
    { name: "Differentiation (Calculus)", completed: false, locked: false },
    { name: "Integration", completed: false, locked: false },
    { name: "Permutation & Combination", completed: false, locked: true },
    { name: "Probability", completed: false, locked: true },
    { name: "Vectors in 2D", completed: false, locked: true },
    { name: "Coordinate Geometry", completed: false, locked: true },
  ];
}
