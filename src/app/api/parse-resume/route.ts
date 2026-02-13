import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Helper to safely get the PDF parser function
const getPdfParser = () => {
    try {
        const mod = require('pdf-parse');
        if (typeof mod === 'function') return mod;
        if (mod.default && typeof mod.default === 'function') return mod.default;
        return mod;
    } catch (e) {
        console.error("Error loading pdf-parse:", e);
        return null;
    }
};

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get('resume') as File;

        // Ensure we get the text content safely
        let extractedText = '';
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const fileName = file.name.toLowerCase();

        console.log(`Processing file: ${fileName}, Size: ${file.size}`);

        if (fileName.endsWith('.pdf')) {
            const pdfParser = getPdfParser();
            if (pdfParser) {
                try {
                    const data = await pdfParser(buffer);
                    extractedText = data.text;
                    console.log(`PDF Extraction Success. Text Length: ${extractedText.length}`);
                } catch (e: any) {
                    console.error("PDF Parse execution failed:", e);
                    return NextResponse.json(
                        { success: false, error: 'Could not extract text from this PDF. It might be image-based. Please try converting to .txt or using a different format.' },
                        { status: 400 }
                    );
                }
            } else {
                return NextResponse.json(
                    { success: false, error: 'PDF Parser library not available.' },
                    { status: 500 }
                );
            }
        } else if (fileName.endsWith('.docx')) {
            try {
                const mammoth = require('mammoth');
                const result = await mammoth.extractRawText({ buffer });
                extractedText = result.value;
                console.log(`DOCX Extraction Success. Text Length: ${extractedText.length}`);
            } catch (e) {
                return NextResponse.json(
                    { success: false, error: 'Failed to parse DOCX file.' },
                    { status: 500 }
                );
            }
        } else {
            // Text file
            extractedText = buffer.toString('utf-8');
            console.log(`TXT Extraction Success. Text Length: ${extractedText.length}`);
        }

        // Validate extracted text
        if (!extractedText || extractedText.trim().length < 20) {
            console.error("Extracted text is too short or empty");
            return NextResponse.json(
                { success: false, error: 'The file appears to be empty or unreadable. Please check the file content.' },
                { status: 400 }
            );
        }

        const prompt = `
You are an expert technical recruiter matching candidates to jobs.
Analyze the following resume text.

Resume Content:
${extractedText.substring(0, 10000)}

TASK:
Extract the candidate's core technical profile.
Be extremely generous in extracting skills. Look for:
- Programming Languages (Java, Python, JS, etc.)
- Frameworks (React, Spring, Docker, etc.)
- Tools & Platforms (AWS, Git, Linux, etc.)
- Concepts (Agile, CI/CD, OOP, etc.)

Even if they are mentioned in passing or projects, include them.

Return a JSON with:
{
  "skills": string[], // All technical skills found
  "education": string, // Summary of education
  "experience": string, // Summary of experience
  "name": string, // Candidate name
  "summary": string // Professional summary
}
`;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                { role: "system", content: "You are a helpful assistant that returns JSON." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" },
            temperature: 0.2,
        });

        const extractedData = JSON.parse(completion.choices[0].message.content || '{}');
        console.log("AI Extraction Results:", JSON.stringify(extractedData, null, 2));

        if (!extractedData.skills || extractedData.skills.length === 0) {
            console.warn("AI found no skills");
        }

        return NextResponse.json({
            success: true,
            data: {
                ...extractedData,
                rawText: extractedText.substring(0, 500) + '...'
            }
        });

    } catch (error: any) {
        console.error('Resume parsing error:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to process resume' },
            { status: 500 }
        );
    }
}
