"use client";

import { useState, useEffect, useRef } from "react";

type Chat = {
  sender: "user" | "bot";
  text: string;
};

const INTENT_DATA = {
  menu_lengkap: {
    patterns: [
      "apa saja yang tersedia",
      "layanan apa saja",
      "menu",
      "bisa bantu apa",
      "bantuan",
      "fitur",
    ],
    response:
      "Di Klinik Grow-PetCare, kami menyediakan:\n1. Info Klinik\n2. Jadwal Dokter\n3. Berobat & Vaksin\n4. Grooming\n5. Penitipan\n6. Makanan & Alat Pet\n\nSilahkan pilih layanan yang dibutuhkan.\n Jika ada keluhan bisa hubungi kami di 'info lebih lanjut'.",
  },
  info_klinik: {
    patterns: [
      "lokasi dimana",
      "alamatnya",
      "buka jam berapa",
      "kapan tutup",
      "posisi klinik",
      "info klinik",
      "lokasi klinik",
    ],
    response:
      " Grow-Petcare\n Alamat:\nJl. Bahagia No.21, Bandar Lampung\n\nJam Operasional Klinik:\nSenin - Minggu: 08.00 - 21.00 WIB.",
  },
  jadwal_dokter: {
    patterns: [
      "mau ketemu dokter",
      "jadwal dokter",
      "siapa dokter",
      "jam praktik",
      "kapan dokter",
    ],
    response:
      "Jadwal Praktik Dokter:\n1. Dr. Bella: 09.00 - 12.00\n2. Dr. Ahmad: 13.00 - 16.00\n\nSilahkan datang sesuai jam praktik ya!",
  },
  layanan_medis: {
    patterns: [
      "obat pet",
      "vaksin",
      "cek up",
      "berobat",
      "harga vaksin",
      "suntik",
    ],
    response:
      "Layanan Medis:\n- Cek-up: Rp 50.000\n- Vaksin: Mulai Rp 120.000\n\n*Obat tanpa cek-up tersedia langsung di apotek kami.",
  },
  grooming: {
    patterns: ["mandi", "potong rambut", "salon", "grooming", "mandi kutu"],
    response:
      "Paket Grooming:\n- Mandi Sehat: 50rb\n- Mandi Kutu/Jamur: 80rb\n- Potong Bulu: 100rb\n\nMau pesan paket yang mana kak?",
  },
  penitipan: {
    patterns: [
      "titip",
      "pet hotel",
      "nginep",
      "titipan",
      "hotel hewan",
      "penitipan",
    ],
    response:
      "Pet Hotel:\nTarif Rp 75rb/malam (Sudah termasuk makan). Aman & nyaman!\n\nMau titip hewan apa?",
  },
  produk: {
    patterns: [
      "harga makan",
      "harga pasir",
      "harga shampoo",
      "aksesoris",
      "perlengkapan",
      "beli",
    ],
    response:
      "Produk Kami:\n- Royal Canin 400g: 65rb\n- Me-O 1.2kg: 55rb\n- Pasir 5L: 40rb\n- Shampoo: 25rb \n\n Silahkan datang ke klinik untuk pembelian ya! \n \nJika ada yang anda butuhkan lagi, ketik 'Menu' untuk melihat layanan kami.",
  },
  terimakasih: {
    patterns: [
      "terima kasih",
      "terimakasih",
      "makasih",
      "thanks",
      "thank you",
      "oke",
    ],
    response:
      "Sama-sama! Senang bisa membantu Anda dan Pet kesayangan hari ini.",
  },
  bertanya: {
    patterns: ["mau tanya", "nanya dong", "info"],
    response:
      "Silahkan tanyakan layanan apa yang anda ingin tahu! \n\nContoh: Apa saja layanan yang tersedia? Lokasi klinik dimana? Jadwal dokter siapa saja? atau bisa ketik menu untuk daftar layanan.",
  },
  infolebihlanjut: {
    patterns: [
      "info lebih lanjut",
      "sosial media",
      "kontak",
      "instagram",
      "email",
      "wa",
      "telepon",
    ],
    response:
      "Hubungi kami di:\n Email: growpetcare@gmail.com\n IG: @grow-petcare\n WA: 0812-3456-7890",
  },
};

