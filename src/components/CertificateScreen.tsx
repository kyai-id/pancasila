import React, { useEffect, useRef } from 'react';
import { IconAwardSeal, IconGatePortal, IconResetBoard } from './BespokeIcons';

interface CertificateScreenProps {
  playerName: string;
  playerClass: string;
  totalScore: number;
  accuracy: number;
  onBackToGate: () => void;
  onPlayAgain: () => void;
}

export const CertificateScreen: React.FC<CertificateScreenProps> = ({
  playerName,
  playerClass,
  totalScore,
  accuracy,
  onBackToGate,
  onPlayAgain,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const g = c.getContext('2d');
    if (!g) return;

    const W = c.width;
    const H = c.height;

    // Rich Dark Obsidian & Gold Nusantara Certificate Backdrop
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0B0F17');
    bg.addColorStop(0.5, '#111827');
    bg.addColorStop(1, '#0F172A');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Subtle Radial Golden Glow
    const glow = g.createRadialGradient(W / 2, H / 2 - 40, 40, W / 2, H / 2, 540);
    glow.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
    glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);

    // Outer & Inner Double Gold Filigree Frame
    g.strokeStyle = '#D97706';
    g.lineWidth = 10;
    g.strokeRect(32, 32, W - 64, H - 64);

    g.strokeStyle = '#F59E0B';
    g.lineWidth = 2.5;
    g.strokeRect(50, 50, W - 100, H - 100);

    // Corner Nusantara Diamond Seals
    const corners = [
      [68, 68],
      [W - 68, 68],
      [68, H - 68],
      [W - 68, H - 68],
    ];
    corners.forEach(([cx, cy]) => {
      g.save();
      g.translate(cx, cy);
      g.rotate(Math.PI / 4);
      g.fillStyle = '#F59E0B';
      g.fillRect(-10, -10, 20, 20);
      g.strokeStyle = '#FDE68A';
      g.lineWidth = 2;
      g.strokeRect(-14, -14, 28, 28);
      g.restore();
    });

    // Top Kicker
    g.fillStyle = '#F59E0B';
    g.font = '700 20px "Plus Jakarta Sans", sans-serif';
    g.textAlign = 'center';
    g.fillText(
      'EVALUASI SUMATIF AKHIR SEMESTER · PENDIDIKAN PANCASILA KELAS 4',
      W / 2,
      125
    );

    // Main Certificate Title
    g.fillStyle = '#F8FAFC';
    g.font = '800 54px "Bricolage Grotesque", sans-serif';
    g.fillText('SERTIFIKAT APRESIASI', W / 2, 195);

    g.fillStyle = '#94A3B8';
    g.font = '600 22px "Plus Jakarta Sans", sans-serif';
    g.fillText('Diberikan dengan penuh kebanggaan kepada:', W / 2, 252);

    // Student Name & Class
    const displayName = (playerName || 'Pejuang Harmoni').toUpperCase();
    g.fillStyle = '#FBBF24';
    g.font = '800 48px "Bricolage Grotesque", sans-serif';
    g.fillText(displayName, W / 2, 322);

    g.fillStyle = '#38BDF8';
    g.font = '700 25px "Plus Jakarta Sans", sans-serif';
    g.fillText(`Kelas ${playerClass || '4A'} · Kabupaten Pamekasan`, W / 2, 368);

    // Divider Line
    g.strokeStyle = 'rgba(245, 158, 11, 0.45)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(220, 398);
    g.lineTo(W - 220, 398);
    g.stroke();

    // Predicate & Score
    const predicate =
      totalScore >= 4500
        ? 'DUTA HARMONI PANCASILA UTAMA'
        : totalScore >= 2800
        ? 'PELOPOR DISIPLIN & PANCASILA MUDA'
        : 'SAHABAT HARMONI PANCASILA';

    g.fillStyle = '#34D399';
    g.font = '800 28px "Bricolage Grotesque", sans-serif';
    g.fillText(`Predikat: ${predicate}`, W / 2, 448);

    g.fillStyle = '#F8FAFC';
    g.font = '700 24px "JetBrains Mono", monospace';
    g.fillText(`Total Skor: ${totalScore} Poin   ·   Akurasi Pemahaman: ${accuracy}%`, W / 2, 496);

    // Motivational Citation (No teacher name as required)
    g.fillStyle = '#CBD5E1';
    g.font = '500 21px "Plus Jakarta Sans", sans-serif';
    g.fillText(
      'Selamat! Kamu telah menuntaskan seluruh misi Sambung Menyambung pada Pintu Pancasila,',
      W / 2,
      560
    );
    g.fillText(
      'Aturan, Hak & Kewajiban, serta Proyek Komitmen dengan jujur, cermat, dan tangguh.',
      W / 2,
      594
    );
    g.fillText(
      'Teruslah menjadi teladan kebaikan bagi keluarga, sekolah, dan bangsa Indonesia!',
      W / 2,
      628
    );

    const dateStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    g.fillStyle = '#94A3B8';
    g.font = '700 18px "Plus Jakarta Sans", sans-serif';
    g.fillText(`Diterbitkan pada ${dateStr} · Sambung Menyambung`, W / 2, 712);

    g.fillStyle = '#64748B';
    g.font = '600 15px "Plus Jakarta Sans", sans-serif';
    g.fillText('studihome.id @ copyright', W / 2, 750);
  }, [playerName, playerClass, totalScore, accuracy]);

  const handleDownloadPNG = () => {
    const c = canvasRef.current;
    if (!c) return;
    const link = document.createElement('a');
    const safeName = (playerName || 'Murid').replace(/\s+/g, '_');
    link.download = `Sertifikat_Sambung_Menyambung_${safeName}.png`;
    link.href = c.toDataURL('image/png');
    link.click();
  };

  return (
    <section
      id="printableSection"
      className="fixed inset-0 z-30 flex flex-col items-center justify-between p-4 sm:p-6 overflow-y-auto custom-scroll bg-[#0B0F17]/95"
    >
      <div className="h-10 shrink-0" />

      <div className="w-full max-w-4xl mx-auto my-auto flex flex-col items-center gap-5">
        <div className="hud-surface p-3 sm:p-4 rounded-2xl w-full">
          <canvas
            ref={canvasRef}
            width={1200}
            height={820}
            className="w-full h-auto rounded-xl block border border-amber-500/30"
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleDownloadPNG}
            className="tactile-btn px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-sm sm:text-base flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <IconAwardSeal className="w-5 h-5" />
            <span>Unduh Sertifikat (PNG)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="tactile-btn px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-sm sm:text-base flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span>Cetak Sertifikat</span>
          </button>

          <button
            type="button"
            onClick={onBackToGate}
            className="tactile-btn px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-display font-bold text-sm sm:text-base flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <IconGatePortal className="w-5 h-5 text-amber-400" />
            <span>Kembali ke Gerbang</span>
          </button>

          <button
            type="button"
            onClick={onPlayAgain}
            className="tactile-btn px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm sm:text-base flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <IconResetBoard className="w-5 h-5" />
            <span>Main Lagi</span>
          </button>
        </div>
      </div>

      <footer className="text-center py-2 text-xs font-semibold text-slate-400">
        studihome.id @ copyright
      </footer>
    </section>
  );
};
