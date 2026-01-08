import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function transcribeAudio(file: File) {
    // OpenAI SDK prefers a Buffer or a stream in Node.js environments
    // openai.toFile converts the file appropriately
    const transcription = await openai.audio.transcriptions.create({
        file: await OpenAI.toFile(Buffer.from(await file.arrayBuffer()), file.name),
        model: 'whisper-1',
    });
    return transcription.text;
}

export async function summarizeTranscript(transcript: string) {
    const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
            {
                role: 'system',
                content: `Anda adalah asisten notulen profesional. Tugas Anda adalah menganalisis transkrip percakapan rapat dan mengekstrak poin-poin penting dalam format JSON yang rapi. 
        Harap identifikasi:
        1. Ringkasan singkat pertemuan.
        2. Keputusan yang diambil (decisions).
        3. Daftar tindakan lanjut (action_items) beserta PIC (jika ada).
        4. Status proyek atau progres lapangan yang dilaporkan.`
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
