import { GoogleGenAI } from "@google/genai";
import { NewsItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateLessonSummary = async (subject: string, rawNotes: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Buatkan ringkasan pembelajaran yang profesional namun mudah dipahami untuk orang tua dan siswa berdasarkan catatan guru berikut.
      Mata Pelajaran: ${subject}
      Catatan Mentah: ${rawNotes}
      
      Buat output dalam 1 paragraf yang padat dan informatif (maksimal 50 kata).`,
    });
    return response.text || "Gagal menghasilkan ringkasan.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Terjadi kesalahan saat menghubungi AI.";
  }
};

export const getEducationNews = async (): Promise<NewsItem[]> => {
  try {
    // Using Search Grounding to find recent education news in Indonesia
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Carikan 3 berita terkini tentang inovasi pendidikan atau tips belajar efektif di Indonesia untuk siswa sekolah.",
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const news: NewsItem[] = [];

    if (chunks) {
      chunks.forEach((chunk) => {
        if (chunk.web?.uri && chunk.web?.title) {
          news.push({
            title: chunk.web.title,
            url: chunk.web.uri,
          });
        }
      });
    }
    
    // Fallback if no structured chunks found or to ensure we have 3 items
    if (news.length === 0) {
       return [
           { title: "Portal Rumah Belajar Kemendikbud", url: "https://belajar.kemdikbud.go.id/" },
           { title: "Info Kurikulum Merdeka", url: "https://kurikulum.kemdikbud.go.id/" }
       ]
    }

    return news.slice(0, 3);
  } catch (error) {
    console.error("Search Error:", error);
    return [];
  }
};

export const generateQuizQuestion = async (topic: string): Promise<string> => {
     try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Buatkan 1 soal kuis pilihan ganda singkat tentang topik "${topic}" beserta jawabannya. Format: Soal, Pilihan A,B,C,D, dan Kunci Jawaban.`,
    });
    return response.text || "Tidak dapat membuat kuis.";
  } catch (error) {
    return "Error generating quiz.";
  }
}