export default function Home() {
  const [message, setMessage] = useState("");
  const [chats, setChats] = useState<Chat[]>([
    {
      sender: "bot",
      text: "Halo! Selamat datang di Grow-PetCare.\nAda yang bisa saya bantu?",
    },
  ]);

  const [step, setStep] = useState("menu");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [chats]);

  const predictIntent = (userInput: string) => {
    const input = userInput.toLowerCase();
    let bestMatch = { intent: "unknown", score: 0 };

    Object.entries(INTENT_DATA).forEach(([intent, data]) => {
      let score = 0;
      data.patterns.forEach((pattern) => {
        if (input.includes(pattern)) score += 2;
        const words = pattern.split(" ");
        words.forEach((word) => {
          if (input.includes(word)) score += 0.4;
        });
      });
      if (score > bestMatch.score) bestMatch = { intent, score };
    });

    return bestMatch.score > 0.8 ? bestMatch.intent : "unknown";
  };

  const handleSend = () => {
    if (!message.trim()) return;

    const userMsg = message.trim();
    setChats((prev) => [...prev, { sender: "user", text: userMsg }]);
    setMessage("");

    setTimeout(() => {
      const botReply = processResponse(userMsg);
      setChats((prev) => [...prev, { sender: "bot", text: botReply }]);
    }, 600);
  };

  const processResponse = (msg: string): string => {
    const input = msg.toLowerCase();

    if (step === "grooming_choice") {
      setStep("menu");
      return `Pilihan yang bagus! Silahkan langsung datang ke Grow-PetCare untuk paket ${msg} tersebut. Jangan lupa bawa kartu member ya! \n\nJika ada yang anda butuhkan lagi, ketik 'Menu' untuk melihat layanan kami.`;
    }

    if (step === "titip_pet") {
      setStep("menu");
      return `Siap! Kamar untuk ${msg} Anda akan kami siapkan. Silahkan bawa ke klinik dan jangan lupa bawa perlengkapan kesayangannya. \n\nJika ada yang anda butuhkan lagi, ketik 'Menu' untuk melihat layanan kami.`;
    }

    const intent = predictIntent(msg);

    if (input.includes("menu") || input === "0") {
      setStep("menu");
      return INTENT_DATA.menu_lengkap.response;
    }

    if (intent === "grooming") {
      setStep("grooming_choice");
      return INTENT_DATA.grooming.response;
    }

    if (intent === "penitipan") {
      setStep("titip_pet");
      return INTENT_DATA.penitipan.response;
    }

    if (intent !== "unknown") {
      return INTENT_DATA[intent as keyof typeof INTENT_DATA].response;
    }

    return "Maaf, saya kurang mengerti. Coba tanyakan 'Layanan apa saja yang tersedia?' atau ketik 'Menu'.";
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FEF9E7]">
      <div className="w-[380px] bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-[#BFD8FF]">
        <div className="bg-[#BFD8FF] p-5 text-center shadow-sm">
          <h1 className="text-blue-800 text-xl font-extrabold">Grow-PetCare</h1>
          <p className="text-blue-600 text-[10px] uppercase tracking-widest font-bold opacity-80">
            Anda dan Pet terhubung bersama kami
          </p>
        </div>

        <div
          ref={scrollRef}
          className="h-[450px] overflow-y-auto p-4 flex flex-col gap-3 bg-white scroll-smooth"
        >
          {chats.map((chat, i) => (
            <div
              key={i}
              className={`flex ${chat.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm shadow-sm whitespace-pre-line ${
                  chat.sender === "user"
                    ? "bg-[#D6E6FF] text-blue-900 rounded-tr-none"
                    : "bg-[#FFF4D1] text-yellow-900 rounded-tl-none border border-yellow-100"
                }`}
              >
                {chat.text}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 bg-gray-50 flex gap-2 border-t border-gray-100">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Tulis pesan..."
            className="flex-1 border-2 border-[#BFD8FF] rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all"
          />
          <button
            onClick={handleSend}
            className="bg-[#BFD8FF] hover:bg-blue-300 text-blue-800 p-2 rounded-full shadow-md transition-all active:scale-90"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </button>
        </div>
      </div>
    </main>
  );
}
