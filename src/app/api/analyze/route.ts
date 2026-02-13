import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
    try {
        const { syllabus, github, role, marketTrends } = await req.json();

        const prompt = `
      You are an expert career counselor and technical architect.
      Analyze the gap between a student's current profile and the current industry requirements for the role of "${role}".

      Input Data:
      1. Target Role: ${role}
      2. Student's Syllabus/Curriculum: ${syllabus}
      3. Student's GitHub/Portfolio: ${github}
      4. Current Market Trends (Sample Job Descriptions): ${JSON.stringify(marketTrends)}

      Task:
      1. Identify missing micro-skills (specific libraries, tools, or concepts) that are in demand but absent or weak in the syllabus/portfolio.
      2. Calculate an "Employability Score" (0-100) based on the match.
      3. Generate a "Bridge Course" roadmap with specific resources (YouTube, Coursera, Documentation) and estimated duration for each missing skill.

      Return ONLY a JSON object with the following structure:
      {
        "employabilityScore": number,
        "gaps": string[],
        "roadmap": [
          { "skill": string, "resource": string, "duration": string }
        ],
        "analysisSummary": string
      }
    `;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [{ role: "system", content: "You are a helpful assistant that returns only JSON. Be precise and consistent in your analysis." }, { role: "user", content: prompt }],
            response_format: { type: "json_object" },
            temperature: 0,
        });

        const result = JSON.parse(completion.choices[0].message.content || '{}');

        return NextResponse.json({
            success: true,
            analysis: result
        });

    } catch (error: any) {
        console.error("OpenAI Error:", error);
        return NextResponse.json({ success: false, error: error.message || "Analysis failed" }, { status: 500 });
    }
}
