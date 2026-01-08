import Groq from 'groq-sdk';

let groqClient: Groq | null = null;

function getGroqClient() {
    if (!groqClient) {
        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) {
            throw new Error('GROQ_API_KEY is missing. Please set it in your environment variables.');
        }
        groqClient = new Groq({ apiKey });
    }
    return groqClient;
}

export async function transcribeAudio(file: File) {
    const groq = getGroqClient();

    // Groq transcription requires a specific File-like object or Buffer
    const transcription = await groq.audio.transcriptions.create({
        file: file,
        model: 'whisper-large-v3',
    });
    return transcription.text;
}

export async function summarizeTranscript(transcript: string) {
    const groq = getGroqClient();
    const response = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
            {
                role: 'system',
                content: `Anda adalah asisten notulen profesional. Tugas Anda adalah menganalisis transkrip percakapan rapat dan mengekstrak poin-poin penting dalam format JSON yang rapi. 
        Harap identifikasi:
        1. Ringkasan singkat pertemuan (summary).
        2. Keputusan yang diambil (decisions - dalam bentuk array string).
        3. Daftar tindakan lanjut (action_items - array object dengan properti 'task' dan 'pic').
        4. Status proyek atau progres lapangan yang dilaporkan (project_progress).
        
        WAJIB mengembalikan hanya dalam format JSON valid.`
            },
            {
                role: 'user',
                content: `Berikut adalah transkripnya: \n\n${transcript}`
            }
        ],
        response_format: { type: 'json_object' },
    });

    return JSON.parse(response.choices[0].message.content || '{}');
}
