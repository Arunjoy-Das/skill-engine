import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
    try {
        const { query } = await req.json();

        if (!query) {
            return NextResponse.json({ success: false, error: 'Query is required' }, { status: 400 });
        }

        const prompt = `
      You are an expert educational resource curator.
      The user wants to learn about: "${query}".
      
      Split this input into distinct skills/topics if there are multiple (e.g. "React and Python" -> ["React", "Python"]).
      
      For EACH skill, provide 4 high-quality resource recommendations:
      1. A YouTube search query link for free video tutorials.
      2. The official documentation URL (or Wikipedia/authoritative source if specific docs don't exist).
      3. A Coursera or EdX search/topic link.
      4. A Udemy or similar platform search/topic link.

      Return a JSON object:
      {
        "topics": [
          {
            "skill": "Skill Name",
            "resources": [
              { "platform": "YouTube", "title": "Best Video Tutorials for [Skill]", "url": "https://www.youtube.com/results?search_query=learn+[skill]+crash+course", "isFree": true },
              { "platform": "Documentation", "title": "Official Docs / Guide", "url": "https://...", "isFree": true },
              { "platform": "Coursera", "title": "[Skill] Specializations", "url": "https://www.coursera.org/search?query=[skill]", "isFree": false },
              { "platform": "Udemy", "title": "Top Rated [Skill] Courses", "url": "https://www.udemy.com/courses/search/?src=ukw&q=[skill]", "isFree": false }
            ]
          }
        ]
      }
      
      Ensure the URLs are valid standard search URLs or official homepages. Do not guess deep links to specific videos that might expire.
    `;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [{ role: "system", content: "You are a helpful JSON factory." }, { role: "user", content: prompt }],
            response_format: { type: "json_object" },
            temperature: 0,
        });

        const data = JSON.parse(completion.choices[0].message.content || '{}');

        return NextResponse.json({
            success: true,
            resources: data.topics
        });

    } catch (error: any) {
        console.error('Resource finder error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
