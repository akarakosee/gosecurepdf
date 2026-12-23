export interface QA {
  q: string;
  a: string;
}

export const globalFaqCopy: Record<'en' | 'tr', { title: string; items: QA[] }> = {
  en: {
    title: 'Frequently asked questions',
    items: [
      {
        q: 'Are my PDF files uploaded to a server?',
        a: 'No. Every tool runs entirely inside your browser tab using WebAssembly (MuPDF and pdf-lib), so 0 KB of your file is uploaded. Your document bytes stay in device memory. You can verify this by opening DevTools (F12), switching to the Network tab, and running any tool: no POST or PUT request carries your file.',
      },
      {
        q: 'Why do my PDFs load or process slowly?',
        a: 'Because processing runs locally with no remote server, speed depends on your CPU, available RAM, and browser tab load. Multi-hundred-page documents and high-resolution scanned PDFs need extra memory and take longer on older laptops or phones. Closing unused heavy tabs usually improves responsiveness.',
      },
      {
        q: 'Is there a file size, page count, or daily usage limit?',
        a: 'There is no fixed file size cap, page limit, or daily quota; your device memory sets the practical ceiling. You can process as many files as you need with no account, ads, paywalls, branding watermarks, or tracking metadata added to exported files. The site uses only cookieless aggregate analytics via Vercel Web Analytics and Speed Insights.',
      },
      {
        q: 'What happens with password-protected or damaged PDFs?',
        a: 'Encrypted PDFs cannot be modified until the password is removed. Run the file through the Unlock PDF tool first if you know the password, then continue with the unlocked copy. Damaged or truncated files are caught safely and show a clear error instead of crashing the browser tab.',
      },
    ],
  },
  tr: {
    title: 'Sıkça sorulan sorular',
    items: [
      {
        q: 'PDF dosyalarım bir sunucuya yükleniyor mu?',
        a: 'Hayır. Tüm araçlar WebAssembly (MuPDF ve pdf-lib) ile tamamen kendi tarayıcı sekmenizde çalışır ve sunucuya 0 KB dosya verisi yüklenir. Belgeniz cihaz belleğinden dışarı çıkmaz. Bunu F12 ile Geliştirici Araçlarını açıp Ağ (Network) sekmesini izleyerek doğrulayabilirsiniz; dosyanızı taşıyan hiçbir POST veya PUT isteği oluşmaz.',
      },
      {
        q: 'PDF dosyalarım neden yavaş yükleniyor veya yavaş işleniyor?',
        a: 'İşlemler uzak bir sunucu yerine doğrudan kendi cihazınızda yürütüldüğü için hız, işlemcinize, kullanılabilir RAM miktarına ve tarayıcı yüküne bağlıdır. Yüzlerce sayfalık belgeler ve yüksek çözünürlüklü taranmış PDF dosyaları eski bilgisayarlarda veya telefonlarda daha uzun sürebilir. Kullanılmayan ağır sekmeleri kapatmak performansı genellikle artırır.',
      },
      {
        q: 'Dosya boyutu, sayfa sayısı veya günlük kullanım sınırı var mı?',
        a: 'Sabit bir dosya boyutu, sayfa sayısı veya günlük işlem kotası yoktur; pratik sınırı yalnızca cihazınızın belleği belirler. Hesap açmadan, reklam görmeden, ödeme duvarına takılmadan ve dışa aktarılan dosyalara filigran ya da izleme meta verisi eklenmeden dilediğiniz kadar belge işleyebilirsiniz. Sitede yalnızca çerezsiz ve toplu ölçüm için Vercel Web Analytics ve Speed Insights kullanılır.',
      },
      {
        q: 'Parola korumalı veya hasarlı PDF dosyalarında ne olur?',
        a: 'Şifreli PDF belgeleri parola kaldırılmadan değiştirilemez. Parolayı biliyorsanız önce Şifre Kaldırma aracıyla kilidi açın, ardından çıkan kopyayla devam edin. Bozuk veya eksik inmiş dosyalar sekmeyi çökertmeden açık bir hata mesajıyla reddedilir.',
      },
    ],
  },
};

export const homeExtraFaq: Record<'en' | 'tr', QA[]> = {
  en: [
    {
      q: 'Do I need an internet connection to use the tools?',
      a: 'Only for the initial page load so your browser can fetch the interface and WebAssembly modules. Once loaded, all tools run locally with zero network requests while the loaded page remains open. OCR language packs download once on first use if you run scanned-text recognition, and reloading the page requires a connection because there is no Service Worker cache.',
    },
    {
      q: 'Which browsers work best with GoSecurePDF?',
      a: 'Current versions of Chrome, Edge, Firefox, Brave, and Safari all support the required WebAssembly and Web Worker APIs. Desktop browsers with sufficient RAM handle large or complex documents faster than mobile browsers.',
    },
  ],
  tr: [
    {
      q: 'Araçları kullanmak için internet bağlantısına ihtiyacım var mı?',
      a: 'Yalnızca sayfa ve WebAssembly modülleri ilk kez yüklenirken internet bağlantısı gerekir. Modüller belleğe alındıktan sonra, açık olan sayfa kapanmadığı sürece tüm araçlar herhangi bir ağ isteği olmadan yerel olarak çalışır. Taranmış metin tanıma (OCR) kullanırsanız dil dosyası ilk kullanımda bir kez indirilir ve Service Worker önbelleği bulunmadığından sayfayı yeniden yüklemek için bağlantı gerekir.',
    },
    {
      q: 'GoSecurePDF en iyi hangi tarayıcılarda çalışır?',
      a: 'Güncel Chrome, Edge, Firefox, Brave ve Safari sürümlerinin tamamı gerekli WebAssembly ve Web Worker desteğini sunar. Yeterli RAM bulunan masaüstü tarayıcılar büyük veya karmaşık belgelerde mobil tarayıcılara göre daha hızlı sonuç verir.',
    },
  ],
};
