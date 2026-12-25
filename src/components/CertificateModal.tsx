import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, ChevronLeft, ChevronRight, X } from 'lucide-react';

export type CertificateVariant = 'left' | 'center' | 'right';

export interface CertificateMeta {
  id: string;
  shortLabel: string;
  kicker: string;
  title: string;
  subtitle: string;
  stamp: string;
  accent: string;
  sealColor: string;
  sealInitials: string;
  signature: string;
  footnote: string;
  getBody: (advisorName: string, answeredCount: number) => string;
  getWallSubtitle: (answeredCount: number) => string;
}

export const CERTIFICATE_POOL: readonly CertificateMeta[] = [
  {
    id: 'fikir-sallamaci',
    shortLabel: 'Fikir Sallamacı',
    kicker: 'ÇÖZÜM SERTİFİKASI',
    title: 'Fikir Sallamacı Sertifikası',
    subtitle: '“Bence öyle yap” ekolünün kurucusu',
    stamp: '%98 ÖZGÜVEN · %2 KANIT',
    accent: '#3E745B',
    sealColor: '#3E745B',
    sealInitials: 'FS',
    signature: 'Mahalle Kahvesi Kurulu',
    footnote: 'Kaynak: İçimden öyle geldi.',
    getBody: (name, count) =>
      `${name}, hiçbir bilimsel veriye veya saha araştırmasına dayanmadan ${count > 0 ? `${count} karar boyunca` : 'ilk andan itibaren'} yüksek özgüvenle fikir sallayarak ortamı rahatlattığı için bu belgeye layık görülmüştür.`,
    getWallSubtitle: (count) => (count > 0 ? `${count} karar` : 'Yüksek Özgüven'),
  },
  {
    id: 'en-iyi-danisman',
    shortLabel: 'En İyi Danışman',
    kicker: 'ONUR BELGESİ',
    title: 'En İyi Danışman Ödülü',
    subtitle: 'Çay eşliğinde kriz yönetimi uzmanı',
    stamp: 'ONAYLI · 5 YILDIZ',
    accent: '#9B7B34',
    sealColor: '#A21D26',
    sealInitials: 'ED',
    signature: 'ikillem Yüksek Heyeti',
    footnote: 'Süre dolunca sorumluluk kabul edilmez.',
    getBody: (name) =>
      `${name}, insanların gece yarısı bile karar veremediği çıkmazlarda soğukkanlılığını koruyup “yazı tura at” demeden nokta atışı yorumlar yaptığı için Yılın En İyi Danışmanı seçilmiştir.`,
    getWallSubtitle: () => 'Yılın Danışmanı',
  },
  {
    id: 'iyi-yonlendiren',
    shortLabel: 'İyi Yönlendiren',
    kicker: 'ÜSTÜN YETENEK',
    title: 'İyi Yönlendiren Belgesi',
    subtitle: '“Yine de sen bilirsin” garantili',
    stamp: 'RİSKSİZ TAVSİYE',
    accent: '#65508A',
    sealColor: '#65508A',
    sealInitials: 'İY',
    signature: 'Ters Köşe Enstitüsü',
    footnote: 'Tutmazsa “demiştim” hakkı saklıdır.',
    getBody: (name) =>
      `${name}, her büyük tavsiyenin sonuna “tabii karar yine senin” cümlesini ustalıkla ekleyerek sıfır riskle maksimum bilgelik dağıttığı için bu onur belgesiyle taçlandırılmıştır.`,
    getWallSubtitle: () => 'Sen Bilirsin™',
  },
  {
    id: 'kotu-sallayan',
    shortLabel: 'Kötü Sallayan',
    kicker: 'UYARI NİTELİĞİNDE',
    title: 'Kötü Sallayan Sertifikası',
    subtitle: 'İyi niyetle ters istikamete gönderen',
    stamp: 'SİGORTA KAPSAMI DIŞI',
    accent: '#9E3232',
    sealColor: '#7F1D1D',
    sealInitials: 'KS',
    signature: 'Hasar Tespit Komisyonu',
    footnote: 'Tavsiyeyi dinleyenlere sabır dilenir.',
    getBody: (name, count) =>
      `${name}, tertemiz bir niyetle masaya oturup ${count > 0 ? `${count} kararda` : 'her fırsatta'} akla gelebilecek en kötü seçeneği büyük bir kararlılıkla savunduğu için bu ibretlik belgeyle ödüllendirilmiştir.`,
    getWallSubtitle: () => 'Büyük Cesaret',
  },
  {
    id: 'iyi-niyetli-batirici',
    shortLabel: 'İyi Niyetli',
    kicker: 'RİSK YÖNETİMİ',
    title: 'İyi Niyetli Batırıcı Ödülü',
    subtitle: '“Ben olsam öyle yapardım” mağduru',
    stamp: 'B PLANI ÖNERİLİR',
    accent: '#A85428',
    sealColor: '#8A3E1A',
    sealInitials: 'İB',
    signature: 'Acil Kurtarma Birimi',
    footnote: 'Sadece manevi destek verir.',
    getBody: (name) =>
      `${name}, kimseyi kırmadan, son derece kibar ve yapıcı bir üslupla en riskli yolu seçtirip sonunda “neyse ki tecrübe oldu” diyerek günü kurtarma başarısını gösterdiği için onurlandırılmıştır.`,
    getWallSubtitle: () => 'Tecrübe Garantili',
  },
  {
    id: 'ters-kose-ustasi',
    shortLabel: 'Ters Köşe',
    kicker: 'STRATEJİ BELGESİ',
    title: 'Ters Köşe Ustası Belgesi',
    subtitle: 'Çoğunluğun tersine yürüyen ruh',
    stamp: 'TERS KÖŞE GARANTİLİ',
    accent: '#365F7A',
    sealColor: '#2A4B61',
    sealInitials: 'TK',
    signature: 'Şanssız Çoğunluk Derneği',
    footnote: 'Tahminler yalnızca eğlence amaçlıdır.',
    getBody: (name) =>
      `${name}, herkesin “bu kesin tutar” dediği anda kaşlarını çatıp tam tersini işaret ederek ortama heyecan, gerilim ve sürpriz kattığı için Ters Köşe Ustası unvanını almıştır.`,
    getWallSubtitle: () => 'Sürpriz Sever',
  },
  {
    id: 'yazi-tura-muhendisi',
    shortLabel: 'Yazı Tura',
    kicker: 'TEKNİK YETERLİLİK',
    title: 'Yazı Tura Mühendisi Belgesi',
    subtitle: 'Bilimsel yöntem olarak madeni para',
    stamp: '%50 ŞANS · %100 HAVA',
    accent: '#2F6F6E',
    sealColor: '#235554',
    sealInitials: 'YT',
    signature: 'İstatistikten Kaçanlar Odası',
    footnote: 'Bozuk para masrafı kişiye aittir.',
    getBody: (name) =>
      `${name}, saatlerce tartışılabilecek dev hayat ikilemlerini tek bir parmak hareketiyle %50 şansa bağlayıp zihinsel enerji tasarrufu rekoru kırdığı için bu belgeye layık görülmüştür.`,
    getWallSubtitle: () => 'Şans Bilimleri',
  },
  {
    id: 'gereksiz-detayci',
    shortLabel: 'Detaycı',
    kicker: 'DERİN DÜŞÜNCE',
    title: 'Gereksiz Detaycı Sertifikası',
    subtitle: 'Basit soruyu felsefeye çeviren',
    stamp: '3 SAAT SONRA CEVAP',
    accent: '#7E5C32',
    sealColor: '#664823',
    sealInitials: 'GD',
    signature: 'Aşırı Analiz Kurulu',
    footnote: 'Dipnotlar 4 sayfa tutmuştur.',
    getBody: (name) =>
      `${name}, “akşam ne yiyelim” seviyesindeki sorulara bile altı maddelik SWOT analizi ve gelecek yılın risk raporunu hazırlayarak zaman kavramını büktüğü için tebrik edilmiştir.`,
    getWallSubtitle: () => 'Ekstra Analiz',
  },
  {
    id: 'hizli-onaylayan',
    shortLabel: 'Hızlı Onaycı',
    kicker: 'REKOR BELGESİ',
    title: 'Gözü Kapalı Onaycı Ödülü',
    subtitle: 'Sorunun sonunu beklemeden tıklayan',
    stamp: '0.3 SANİYEDE KARAR',
    accent: '#4A528A',
    sealColor: '#373E6E',
    sealInitials: 'GO',
    signature: 'Otomatik Pilot Başkanlığı',
    footnote: 'İçeriği sonradan okuma hakkı saklı.',
    getBody: (name, count) =>
      `${name}, düşünme süresini minimumda tutup ${count > 0 ? `${count} kararda` : 'her soruda'} içgüdülerine ışık hızında teslim olarak bekleme sırasını jet gibi erittiği için ödüllendirilmiştir.`,
    getWallSubtitle: () => 'Jet Refleks',
  },
  {
    id: 'kafa-karistiran',
    shortLabel: 'Kafa Karıştırıcı',
    kicker: 'ÖZEL TAKDİR',
    title: 'Kafa Karıştıranlar Onur Ödülü',
    subtitle: 'İki seçeneğin yanına üçüncü ekleyen',
    stamp: 'NETLİK %0 · DRAMA %100',
    accent: '#7A3C6B',
    sealColor: '#5F2B53',
    sealInitials: 'KK',
    signature: 'İki Arada Bir Derede Vakfı',
    footnote: 'Çıkışta daha çok soru doğar.',
    getBody: (name) =>
      `${name}, tek karar almak için kapısına gelen vatandaşları “bir de şu açıdan düşün” diyerek üç yeni ikilemle uğurladığı için bu seçkin onur ödülüne layık görülmüştür.`,
    getWallSubtitle: () => 'Yeni Soru Üretir',
  },
  {
    id: 'bilmeden-hakli',
    shortLabel: 'Şanslı Bilge',
    kicker: 'NADİR BAŞARI',
    title: 'Bilmeden Haklı Çıkan Belgesi',
    subtitle: 'Yanlış hesaptan doğru sonuç bulan',
    stamp: 'TEKRARLANAMAZ BAŞARI',
    accent: '#5A6F32',
    sealColor: '#455625',
    sealInitials: 'BH',
    signature: 'Şanslı Tesadüfler Enstitüsü',
    footnote: 'Bir sonraki tahminde denenmemiştir.',
    getBody: (name) =>
      `${name}, tamamen alakasız bir gerekçeyle şaşırtıcı biçimde en doğru seçeneği bularak istatistik profesörlerini gözyaşlarına boğduğu için bu eşsiz belgeyle taçlandırılmıştır.`,
    getWallSubtitle: () => 'Saf Tesadüf',
  },
  {
    id: 'cay-terapisti',
    shortLabel: 'Çay Terapisti',
    kicker: 'GÖNÜL FERAHLIĞI',
    title: 'Çay Eşliğinde Terapist Ödülü',
    subtitle: 'Sorunu çözmese de iyi gelen',
    stamp: '2 ŞEKER · 0 ÇÖZÜM',
    accent: '#8F6024',
    sealColor: '#734B19',
    sealInitials: 'ÇT',
    signature: 'İnce Belli Federasyonu',
    footnote: 'Çaylar soğumadan karar veriniz.',
    getBody: (name) =>
      `${name}, ortadaki krizi teknik olarak tamamen çözemese de “boş ver, bir çay içelim” yaklaşımıyla masadaki gerginliği sıfıra indirdiği için bu sıcak ödüle layık görülmüştür.`,
    getWallSubtitle: () => 'Taze Demli',
  },
];

