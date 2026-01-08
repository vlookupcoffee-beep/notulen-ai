import { NextRequest, NextResponse } from 'next/server';
import { transcribeAudio, summarizeTranscript } from '@/lib/ai';

export const config = {
    api: {
        bodyParser: {
            sizeLimit: '10mb',
        },
    },
};

export const maxDuration = 60; // Set timeout to 60 seconds (requires Vercel Pro, but good to have)

export async function POST(req: NextRequest) {
    try {
        console.log('Incoming request to /api/process-audio');
        const formData = await req.formData();
        const audioFile = formData.get('audio') as File;

        if (!audioFile) {
            console.error('No audio file found in form data');
            return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
        }

        console.log(`Audio file received: name=${audioFile.name}, size=${audioFile.size}, type=${audioFile.type}`);

        // 1. Transcribe
        console.log('Starting transcription...');
        const transcript = await transcribeAudio(audioFile);
        console.log('Transcription complete:', transcript.substring(0, 100) + '...');

        // 2. Summarize
        console.log('Starting summarization...');
        const summary = await summarizeTranscript(transcript);
        console.log('Summarization complete');

        return NextResponse.json({
            transcript,
            summary
        });

    } catch (error: any) {
        console.error('API Error detailed:', error);
        // Log the full error object to see what's happening
        if (error.response) {
            console.error('OpenAI API Error Response:', error.response.data);
        }
        return NextResponse.json({
            error: error.message || 'Internal Server Error',
            details: error.stack
        }, { status: 500 });
    }
}
