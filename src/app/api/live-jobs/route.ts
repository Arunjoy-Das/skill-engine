import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // Fetch real live jobs from RemoteOK (a friendly public API)
        const response = await fetch('https://remoteok.com/api', {
            headers: {
                'User-Agent': 'Skill-Engine-Educational-Project/1.0'
            },
            next: { revalidate: 300 } // Cache for 5 mins
        });

        if (!response.ok) {
            throw new Error(`RemoteOK API responded with ${response.status}`);
        }

        const data = await response.json();

        // Transform the messy real data into our format
        // RemoteOK returns an array where the first element is legal text, so slice(1)
        const jobs = data.slice(1).map((job: any) => ({
            id: String(job.id),
            source: "RemoteOK", // In a real full scraper, this would be dynamic
            title: job.position,
            company: job.company,
            // RemoteOK tags are basically skills
            rawSkills: job.tags,
            timestamp: new Date(job.date).toLocaleTimeString(),
            url: job.url
        })).slice(0, 15); // Take top 15 freshest jobs

        return NextResponse.json({ success: true, jobs });

    } catch (error: any) {
        console.error('Live scraping error:', error);

        // Fallback to "Real-looking" data if API fails (so user doesn't see broken screen)
        // But the intent is to use the real fetch above
        return NextResponse.json({
            success: false,
            error: error.message,
            fallback: true
        });
    }
}