export type CertificateTrio = readonly [CertificateMeta, CertificateMeta, CertificateMeta];

const LAST_CERT_COMBO_KEY = 'ikillem_last_cert_combo';

/**
 * Picks 3 distinct certificates randomly on every page load (F5) and avoids
 * immediately repeating the exact trio shown on the previous load.
 */
export function pickRotatingCertificateTrio(): CertificateTrio {
  let prevCombo = '';
  try {
    prevCombo = sessionStorage.getItem(LAST_CERT_COMBO_KEY) ?? '';
  } catch {
    prevCombo = '';
  }

  let selected: CertificateMeta[] = [];
  for (let attempt = 0; attempt < 8; attempt++) {
    const shuffled = [...CERTIFICATE_POOL];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }
    const candidate = shuffled.slice(0, 3);
    const comboKey = candidate.map((c) => c.id).join('|');
    selected = candidate;
    if (comboKey !== prevCombo) {
      break;
    }
  }

  try {
    sessionStorage.setItem(LAST_CERT_COMBO_KEY, selected.map((c) => c.id).join('|'));
  } catch {
    // Ignore storage quota errors
  }

  return [selected[0], selected[1], selected[2]];
}

const SLOT_ORDER: readonly CertificateVariant[] = ['left', 'center', 'right'];

export function getCertificateBySlot(
  trio: CertificateTrio,
  slot: CertificateVariant
): CertificateMeta {
  const idx = SLOT_ORDER.indexOf(slot);
  return trio[idx >= 0 ? idx : 1];
}

// Keep legacy default trio export for convenience
export const CERTIFICATES: CertificateTrio = [
  CERTIFICATE_POOL[0],
  CERTIFICATE_POOL[1],
  CERTIFICATE_POOL[2],
];

interface CertificateModalProps {
  selectedVariant: CertificateVariant | null;
  certificates: CertificateTrio;
  advisorName: string;
  answeredCount: number;
  onSelectVariant: (variant: CertificateVariant) => void;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  selectedVariant,
  certificates,
  advisorName,
  answeredCount,
  onSelectVariant,
  onClose,
}) => {
  const activeIndex = selectedVariant ? SLOT_ORDER.indexOf(selectedVariant) : -1;
  const cert = activeIndex >= 0 ? certificates[activeIndex] : null;

  useEffect(() => {
    if (!selectedVariant) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIdx = (activeIndex + 1) % SLOT_ORDER.length;
        onSelectVariant(SLOT_ORDER[nextIdx]);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIdx = (activeIndex - 1 + SLOT_ORDER.length) % SLOT_ORDER.length;
        onSelectVariant(SLOT_ORDER[prevIdx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, onClose, onSelectVariant, selectedVariant]);

  const handleStep = (delta: number) => {
    if (activeIndex < 0) return;
    const nextIdx = (activeIndex + delta + SLOT_ORDER.length) % SLOT_ORDER.length;
    onSelectVariant(SLOT_ORDER[nextIdx]);
  };

  return (
    <AnimatePresence>
      {cert && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/42 px-4 py-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-modal-title"
          data-testid="certificate-modal"
        >
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, scale: 0.78, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.8 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[460px] rounded-xl bg-[#2F251D] p-3 shadow-[0_28px_80px_rgba(15,15,15,0.38)] sm:p-3.5"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Sertifikayı kapat"
              data-testid="certificate-modal-close"
              className="absolute -top-3 -right-3 z-20 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DED9CF] bg-[#FBF9F5] text-[#191919] shadow-sm transition-colors hover:bg-[#191919] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Prev / Next arrows */}
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Önceki sertifika"
              data-testid="certificate-prev-button"
              className="absolute top-1/2 -left-4 z-20 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#DED9CF] bg-[#FBF9F5] text-[#191919] shadow-sm transition-colors hover:bg-[#191919] hover:text-white sm:inline-flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Sonraki sertifika"
              data-testid="certificate-next-button"
              className="absolute top-1/2 -right-4 z-20 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#DED9CF] bg-[#FBF9F5] text-[#191919] shadow-sm transition-colors hover:bg-[#191919] hover:text-white sm:inline-flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {/* Inner gold mat & parchment card */}
            <div className="rounded-lg bg-[#C9A24B] p-1">
              <div
                className="relative overflow-hidden rounded-[6px] bg-gradient-to-b from-[#FCF8EE] to-[#F1E8D3] px-6 py-7 text-center text-[#191919] sm:px-9 sm:py-8"
                style={{
                  boxShadow: 'inset 0 0 0 2px rgba(25, 25, 25, 0.16)',
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded border-2"
                  style={{ borderColor: cert.accent }}
                />

                {/* Top emblem */}
                <div
                  className="relative mx-auto flex h-11 w-11 items-center justify-center rounded-full text-[#FCF8EE] shadow-xs"
                  style={{ backgroundColor: cert.accent }}
                >
                  <Award className="h-5 w-5" />
                </div>

                <p className="mt-3 text-[10.5px] font-bold tracking-[0.16em] text-[#6B675E]">
                  {cert.kicker}
                </p>

                <h2
                  id="certificate-modal-title"
                  className="mt-1.5 font-serif text-[25px] font-bold leading-[1.16] tracking-[-0.02em] text-[#141414] sm:text-[27px]"
                >
                  {cert.title}
                </h2>
                <p className="mt-1 text-[12.5px] italic text-[#5C5850]">
                  {cert.subtitle}
                </p>

                <div
                  className="mx-auto my-4 h-[1.5px] w-24"
                  style={{ backgroundColor: cert.accent }}
                />

                {/* Recipient */}
                <p className="text-[11px] font-medium tracking-[0.06em] text-[#7A756B]">
                  İŞBU BELGE ŞU KİŞİYE VERİLMİŞTİR
                </p>
                <p
                  data-testid="certificate-recipient-name"
                  className="mt-1 font-serif text-[32px] font-bold leading-tight text-[#141414]"
                >
                  {advisorName}
                </p>

                <p className="mt-3 text-[13.5px] leading-[1.58] text-[#3F3B34]">
                  {cert.getBody(advisorName, answeredCount)}
                </p>

                {/* Subtle stamp line */}
                <p
                  className="mt-4 inline-block border-y border-dashed px-3 py-1 text-[10.5px] font-bold tracking-[0.12em]"
                  style={{ borderColor: cert.accent, color: cert.accent }}
                >
                  {cert.stamp}
                </p>

                {/* Signature & wax seal */}
                <div className="mt-6 flex items-end justify-between gap-4 border-t border-[#D8D1C2] pt-4 text-left">
                  <div className="min-w-0">
                    <p className="font-serif text-[14px] italic text-[#191919]">
                      {cert.signature}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-[#7A756B]">
                      {cert.footnote}
                    </p>
                  </div>

                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#E6C97D] font-serif text-[14px] font-bold text-[#FCF8EE] shadow-sm"
                    style={{ backgroundColor: cert.sealColor }}
                  >
                    {cert.sealInitials}
                  </div>
                </div>

                {/* Quick selector tabs matching the active wall trio */}
                <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
                  {certificates.map((item, idx) => {
                    const slot = SLOT_ORDER[idx];
                    const isActive = slot === selectedVariant;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectVariant(slot)}
                        data-testid={`certificate-tab-${slot}`}
                        className={`cursor-pointer whitespace-nowrap rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                          isActive
                            ? 'bg-[#191919] text-[#FBF9F5]'
                            : 'text-[#6B675E] hover:bg-[#E7E1D4] hover:text-[#191919]'
                        }`}
                      >
                        {item.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
