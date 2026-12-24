// Page copy for the converter tools, EN + TR. All strings are final copy.

interface QA {
  q: string;
  a: string;
}
interface Step {
  name: string;
  text: string;
}
export interface ToolCopy {
  name: string;
  title: string;
  description: string;
  keywords?: string;
  h1: string;
  tagline: string;
  howToName: string;
  howItWorks: string;
  steps: Step[];
  faqTitle?: string;
  faq?: QA[];
  crossLink?: { href: string; label: string };
}

export const toolCopy: Record<"png" | "jpg", Record<"en" | "tr", ToolCopy>> = {
  png: {
    en: {
      name: "PDF to PNG",
      title: "PDF to PNG Free, High-DPI & No Upload | GoSecurePDF",
      description:
        "Convert selected PDF pages to individual PNG images. Choose a resolution that keeps diagrams and text legible.",
      h1: "PDF to PNG",
      tagline:
        "Convert selected PDF pages to individual PNG images. Choose a resolution that keeps diagrams and text legible.",
      howToName: "PDF to PNG",
      howItWorks: "How it works",
      faqTitle: "Frequently asked questions",
      steps: [
        { name: "Select your PDF", text: "Choose a PDF from your device and check which pages you need in the converted file." },
        { name: "Set the resolution", text: "Choose a page range and a resolution in DPI, then convert the selected pages to PNG." },
        { name: "Save the images", text: "Download the image for a single page or open the ZIP archive for multiple pages." },
      ],
      faq: [
        {
          q: "Which resolution should I choose for PNG?",
          a: "150 DPI is ideal for most uses (presentations, documents, web viewing). Choose 300 DPI for high-quality printing, and 100 DPI when you want smaller files for quick sharing.",
        },
        {
          q: "Can I convert only specific pages to PNG?",
          a: "Yes. Enter custom page numbers or ranges (such as 1-5, 8, 11-13) in the Pages field to convert only the pages you need.",
        },
        {
          q: "How are the converted PNG files delivered?",
          a: "A single converted page downloads directly as a PNG file. When converting multiple pages, all PNG images are neatly packed into one ZIP archive, named after your document.",
        },
      ],
      crossLink: {
        href: "/png-to-pdf",
        label: "PNG to PDF",
      },
    },
    tr: {
      name: "PDF'ten PNG'ye",
      title: "PDF'ten PNG'ye Çevirme Ücretsiz (Yüklemesiz) | GoSecurePDF",
      description:
        "Seçtiğiniz PDF sayfalarını PNG görsellerine dönüştürün. Şemadaki ince çizgiler için çözünürlüğü ayarlayın.",
      h1: "PDF'ten PNG'ye",
      tagline:
        "Seçtiğiniz PDF sayfalarını PNG görsellerine dönüştürün. Şemadaki ince çizgiler için çözünürlüğü ayarlayın.",
      howToName: "PDF'ten PNG'ye",
      howItWorks: "Nasıl çalışır?",
      faqTitle: "Sıkça Sorulan Sorular",
      steps: [
        { name: "PDF'i seçin", text: "PDF'i seçin ve asıl belgede hangi sayfaların dönüştürüleceğini kontrol edin." },
        { name: "Çözünürlüğü ayarlayın", text: "Sayfa aralığını ve DPI değerini seçin. İşaretlediğiniz sayfaları PNG'ye dönüştürün." },
        { name: "Görselleri kaydedin", text: "Tek sayfa için görseli indirin. Birden fazla sayfa için ZIP'i açıp görselleri çıkarın." },
      ],
      faq: [
        {
          q: "PNG için hangi çözünürlüğü seçmeliyim?",
          a: "150 DPI çoğu kullanım için idealdir (sunumlar, web ve belgeler). Yüksek kaliteli baskı için 300 DPI, küçük dosya boyutu ve hızlı paylaşım için 100 DPI seçebilirsiniz.",
        },
        {
          q: "Yalnızca belirli sayfaları PNG'ye dönüştürebilir miyim?",
          a: "Evet. Sayfalar alanına '1-5, 8, 11-13' gibi sayfa numaraları veya aralıklar girerek sadece ihtiyacınız olan sayfaları dönüştürebilirsiniz.",
        },
        {
          q: "Dönüştürülen PNG dosyaları nasıl indirilir?",
          a: "Tek sayfalık çıktılar doğrudan .png dosyası olarak iner. Çok sayfalı belgeler ise her sayfa ayrı bir PNG olacak şekilde tek bir ZIP arşivinde toplanır.",
        },
      ],
      crossLink: {
        href: "/tr/png-to-pdf",
        label:
          "PNG'den PDF'e",
      },
    },
  },
  jpg: {
    en: {
      name: "PDF to JPG",
      title: "PDF to JPG Free Without Uploading | GoSecurePDF",
      description:
        "Convert PDF pages to JPG images at your chosen resolution. Export a single page or a range of pages to share.",
      h1: "PDF to JPG",
      tagline:
        "Convert PDF pages to JPG images at your chosen resolution. Export a single page or a range of pages to share.",
      howToName: "PDF to JPG",
      howItWorks: "How it works",
      faqTitle: "Frequently asked questions",
      steps: [
        { name: "Select your PDF", text: "Choose a PDF from your device and check which pages you need in the converted file." },
        { name: "Choose the pages", text: "Enter the pages you want to convert, set the resolution in DPI and start the JPG export." },
        { name: "Save the images", text: "Download the image for a single page or open the ZIP archive for multiple pages." },
      ],
      faq: [
        {
          q: "When is JPG better than PNG?",
          a: "JPG files are much smaller for photographs and scanned pages, which makes them easier to email or upload. For text, diagrams, or anything that needs sharp edges and lossless quality, PNG is the better choice.",
        },
        {
          q: "Can I convert specific page ranges to JPG?",
          a: "Yes. Enter a page range like 1-5, 8 in the Pages field to convert only selected pages.",
        },
        {
          q: "How are multi-page JPG files downloaded?",
          a: "A single converted page downloads directly as a JPG file. Multiple pages are packed into one ZIP archive, named after your document.",
        },
      ],
      crossLink: {
        href: "/jpg-to-pdf",
        label: "JPG to PDF",
      },
    },
    tr: {
      name: "PDF'ten JPG'ye",
      title: "PDF'ten JPG'ye Çevirme Ücretsiz (Yüklemesiz) | GoSecurePDF",
      description:
        "PDF sayfalarını seçtiğiniz çözünürlükte JPG'ye dönüştürün. Tek bir sayfayı ya da bir sayfa aralığını seçin.",
      h1: "PDF'ten JPG'ye",
      tagline:
        "PDF sayfalarını seçtiğiniz çözünürlükte JPG'ye dönüştürün. Tek bir sayfayı ya da bir sayfa aralığını seçin.",
      howToName: "PDF'ten JPG'ye",
      howItWorks: "Nasıl çalışır?",
      faqTitle: "Sıkça Sorulan Sorular",
      steps: [
        { name: "PDF'i seçin", text: "PDF'i seçin ve asıl belgede hangi sayfaların dönüştürüleceğini kontrol edin." },
        { name: "Sayfaları seçin", text: "JPG'ye dönüştüreceğiniz sayfaları belirtin, DPI değerini seçin ve işlemi başlatın." },
        { name: "Görselleri kaydedin", text: "Tek sayfa için görseli indirin. Birden fazla sayfa için ZIP'i açıp görselleri çıkarın." },
      ],
      faq: [
        {
          q: "JPG ne zaman PNG'den daha iyidir?",
          a: "Fotoğraflar ve taranmış sayfalarda JPG dosyaları çok daha küçüktür; e-postayla göndermesi ve yüklemesi kolaylaşır. Keskin metinler, şemalar ya da kayıpsız kalite gerektiren içeriklerde ise PNG daha doğru seçimdir.",
        },
        {
          q: "Sadece belirli sayfaları JPG yapabilir miyim?",
          a: "Evet. Sayfalar alanına '1-5, 8' gibi aralıklar girerek sadece istediğiniz sayfaları JPG olarak dışa aktarabilirsiniz.",
        },
        {
          q: "Çıktıları nasıl alırım?",
          a: "Tek sayfa doğrudan JPG dosyası olarak iner. Birden çok sayfa ise belgenin adını taşıyan tek bir ZIP arşivinde toplanır.",
        },
      ],
      crossLink: {
        href: "/tr/jpg-to-pdf",
        label:
          "JPG'den PDF'e",
      },
    },
  },
};

export const mergeCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Merge PDFs",
    title: "Merge PDF Free, Private & No Upload | GoSecurePDF",
    description:
      "Merge two or more PDF files in the order you choose. Put a cover sheet first or add an appendix at the end.",
    keywords:
      "merge pdf, combine pdf, join pdf, bind pdf together, merge multiple pdfs, combine pdf files online, free pdf merger",
    h1: "Merge PDFs",
    tagline:
      "Merge two or more PDF files in the order you choose. Put a cover sheet first or add an appendix at the end.",
    howToName: "Merge PDFs",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Add your PDFs", text: "Choose at least two PDF files or drop them together into the file selection area." },
      { name: "Arrange the files", text: "Drag each file into place, then start the merge with the first document at the top." },
      { name: "Check the pages", text: "Download the new PDF and check the first and last pages and the order in between." },
    ],
    faq: [
      { q: "Can I change the file order?", a: "Yes. Drag the files into order before merging. Pages within each file keep their original order." },
      { q: "What happens with mixed page sizes or bookmarks?", a: "Each page keeps its original size, orientation, and vector quality when grafted into the merged PDF. Mixed sizes are not auto-resized, and source bookmarks or outlines are not copied." },
    ],
    crossLink: {
      href: "/compress-pdf",
      label: "Compress PDF",
    },
  },
  tr: {
    name: "PDF Birleştir",
    title: "PDF Birleştirme Ücretsiz (Dosya Yüklemeden) | GoSecurePDF",
    description: "Birden fazla PDF'i seçtiğiniz sırayla birleştirin. Kapağı en başa, ekleri ise belgenin sonuna koyabilirsiniz.",
    keywords: "pdf birleştirme, pdf birleştirici, iki pdf birleştirme, toplu pdf birleştirme, pdf sayfalarını birleştir, online pdf birleştir, pdf birleştirme programı",
    h1: "PDF Birleştir",
    tagline: "Birden fazla PDF'i seçtiğiniz sırayla birleştirin. Kapağı en başa, ekleri ise belgenin sonuna koyabilirsiniz.",
    howToName: "PDF Birleştir",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'leri ekleyin", text: "Birleştirmek istediğiniz en az iki PDF'i seçin veya birlikte dosya alanına bırakın." },
      { name: "Dosyaları sıralayın", text: "Dosyaları sürükleyerek sıraya dizin. İlk dosya en üstteyken birleştirmeyi başlatın." },
      { name: "Sayfaları kontrol edin", text: "Yeni PDF'i indirip ilk ve son sayfanın yanı sıra aradaki sayfaların sırasını kontrol edin." },
    ],
    faq: [
      { q: "Sırayı değiştirebilir miyim?", a: "Evet. Birleştirmeden önce dosyaları sürükleyip sıralayın. Her dosyanın kendi sayfa sırası korunur." },
      { q: "Farklı sayfa boyutları veya yer imleri nasıl işlenir?", a: "Her sayfa kendi özgün boyutunu, yönünü ve vektör kalitesini koruyarak birleştirilen PDF'e eklenir. Farklı boyutlar otomatik eşitlenmez ve kaynak belgelerdeki yer imleri taşınmaz." },
    ],
    crossLink: { href: "/tr/compress-pdf", label: "PDF Küçült" }
  },
};
export const splitCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Split PDF",
    title: "Split PDF Free Without Uploading | GoSecurePDF",
    description:
      "Split selected PDF pages into one file or separate PDFs. Download individual pages together in a ZIP archive.",
    keywords:
      "split pdf, separate pdf, extract pages from pdf, cut pdf, divide pdf, extract pdf pages online, free pdf splitter",
    h1: "Split PDF",
    tagline:
      "Split selected PDF pages into one file or separate PDFs. Download individual pages together in a ZIP archive.",
    howToName: "Split PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Pick the pages", text: "Select the pages to split. Use the full selection for a separate file per page." },
      { name: "Choose how to split", text: "Save the selection as one PDF or split it into a separate PDF for each chosen page." },
      { name: "Download the result", text: "Download the combined selection as a PDF or open the ZIP to find each page as a PDF." },
    ],
    faq: [
      { q: "When do I get a ZIP?", a: "Splitting the selection into individual PDFs puts those files in a ZIP. You can also save the selection as one PDF." },
      { q: "Does splitting keep the original text and image quality?", a: "Yes. Pages are copied directly without re-rendering, so vector text, fonts, and embedded images stay intact." },
    ],
    crossLink: {
      href: "/merge-pdf",
      label: "Merge PDFs",
    },
  },
  tr: {
    name: "PDF Böl",
    title: "PDF Bölme ve Sayfa Ayırma Ücretsiz (Yüklemesiz)",
    description: "PDF'i seçtiğiniz sayfalara göre bölün ve kaydedin. Tek PDF'i veya ayrı sayfaları içeren ZIP dosyasını indirin.",
    keywords: "pdf bölme, pdf ayırma, pdf sayfa çıkarma, pdf sayfalarını ayır, pdf'ten sayfa alma, pdf kesici, pdf bölücü program",
    h1: "PDF Böl",
    tagline: "PDF'i seçtiğiniz sayfalara göre bölün ve kaydedin. Tek PDF'i veya ayrı sayfaları içeren ZIP dosyasını indirin.",
    howToName: "PDF Böl",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Sayfaları seçin", text: "Bölmek istediğiniz sayfaları seçin. Her sayfayı ayrı almak için tümünü işaretleyin." },
      { name: "Bölme biçimini seçin", text: "Sayfaları işaretleyin. Seçimi tek PDF olarak alın veya her sayfayı ayrı PDF'e bölün." },
      { name: "Sonucu indirin", text: "Seçiminizi tek PDF olarak indirin veya ZIP'i açarak her sayfayı ayrı bir PDF olarak alın." },
    ],
    faq: [
      { q: "ZIP dosyası ne zaman oluşur?", a: "Her sayfayı ayrı PDF olarak alırsanız dosyalar ZIP içinde gelir. Seçimi tek PDF olarak da kaydedebilirsiniz." },
      { q: "Bölme işlemi metin ve görsel kalitesini düşürür mü?", a: "Hayır. Sayfalar yeniden çizilmeden doğrudan kopyalandığı için vektör metinler, yazı tipleri ve gömülü görseller aynen korunur." },
    ],
    crossLink: { href: "/tr/merge-pdf", label: "PDF Birleştir" }
  },
};
export const organizeCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Organize PDF Pages",
    title: "Organize & Reorder PDF Pages Free (No Upload)",
    description: "Reorder, rotate or delete pages in a PDF before saving. Use the thumbnails to check the new page sequence.",
    keywords: "organize pdf, rearrange pdf pages, sort pdf, delete pdf pages, rotate pdf pages, pdf page manager",
    h1: "Organize PDF Pages",
    tagline: "Reorder, rotate or delete pages in a PDF before saving. Use the thumbnails to check the new page sequence.",
    howToName: "Organize PDF Pages",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Open your PDF", text: "Select a PDF from your device and check the page order in the original document." },
      { name: "Arrange the pages", text: "Drag thumbnails into order, rotate sideways pages and remove any you no longer need." },
      { name: "Check the pages", text: "Download the new PDF and check the first and last pages and the order in between." },
    ],
    faq: [
      { q: "Can I rotate and reorder pages together?", a: "Yes. Arrange the pages and adjust their orientation before saving the new file." },
      { q: "Can I remove unwanted pages while reordering?", a: "Yes. Delete extra pages, drag the remaining ones into order, and rotate sideways pages before saving." },
    ],
    crossLink: { href: "/split-pdf", label: "Split PDF" }
  },
  tr: {
    name: "PDF Sayfalarını Düzenle",
    title: "PDF Sayfa Sıralama ve Düzenleme Ücretsiz (Yüklemesiz)",
    description: "PDF sayfalarını sıralayın, döndürün veya silin. Küçük resimlerden belgenin yeni sırasını takip edebilirsiniz.",
    keywords: "pdf düzenle, pdf sayfalarını sırala, pdf sayfa silme, pdf sayfalarını yer değiştirme, pdf düzenleyici, pdf sayfa döndür",
    h1: "PDF Sayfalarını Düzenle",
    tagline: "PDF sayfalarını sıralayın, döndürün veya silin. Küçük resimlerden belgenin yeni sırasını takip edebilirsiniz.",
    howToName: "PDF Sayfalarını Düzenle",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i açın", text: "Cihazınızdan bir PDF seçin ve işlem öncesinde belgenin sayfa sırasını kontrol edin." },
      { name: "Sayfaları düzenleyin", text: "Sayfaları sürükleyerek sıralayın, yan duranları döndürün ve gereksiz olanları silin." },
      { name: "Sayfaları kontrol edin", text: "Yeni PDF'i indirip ilk ve son sayfanın yanı sıra aradaki sayfaların sırasını kontrol edin." },
    ],
    faq: [
      { q: "Sayfa sırasını ve yönünü birlikte değiştirebilir miyim?", a: "Evet. Kaydetmeden önce sayfaları sıralayabilir ve yan duranları döndürebilirsiniz." },
      { q: "Sıralama yaparken istemediğim sayfaları da silebilir miyim?", a: "Evet. Kaydetmeden önce fazla sayfaları silebilir, kalanları sürükleyip sıralayabilir ve yan duranları döndürebilirsiniz." },
    ],
    crossLink: { href: "/tr/merge-pdf", label: "PDF Birleştir" }
  },
};
export const reverseCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Reverse PDF Page Order",
    title: "Reverse PDF Page Order Free (No Upload) | GoSecurePDF",
    description: "Reverse the order of all pages in a PDF in one pass. The last page comes first and each page stays upright.",
    keywords: "reverse pdf pages, flip pdf page order, invert pdf pages, last to first pdf, reverse document order",
    h1: "Reverse PDF Page Order",
    tagline: "Reverse the order of all pages in a PDF in one pass. The last page comes first and each page stays upright.",
    howToName: "Reverse PDF Page Order",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Open your PDF", text: "Select a PDF from your device and check the page order in the original document." },
      { name: "Reverse the order", text: "Start the reversal to move the last page to the front without rotating any pages." },
      { name: "Check the sequence", text: "Save the PDF and check that the original last page now appears at the beginning." },
    ],
    faq: [
      { q: "Will the pages turn upside down?", a: "The last page moves to the front. The orientation of each page stays the same." },
      { q: "Are page sizes, text, and images changed?", a: "No. Only the page sequence is reversed; each page keeps its original dimensions, vector text, and quality." },
    ],
    crossLink: { href: "/organize-pdf", label: "Organize PDF Pages" }
  },
  tr: {
    name: "PDF Sayfa Sırasını Tersine Çevir",
    title: "PDF Sayfa Sırasını Tersine Çevirme Ücretsiz (Yüklemesiz)",
    description: "PDF'te son sayfayı başa alarak sırayı tersine çevirin. Sayfaların yönü ve üzerindeki içerik aynı kalır.",
    keywords: "pdf sayfalarını tersine çevir, pdf sayfa sırasını ters yapma, sondan başa pdf, ters taranmış pdf düzeltme",
    h1: "PDF Sayfa Sırasını Tersine Çevir",
    tagline: "PDF'te son sayfayı başa alarak sırayı tersine çevirin. Sayfaların yönü ve üzerindeki içerik aynı kalır.",
    howToName: "PDF Sayfa Sırasını Tersine Çevir",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i açın", text: "Cihazınızdan bir PDF seçin ve işlem öncesinde belgenin sayfa sırasını kontrol edin." },
      { name: "Sırayı tersine çevirin", text: "Sıralamayı tersine çevirin. Son sayfa başa, ilk sayfa da belgenin sonuna taşınır." },
      { name: "Sırayı kontrol edin", text: "PDF'i kaydedin. Önceki son sayfanın artık belgenin başında olduğunu kontrol edin." },
    ],
    faq: [
      { q: "Sayfalar baş aşağı döner mi?", a: "Yalnızca sıra değişir. Son sayfa başa taşınır ve her sayfanın yönü aynı kalır." },
      { q: "Sayfa boyutu, metin veya görsel kalitesi değişir mi?", a: "Hayır. Yalnızca sayfa sırası tersine çevrilir; her sayfa özgün boyutunu, vektör metinlerini ve kalitesini korur." },
    ],
    crossLink: { href: "/tr/organize-pdf", label: "PDF Sayfalarını Düzenle" }
  },
};
export const batesCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Add Bates Numbers to PDF",
    title: "Free Bates Numbering PDF Tool (No Upload, Legal)",
    description: "Add consecutive Bates numbers to the lower right of PDF pages. Use a prefix to identify a case or document set.",
    keywords: "bates numbering pdf, legal bates stamping, bates stamp pdf online, add bates numbers, legal document indexing",
    h1: "Add Bates Numbers to PDF",
    tagline: "Add consecutive Bates numbers to the lower right of PDF pages. Use a prefix to identify a case or document set.",
    howToName: "Add Bates Numbers to PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Define the sequence", text: "Set the starting number and digit count, then add an optional prefix or suffix." },
      { name: "Check the numbers", text: "Open the PDF and check the first and last numbers and their position on the page." },
    ],
    faq: [
      { q: "How do I continue numbering in another file?", a: "Use the same prefix and set the next starting number one higher than the previous last number." },
      { q: "Can I customize prefix, suffix, and zero padding?", a: "Yes. Set a custom prefix, optional suffix, starting number, and digit padding (default 6 digits) before stamping." },
    ],
    crossLink: { href: "/protect-pdf", label: "Encrypt PDF" }
  },
  tr: {
    name: "PDF'e Bates Numarası Ekle",
    title: "PDF Bates Numaralama Ücretsiz (Dosya Yüklemeden)",
    description: "PDF sayfalarının sağ altına sırayla Bates numarası ekleyin. Dosya grubunu belirtmek için ön ek kullanın.",
    keywords: "bates numaralandırma, hukuki pdf damgası, bates no ekleme, dava evrakı numaralandırma, bates stamp pdf",
    h1: "PDF'e Bates Numarası Ekle",
    tagline: "PDF sayfalarının sağ altına sırayla Bates numarası ekleyin. Dosya grubunu belirtmek için ön ek kullanın.",
    howToName: "PDF'e Bates Numarası Ekle",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "Numara dizisini ayarlayın", text: "Başlangıç numarasını ve basamak sayısını seçin. Dilerseniz ön ek veya son ek girin." },
      { name: "Numaraları inceleyin", text: "PDF'i açın. İlk ve son numarayı kontrol edip numaraların metni kapatmadığından emin olun." },
    ],
    faq: [
      { q: "Başka bir belgede aynı diziyi nasıl sürdürürüm?", a: "Aynı ön eki kullanın ve başlangıç numarası olarak önceki son numaranın bir fazlasını girin." },
      { q: "Ön ek, son ek ve basamak sayısını ayarlayabilir miyim?", a: "Evet. Damgalamadan önce ön ek, isteğe bağlı son ek, başlangıç numarası ve sıfır dolgulu basamak sayısını (varsayılan 6) belirleyebilirsiniz." },
    ],
    crossLink: { href: "/tr/protect-pdf", label: "PDF Şifrele" }
  },
};
export const nupCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Place Multiple PDF Pages per Sheet",
    title: "Multiple PDF Pages per Sheet Free (N-Up, No Upload)",
    description: "Fit several PDF pages on one A4 sheet in a grid. Print slides or handouts with a smaller page in each cell.",
    keywords: "n-up pdf, multiple pages per sheet, 2 up pdf, 4 up pdf, print multiple pdf pages on one sheet, save paper pdf",
    h1: "Place Multiple PDF Pages per Sheet",
    tagline: "Fit several PDF pages on one A4 sheet in a grid. Print slides or handouts with a smaller page in each cell.",
    howToName: "Place Multiple PDF Pages per Sheet",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a document", text: "Choose the PDF you plan to print and check how many pages will fit legibly on A4." },
      { name: "Choose a grid", text: "Select a grid such as four pages per sheet to place the original pages in rows." },
      { name: "Check before printing", text: "If a PDF is available, check the page layout in print preview before using paper." },
    ],
    faq: [
      { q: "Which layout should I try?", a: "Start with four pages per sheet. Check the print preview for clipped content, especially in the two-page layout." },
      { q: "Which pages-per-sheet options are available?", a: "You can place 2, 4, 9, or 16 original pages onto each output sheet. Four pages per sheet is usually easiest to read." },
    ],
    crossLink: { href: "/booklet-pdf", label: "Create a PDF Booklet" }
  },
  tr: {
    name: "PDF Sayfalarını Tek Yaprağa Sığdır",
    title: "Tek Sayfaya Çoklu PDF Sığdırma Ücretsiz (Yüklemesiz)",
    description: "Birden çok PDF sayfasını tek A4 yaprağına sığdırın. Sunum baskısında her slayt ayrı bir hücreye yerleşir.",
    keywords: "n-up pdf, tek sayfaya 2 sayfa basma, tek sayfaya 4 sayfa pdf, kağıt tasarruflu pdf, slaytları tek sayfada toplama",
    h1: "PDF Sayfalarını Tek Yaprağa Sığdır",
    tagline: "Birden çok PDF sayfasını tek A4 yaprağına sığdırın. Sunum baskısında her slayt ayrı bir hücreye yerleşir.",
    howToName: "PDF Sayfalarını Tek Yaprağa Sığdır",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belgeyi seçin", text: "Yazdıracağınız PDF'i seçin ve A4 üzerinde kaç sayfanın okunaklı kalacağını değerlendirin." },
      { name: "Sayfa sayısını seçin", text: "Bir yaprağa kaç sayfa sığdıracağınızı seçin. Örneğin dört sayfa için iki sıra kullanılır." },
      { name: "Baskı düzenine bakın", text: "PDF oluşursa yazdırmadan önce baskı önizlemesini açıp sayfa yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "Hangi düzeni denemeliyim?", a: "Önce yaprak başına dört sayfayı deneyin. Özellikle iki sayfalı düzende baskı önizlemesinde taşma olup olmadığına bakın." },
      { q: "Bir yaprağa kaç sayfa yerleştirebilirim?", a: "Her çıktı yaprağına 2, 4, 9 veya 16 özgün sayfa yerleştirebilirsiniz. Okunaklılık için genellikle 4 sayfalık düzen en dengelisidir." },
    ],
    crossLink: { href: "/tr/booklet-pdf", label: "PDF Kitapçık Oluştur" }
  },
};
export const pdfaCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Update PDF Archive Metadata",
    title: "Update PDF Archive Metadata Free (No Upload)",
    description: "Update the PDF title, producer and dates for archiving. This step alone does not establish PDF/A compliance.",
    keywords: "pdf metadata, archive metadata, PDF/A requirements",
    h1: "Update PDF Archive Metadata",
    tagline: "Update the PDF title, producer and dates for archiving. This step alone does not establish PDF/A compliance.",
    howToName: "Update PDF Archive Metadata",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check file properties", text: "Check the current document properties in your PDF reader, then select the file here." },
      { name: "Update document details", text: "Run the update to use the file name as the title and refresh the document dates." },
      { name: "Check archive requirements", text: "Save the PDF and use a separate validator if your archive requires PDF/A compliance." },
    ],
    faq: [
      { q: "Is the output a validated PDF/A file?", a: "No. Only document properties are updated. Use a dedicated converter and validator for PDF/A requirements." },
      { q: "Which metadata fields does this tool update?", a: "It updates Title, Producer, Creator, CreationDate, and ModificationDate, saves with object streams disabled, and appends _archive-metadata.pdf to the filename. It does not embed fonts or color profiles required for strict PDF/A compliance." },
    ],
    crossLink: { href: "/flatten-pdf", label: "Flatten PDF Forms" }
  },
  tr: {
    name: "Arşiv İçin PDF Bilgilerini Güncelle",
    title: "Arşiv İçin PDF Bilgilerini Güncelle (Ücretsiz)",
    description: "Arşiv için PDF başlığını ve tarihlerini güncelleyin. Bu işlem tek başına PDF/A uyumluluğu sağlamaz.",
    keywords: "pdf belge bilgileri, arşiv bilgileri, PDF/A koşulları",
    h1: "Arşiv İçin PDF Bilgilerini Güncelle",
    tagline: "Arşiv için PDF başlığını ve tarihlerini güncelleyin. Bu işlem tek başına PDF/A uyumluluğu sağlamaz.",
    howToName: "Arşiv İçin PDF Bilgilerini Güncelle",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belge özelliklerine bakın", text: "PDF okuyucunuzda belgenin mevcut özelliklerine bakın ve ardından dosyayı buradan seçin." },
      { name: "Belge bilgilerini güncelleyin", text: "İşlemi başlatın. Araç dosya adını başlık olarak kullanır ve belge tarihlerini yeniler." },
      { name: "Arşiv koşullarını inceleyin", text: "PDF'i kaydedin. Arşiviniz PDF/A gerektiriyorsa uyumluluğu ayrı bir doğrulama aracıyla sınayın." },
    ],
    faq: [
      { q: "Sonuç PDF/A uyumlu mu?", a: "Araç yalnızca belge özelliklerini günceller. PDF/A gereken durumlarda ayrıca dönüştürme ve doğrulama yapılmalıdır." },
      { q: "Bu araç hangi belge alanlarını günceller?", a: "Başlık (Title), Üretici (Producer), Oluşturucu (Creator), Oluşturma Tarihi ve Değiştirme Tarihi alanlarını günceller, nesne akışlarını kapalı kaydeder ve dosya adına _archive-metadata.pdf ekler. Gerçek PDF/A uyumluluğu için gereken yazı tipi ve renk profillerini gömmez." },
    ],
    crossLink: { href: "/tr/flatten-pdf", label: "PDF Form Alanlarını Sabitle" }
  },
};
export const extractCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Extract Text from PDF",
    title: "Extract Text from PDF Free (No Upload) | GoSecurePDF",
    description:
      "Extract selectable text from PDF pages into a TXT file. Use OCR for scans that contain only page images.",
    keywords:
      "extract text from pdf, pdf to text, pdf to txt, read pdf text, pdf metin çıkar, pdf yazıları al",
    h1: "Extract Text from PDF",
    tagline:
      "Extract selectable text from PDF pages into a TXT file. Use OCR for scans that contain only page images.",
    howToName: "Extract Text from PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check the text", text: "Choose a PDF with selectable text. For image-only scans, use the OCR tool first." },
      { name: "Extract the text", text: "Start extraction to collect the text layer from each page in the order it appears." },
      { name: "Open the text file", text: "Open the downloaded TXT file in a text editor to check and copy the values you need." },
    ],
    faq: [
      { q: "Why is the TXT file missing words?", a: "Photos of text have no selectable characters. Use OCR to read a scan." },
      { q: "Does it keep page formatting and tables?", a: "It exports plain UTF-8 text only. Fonts, colors, images, and multi-column layouts are not preserved." },
    ],
    crossLink: {
      href: "/ocr-pdf",
      label: "Extract Text from PDF with OCR",
    },
  },
  tr: {
    name: "PDF'ten Metin Çıkar",
    title: "PDF Metin Çıkarma Ücretsiz (Kopyalama, Yüklemesiz)",
    description:
      "PDF'teki seçilebilir metni TXT dosyasına çıkarın. Yalnızca görüntü içeren taramalar için OCR kullanın.",
    keywords:
      "pdf metin çıkar, pdf yazıları al, pdf to txt, pdf metin kopyala, extract text from pdf",
    h1: "PDF'ten Metin Çıkar",
    tagline:
      "PDF'teki seçilebilir metni TXT dosyasına çıkarın. Yalnızca görüntü içeren taramalar için OCR kullanın.",
    howToName: "PDF'ten Metin Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Metni kontrol edin", text: "Metni seçilebilen bir PDF kullanın. Yalnızca görüntü içeren taramalar için önce OCR'ı deneyin." },
      { name: "Metni çıkarın", text: "Metni çıkarma işlemini başlatın. Araç sayfalardaki metin katmanlarını sırayla okur." },
      { name: "Metin dosyasını açın", text: "İndirdiğiniz TXT dosyasını bir düzenleyicide açıp gereken kısımları seçerek kopyalayın." },
    ],
    faq: [
      { q: "TXT dosyasında bazı yazılar neden yok?", a: "Resim içindeki yazılar seçilebilir karakterler içermez. Taramalar için OCR kullanın." },
      { q: "Biçimlendirme ve tablolar korunur mu?", a: "Yalnızca düz UTF-8 metin dışa aktarılır. Yazı tipleri, renkler, görseller ve çok sütunlu düzenler korunmaz." },
    ],
    crossLink: {
      href: "/tr/ocr-pdf",
      label: "PDF'ten OCR ile Metin Çıkar",
    },
  },
};
export const sanitizeCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Clear PDF Metadata",
    title: "Sanitize PDF Free: Strip Metadata & Hidden Traces",
    description: "Clear PDF metadata and remove some attachment references. Check the file for sensitive content before sharing.",
    keywords: "sanitize pdf, remove pdf metadata, strip pdf metadata, clean pdf, anonymize pdf online, remove author from pdf",
    h1: "Clear PDF Metadata",
    tagline: "Clear PDF metadata and remove some attachment references. Check the file for sensitive content before sharing.",
    howToName: "Clear PDF Metadata",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check file properties", text: "Check the current document properties in your PDF reader, then select the file here." },
      { name: "Clear document details", text: "The tool resets document properties and removes references to some actions and attachments." },
      { name: "Check document properties", text: "Open the saved PDF in a reader and check its properties for the title and author." },
    ],
    faq: [
      { q: "Does clearing metadata remove personal details from pages?", a: "No. Check the page content and remaining attachments separately before sharing." },
      { q: "What is the difference between metadata sanitization and visual redaction?", a: "Metadata sanitization removes hidden document properties (/Info, XMP metadata), PieceInfo, page thumbnails, additional actions, JavaScript scripts, and embedded attachments without touching visible text or images. To permanently erase visible content on a page, use Redact PDF Areas, which performs visual redaction at 150 DPI by overwriting the selected pixels in a fresh PDF." },
    ],
    crossLink: { href: "/redact-pdf", label: "Redact PDF Areas" }
  },
  tr: {
    name: "PDF Belge Bilgilerini Temizle",
    title: "PDF Meta Veri Temizleme Ücretsiz (Gizli İzleri Sil)",
    description: "PDF'in belge bilgilerini ve bazı ek bağlantılarını temizleyin. Paylaşmadan önce içeriği ayrıca kontrol edin.",
    keywords: "pdf meta veri temizleme, pdf yazar bilgisini silme, pdf gizli bilgileri temizle, pdf anonymize, pdf metadata sil",
    h1: "PDF Belge Bilgilerini Temizle",
    tagline: "PDF'in belge bilgilerini ve bazı ek bağlantılarını temizleyin. Paylaşmadan önce içeriği ayrıca kontrol edin.",
    howToName: "PDF Belge Bilgilerini Temizle",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belge özelliklerine bakın", text: "PDF okuyucunuzda belgenin mevcut özelliklerine bakın ve ardından dosyayı buradan seçin." },
      { name: "Bilgileri temizleyin", text: "Araç belge özelliklerini sıfırlar ve bazı eylemlerle dosya eklerine ait bağlantıları kaldırır." },
      { name: "Belge özelliklerini inceleyin", text: "Kaydettiğiniz PDF'i bir okuyucuda açıp belge özelliklerindeki başlık ve yazar alanlarına bakın." },
    ],
    faq: [
      { q: "Belge bilgilerini temizlemek sayfalardaki kişisel bilgileri siler mi?", a: "Hayır. Paylaşmadan önce sayfa içeriğini ve kalan ekleri ayrıca kontrol edin." },
      { q: "Meta veri temizleme ile görsel karartma arasındaki fark nedir?", a: "Meta veri temizleme görünür yazı ve görsellere dokunmadan gizli belge özelliklerini (/Info, XMP meta veri), PieceInfo kayıtlarını, küçük resimleri, ek eylemleri, JavaScript betiklerini ve gömülü ekleri siler. Sayfadaki görünür bilgileri kalıcı olarak yok etmek için sayfaları 150 DPI görsel olarak işleyip seçilen pikselleri karartan PDF'te Alan Karart aracını kullanın." },
    ],
    crossLink: { href: "/tr/redact-pdf", label: "PDF'te Alan Karart" }
  },
};
export const watermarkCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Add a Watermark to PDF",
    title: "Add Watermark to PDF Free (No Upload) | GoSecurePDF",
    description: "Add a translucent text watermark to every PDF page. Mark a draft or sample with a diagonal label across the page.",
    keywords: "watermark pdf, add watermark to pdf, stamp pdf, pdf watermark creator, brand pdf online, watermark document",
    h1: "Add a Watermark to PDF",
    tagline: "Add a translucent text watermark to every PDF page. Mark a draft or sample with a diagonal label across the page.",
    howToName: "Add a Watermark to PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Enter watermark text", text: "Type the wording for your watermark and apply it diagonally across all pages." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faq: [
      { q: "Does a watermark stop copying?", a: "A watermark labels the pages. It does not restrict who can copy the document." },
      { q: "Can I adjust watermark angle, size, and opacity?", a: "Yes. Tune the text, opacity, angle, and appearance before saving so the watermark stays legible without hiding page content." },
    ],
    crossLink: { href: "/protect-pdf", label: "Encrypt PDF" }
  },
  tr: {
    name: "PDF'e Filigran Ekle",
    title: "PDF Filigran Ekleme Ücretsiz (Yüklemesiz)",
    description: "PDF'in her sayfasına yarı saydam metin filigranı ekleyin. Taslakları çapraz bir yazıyla işaretleyin.",
    keywords: "pdf filigran ekle, pdf watermark ekleme, pdf damga basma, pdf telif yazısı ekle, pdf gizli damgası, online pdf filigran",
    h1: "PDF'e Filigran Ekle",
    tagline: "PDF'in her sayfasına yarı saydam metin filigranı ekleyin. Taslakları çapraz bir yazıyla işaretleyin.",
    howToName: "PDF'e Filigran Ekle",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "Filigran metnini girin", text: "Filigran metnini yazın. Araç bu metni tüm sayfalara çapraz ve yarı saydam olarak ekler." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "Filigran kopyalamayı engeller mi?", a: "Filigran sayfalara bir işaret ekler. Dosyanın kopyalanmasını engellemez." },
      { q: "Filigranın açısını, boyutunu ve saydamlığını ayarlayabilir miyim?", a: "Evet. Sayfa içeriğini kapatmadan okunaklı kalması için metni, saydamlığı, açıyı ve görünümü kaydetmeden önce ayarlayabilirsiniz." },
    ],
    crossLink: { href: "/tr/protect-pdf", label: "PDF Şifrele" }
  },
};
export const numberCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Add Page Numbers to PDF",
    title: "Add Page Numbers to PDF Free (No Upload) | GoSecurePDF",
    description: "Add page numbers to a PDF and choose where they appear. Start at a chosen number or leave the cover unnumbered.",
    keywords: "add page numbers to pdf, number pdf pages, paginate pdf, pdf page numbering online, stamp page numbers",
    h1: "Add Page Numbers to PDF",
    tagline: "Add page numbers to a PDF and choose where they appear. Start at a chosen number or leave the cover unnumbered.",
    howToName: "Add Page Numbers to PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Set the numbering", text: "Select the position, style and starting number, then decide whether to skip the cover." },
      { name: "Check the numbers", text: "Open the PDF and check the first and last numbers and their position on the page." },
    ],
    faq: [
      { q: "Can I skip the cover?", a: "Yes. Skip the first page and check that the numbers do not cover existing text." },
      { q: "Can I choose where page numbers appear?", a: "Yes. Pick the position and starting offset before saving, then preview the output to make sure numbers sit clear of footers." },
    ],
    crossLink: { href: "/bates-numbering", label: "Add Bates Numbers to PDF" }
  },
  tr: {
    name: "PDF'e Sayfa Numarası Ekle",
    title: "PDF Sayfa Numarası Ekleme Ücretsiz (Yüklemesiz)",
    description: "PDF'e istediğiniz konumda sayfa numaraları ekleyin. Başlangıç numarasını seçin veya kapağı atlayın.",
    keywords: "pdf sayfa numarası ekle, pdf sayfaları numaralandırma, pdf sayfa no verme, pdf numaralandır, online pdf sayfa numarası",
    h1: "PDF'e Sayfa Numarası Ekle",
    tagline: "PDF'e istediğiniz konumda sayfa numaraları ekleyin. Başlangıç numarasını seçin veya kapağı atlayın.",
    howToName: "PDF'e Sayfa Numarası Ekle",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "Numaralandırmayı ayarlayın", text: "Konumu, biçimi ve başlangıç numarasını seçin. Dilerseniz ilk sayfayı numarasız bırakın." },
      { name: "Numaraları inceleyin", text: "PDF'i açın. İlk ve son numarayı kontrol edip numaraların metni kapatmadığından emin olun." },
    ],
    faq: [
      { q: "Kapağı atlayabilir miyim?", a: "Evet. İlk sayfayı atlayın ve numaraların mevcut metni kapatmadığını kontrol edin." },
      { q: "Sayfa numaralarının konumunu seçebilir miyim?", a: "Evet. Kaydetmeden önce konumu ve başlangıç numarasını belirleyip alt bilgilerle çakışmadığını çıktıda kontrol edebilirsiniz." },
    ],
    crossLink: { href: "/tr/bates-numbering", label: "PDF'e Bates Numarası Ekle" }
  },
};
export const protectCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Encrypt PDF",
    title: "Password Protect & Encrypt PDF Free (No Upload)",
    description: "Encrypt a PDF with a password required to open it. Keep the password somewhere you can find it again.",
    keywords: "protect pdf, password protect pdf, encrypt pdf, lock pdf file, secure pdf, add password to pdf",
    h1: "Encrypt PDF",
    tagline: "Encrypt a PDF with a password required to open it. Keep the password somewhere you can find it again.",
    howToName: "Encrypt PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose a PDF", text: "Choose the PDF you want to encrypt and keep your original in a private location." },
      { name: "Enter a password", text: "Enter your password a second time to confirm it, then start encrypting the file." },
      { name: "Test the password", text: "Download the encrypted PDF and open it with your password before sharing the file." },
    ],
    faq: [
      { q: "What happens if I forget the password?", a: "Keep the original file and a secure record of the password. This tool has no password recovery feature." },
      { q: "Which encryption action does this apply?", a: "It sets the password as both user and owner password so viewers must enter it to open the PDF. Keep a separate unencrypted copy if needed." },
    ],
    crossLink: { href: "/unlock-pdf", label: "Remove PDF Password" }
  },
  tr: {
    name: "PDF Şifrele",
    title: "PDF Şifreleme ve Parola Ekleme Ücretsiz (Yüklemesiz)",
    description: "PDF'i açmak için parola gerekecek şekilde şifreleyin. Belgeye yeniden erişmek için parolanızı saklayın.",
    keywords: "pdf şifreleme, pdf şifre koyma, pdf parola ekle, pdf kilitleme, güvenli pdf yap, pdf dosyasını şifrele",
    h1: "PDF Şifrele",
    tagline: "PDF'i açmak için parola gerekecek şekilde şifreleyin. Belgeye yeniden erişmek için parolanızı saklayın.",
    howToName: "PDF Şifrele",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Şifreleyeceğiniz PDF'i seçin ve aslını yalnızca sizin erişebildiğiniz bir yerde saklayın." },
      { name: "Parola belirleyin", text: "PDF'i açarken kullanacağınız parolayı iki kez girin ve şifreleme işlemini başlatın." },
      { name: "Şifreyi deneyin", text: "Şifreli PDF'i indirin ve paylaşmadan önce parolanızla açabildiğinizi kontrol edin." },
    ],
    faq: [
      { q: "Parolayı unutursam ne olur?", a: "Belgenin aslını ve parolanızı güvenli bir yerde saklayın. Bu araç parolayı geri getiremez." },
      { q: "Bu işlem hangi şifreyi ekler?", a: "Girdiğiniz parola hem kullanıcı hem de sahip parolası olarak ayarlanır ve belgeyi açmak için istenir. Gerekirse şifresiz bir yedek saklayın." },
    ],
    crossLink: { href: "/tr/unlock-pdf", label: "PDF Şifresini Kaldır" }
  },
};
export const unlockCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Remove PDF Password",
    title: "Unlock PDF Free Without Uploading (Mac & Windows)",
    description: "Remove the opening password from a PDF you can access. Enter the current password to save an unprotected copy.",
    keywords: "remove pdf password, known password",
    h1: "Remove PDF Password",
    tagline: "Remove the opening password from a PDF you can access. Enter the current password to save an unprotected copy.",
    howToName: "Remove PDF Password",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose a protected PDF", text: "Select a password-protected PDF that you have permission to open and modify." },
      { name: "Enter the password", text: "Type the current password for the document and start removing password protection." },
      { name: "Check the new copy", text: "Save the PDF in a private location and check that it opens without a password prompt." },
    ],
    faq: [
      { q: "Do I need the current password?", a: "Yes. Enter the password that opens the PDF to save a copy without it." },
      { q: "Can it recover or crack a forgotten password?", a: "No. This tool only removes protection from a PDF when you provide the valid opening password. Unlocked pages keep their original text and layout." },
    ],
    crossLink: { href: "/protect-pdf", label: "Encrypt PDF" }
  },
  tr: {
    name: "PDF Şifresini Kaldır",
    title: "PDF Şifre Kaldırma Ücretsiz (Dosya Yüklemeden)",
    description: "Mevcut parolayı girerek PDF'in şifresini kaldırın. Kaydettiğiniz kopyayı açarken parola girmeniz gerekmez.",
    keywords: "pdf şifre kaldırma, bilinen parola",
    h1: "PDF Şifresini Kaldır",
    tagline: "Mevcut parolayı girerek PDF'in şifresini kaldırın. Kaydettiğiniz kopyayı açarken parola girmeniz gerekmez.",
    howToName: "PDF Şifresini Kaldır",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Şifreli PDF'i seçin", text: "Açma ve değiştirme izniniz olan, parolasını bildiğiniz PDF dosyasını seçin." },
      { name: "Mevcut parolayı girin", text: "Belgeyi açmak için kullandığınız parolayı yazın ve şifreyi kaldırma işlemini başlatın." },
      { name: "Yeni kopyayı açın", text: "PDF'i güvenli bir konuma kaydedin ve yeni dosyanın parola sormadan açıldığını kontrol edin." },
    ],
    faq: [
      { q: "Mevcut parola gerekir mi?", a: "Evet. Şifresiz bir kopya kaydetmek için belgeyi açan parolayı girmelisiniz." },
      { q: "Unutulan bir parolayı kırabilir veya bulabilir mi?", a: "Hayır. Bu araç yalnızca geçerli açılış parolasını girdiğiniz PDF dosyasının korumasını kaldırır. Kilidi açılan sayfalar özgün metin ve düzenini korur." },
    ],
    crossLink: { href: "/tr/protect-pdf", label: "PDF Şifrele" }
  },
};
export const rotateCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Rotate PDF Pages",
    title: "Rotate PDF Pages Free (No Upload) | GoSecurePDF",
    description: "Rotate PDF pages to correct sideways or upside-down scans. Adjust individual pages within the same file.",
    keywords: "rotate pdf, turn pdf pages, rotate pdf online, flip pdf, fix upside down pdf",
    h1: "Rotate PDF Pages",
    tagline: "Rotate PDF pages to correct sideways or upside-down scans. Adjust individual pages within the same file.",
    howToName: "Rotate PDF Pages",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check page orientation", text: "Choose a PDF and look for pages that appear sideways or upside down in the preview." },
      { name: "Rotate the selection", text: "Select the pages facing the wrong way and rotate them until the text is upright." },
      { name: "Check the orientation", text: "Download your PDF and confirm that the rotated pages now face the right way up." },
    ],
    faq: [
      { q: "Can I rotate just one page?", a: "Yes. Select that page, turn it to the desired angle and save the PDF." },
      { q: "Does rotating reduce PDF quality or break text selection?", a: "No. Rotation updates page orientation metadata without re-rendering pages, so text and images stay sharp." },
    ],
    crossLink: { href: "/remove-pages", label: "Delete PDF Pages" }
  },
  tr: {
    name: "PDF Sayfalarını Döndür",
    title: "PDF Sayfa Döndürme Ücretsiz (Yüklemesiz)",
    description: "Yan ya da baş aşağı duran PDF sayfalarını döndürün. Aynı belgedeki sayfaların yönünü ayrı ayrı düzeltebilirsiniz.",
    keywords: "pdf döndürme, ters pdf düzeltme, pdf sayfalarını çevir, yan pdf düzeltme, pdf yönünü değiştirme",
    h1: "PDF Sayfalarını Döndür",
    tagline: "Yan ya da baş aşağı duran PDF sayfalarını döndürün. Aynı belgedeki sayfaların yönünü ayrı ayrı düzeltebilirsiniz.",
    howToName: "PDF Sayfalarını Döndür",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Sayfa yönüne bakın", text: "PDF'i seçin ve önizlemede yan duran veya baş aşağı görünen sayfaları belirleyin." },
      { name: "Sayfaları döndürün", text: "Yönünü değiştirmek istediğiniz sayfaları seçin ve metin düz okunana kadar döndürün." },
      { name: "Yönü kontrol edin", text: "PDF'i indirin ve döndürdüğünüz sayfaların artık doğru yönde açıldığını kontrol edin." },
    ],
    faq: [
      { q: "Tek sayfayı döndürebilir miyim?", a: "Evet. O sayfayı seçin, istediğiniz yöne döndürün ve PDF'i kaydedin." },
      { q: "Döndürme kaliteyi düşürür veya metin seçimini bozar mı?", a: "Hayır. Döndürme yalnızca sayfa yönünü günceller; sayfalar yeniden çizilmediği için metin ve görseller keskin kalır." },
    ],
    crossLink: { href: "/tr/remove-pages", label: "PDF Sayfa Sil" }
  },
};
export const removeCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Delete PDF Pages",
    title: "Delete PDF Pages Free, No Upload | GoSecurePDF",
    description:
      "Delete selected PDF pages and keep the remaining pages. Remove an old cover, a draft or an extra sheet.",
    keywords:
      "remove pdf pages, delete pages from pdf, erase pdf page, extract pages, pdf sayfa sil, sayfa kaldır",
    h1: "Delete PDF Pages",
    tagline:
      "Delete selected PDF pages and keep the remaining pages. Remove an old cover, a draft or an extra sheet.",
    howToName: "Delete PDF Pages",
    howItWorks: "How it works",
    steps: [
      { name: "Open your PDF", text: "Select a PDF from your device and check the page order in the original document." },
      { name: "Delete unwanted pages", text: "Select the pages you want to delete, remove them and check the order of those left." },
      { name: "Check the pages", text: "Download the new PDF and check the first and last pages and the order in between." },
    ],
    faqTitle: "Frequently asked questions",
    faq: [
      { q: "Does deleting pages affect the remaining pages?", a: "No. Remaining pages keep their original text, images, layout, and order." },
      { q: "How is this different from Split PDF?", a: "Delete PDF Pages removes unwanted pages and returns one cleaned PDF. Split PDF extracts selected pages into a new PDF or separate files in a ZIP." },
    ],
    crossLink: {
      href: "/rotate-pdf",
      label: "Rotate PDF Pages",
    },
  },
  tr: {
    name: "PDF Sayfa Sil",
    title: "PDF Sayfa Silme Ücretsiz (Dosya Yüklemeden)",
    description:
      "PDF'ten seçtiğiniz sayfaları silip kalanları saklayın. Eski bir kapağı veya fazladan taranan sayfayı kaldırın.",
    keywords:
      "pdf sayfa sil, pdf sayfalarını çıkar, pdf'ten sayfa kaldır, remove pdf pages, delete pdf pages",
    h1: "PDF Sayfa Sil",
    tagline:
      "PDF'ten seçtiğiniz sayfaları silip kalanları saklayın. Eski bir kapağı veya fazladan taranan sayfayı kaldırın.",
    howToName: "PDF Sayfa Sil",
    howItWorks: "Nasıl çalışır?",
    steps: [
      { name: "PDF'i açın", text: "Cihazınızdan bir PDF seçin ve işlem öncesinde belgenin sayfa sırasını kontrol edin." },
      { name: "Sayfaları silin", text: "Gereksiz sayfaları seçip silin. Kalan sayfaların doğru sırada olduğunu kontrol edin." },
      { name: "Sayfaları kontrol edin", text: "Yeni PDF'i indirip ilk ve son sayfanın yanı sıra aradaki sayfaların sırasını kontrol edin." },
    ],
    faqTitle: "Sık Sorulan Sorular",
    faq: [
      { q: "Sayfa silmek kalan sayfaları bozar mı?", a: "Hayır. Kalan sayfalar özgün metin, görsel, düzen ve sıralamasını korur." },
      { q: "PDF Böl aracından farkı nedir?", a: "PDF Sayfa Sil istenmeyen sayfaları çıkarıp tek bir temiz PDF verir. PDF Böl ise seçili sayfaları yeni bir PDF dosyasına ya da ZIP içinde ayrı dosyalara ayırır." },
    ],
    crossLink: {
      href: "/tr/rotate-pdf",
      label: "PDF Sayfalarını Döndür",
    },
  },
};
export const imagesToPdfCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Images to PDF",
    title: "Images to PDF Converter Free (No Upload) | GoSecurePDF",
    description: "Convert a mix of JPG, PNG and WebP images into one PDF. Arrange photos and screenshots in the same document.",
    h1: "Images to PDF",
    tagline: "Convert a mix of JPG, PNG and WebP images into one PDF. Arrange photos and screenshots in the same document.",
    howToName: "Images to PDF",
    howItWorks: "How it works",
    steps: [
      { name: "Choose your images", text: "Select one or more images from your device and add them to the list of pages." },
      { name: "Arrange the images", text: "Drag images into your preferred order and choose the paper size, orientation and margins." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faqTitle: "Frequently asked questions",
    faq: [
      { q: "Can I mix image formats?", a: "Yes. You can arrange JPG, PNG and WebP images together and choose a common page layout." },
      { q: "Does converting images change their order or quality?", a: "No. Drag images to set the exact page order before generating the PDF, and original image quality is preserved." },
    ],
  },
  tr: {
    name: "Görselleri PDF'e Dönüştür",
    title: "Fotoğraf ve Görselleri PDF Yapma Ücretsiz (Yüklemesiz)",
    description: "JPG, PNG ve WebP görsellerini tek PDF'e dönüştürün. Fotoğrafları ve ekran görüntülerini birlikte sıralayın.",
    h1: "Görselleri PDF'e Dönüştür",
    tagline: "JPG, PNG ve WebP görsellerini tek PDF'e dönüştürün. Fotoğrafları ve ekran görüntülerini birlikte sıralayın.",
    howToName: "Görselleri PDF'e Dönüştür",
    howItWorks: "Nasıl çalışır?",
    steps: [
      { name: "Görselleri ekleyin", text: "Cihazınızdan bir veya birden fazla görsel seçerek bunları sayfa listesine ekleyin." },
      { name: "Görselleri sıralayın", text: "Görselleri sürükleyerek sıralayın. Kâğıt boyutunu, sayfa yönünü ve kenar boşluklarını seçin." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faqTitle: "Sık Sorulan Sorular",
    faq: [
      { q: "Farklı görsel biçimlerini birlikte kullanabilir miyim?", a: "Evet. JPG, PNG ve WebP görsellerini birlikte sıralayabilir ve ortak bir sayfa düzeni seçebilirsiniz." },
      { q: "Görsellerin sırası veya kalitesi değişir mi?", a: "Hayır. PDF oluşturmadan önce görselleri sürükleyerek sayfa sırasını belirleyebilirsiniz; özgün görsel kalitesi korunur." },
    ],
  },
};

export const imgToPdfCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "JPG to PDF",
    title: "JPG to PDF Free, Offline & No Upload | GoSecurePDF",
    description: "Convert JPG photos into a PDF in the order you choose. Set the paper size and margins before saving the file.",
    keywords: "jpg to pdf, convert image to pdf, jpeg to pdf, photos to pdf, merge images into pdf, pictures to pdf online",
    h1: "JPG to PDF",
    tagline: "Convert JPG photos into a PDF in the order you choose. Set the paper size and margins before saving the file.",
    howToName: "JPG to PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose your images", text: "Select one or more images from your device and add them to the list of pages." },
      { name: "Arrange the photos", text: "Drag your JPG photos into order and choose a page size, orientation and margin." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faq: [
      { q: "Can I add PNG or WebP images alongside JPG files?", a: "Yes. Even on the JPG to PDF page, you can mix JPG, PNG, and WebP files in one PDF." },
      { q: "Do portrait and landscape photos keep their orientation?", a: "Yes. Choose your page layout and margin settings before exporting so both portrait and landscape photos fit cleanly." },
    ],
    crossLink: { href: "/pdf-to-jpg", label: "PDF to JPG" }
  },
  tr: {
    name: "JPG'den PDF'e",
    title: "JPG ve Fotoğraf PDF Yapma Ücretsiz (Yüklemesiz)",
    description: "JPG fotoğraflarını seçtiğiniz sırayla PDF'e dönüştürün. Kâğıt boyutunu ve kenar boşluklarını ayarlayın.",
    keywords: "jpg pdf yapma, fotoğrafları pdf yapma, resimleri tek pdf yap, jpg to pdf dönüştürücü, resimden pdf oluştur",
    h1: "JPG'den PDF'e",
    tagline: "JPG fotoğraflarını seçtiğiniz sırayla PDF'e dönüştürün. Kâğıt boyutunu ve kenar boşluklarını ayarlayın.",
    howToName: "JPG'den PDF'e",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Görselleri ekleyin", text: "Cihazınızdan bir veya birden fazla görsel seçerek bunları sayfa listesine ekleyin." },
      { name: "Fotoğrafları sıralayın", text: "JPG fotoğraflarını sürükleyip sıralayın. Sayfa boyutunu, yönünü ve kenar boşluğunu seçin." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "JPG dosyalarının yanına PNG veya WebP ekleyebilir miyim?", a: "Evet. JPG'den PDF'e sayfasında da JPG, PNG ve WebP görsellerini tek bir PDF'te birleştirebilirsiniz." },
      { q: "Dikey ve yatay fotoğrafların yönü korunur mu?", a: "Evet. Dışa aktarmadan önce sayfa düzenini seçerek dikey ve yatay fotoğrafları düzgün yerleştirebilirsiniz." },
    ],
    crossLink: { href: "/tr/pdf-to-jpg", label: "PDF'ten JPG'ye" }
  },
};
export const pngToPdfCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "PNG to PDF",
    title: "PNG to PDF Converter Free (No Upload) | GoSecurePDF",
    description: "Convert PNG images into pages of a single PDF file. Set the page orientation and leave room around each image.",
    keywords: "png to pdf, convert png to pdf, png image to pdf document, combine png to pdf, png to pdf converter free, transparent png to pdf",
    h1: "PNG to PDF",
    tagline: "Convert PNG images into pages of a single PDF file. Set the page orientation and leave room around each image.",
    howToName: "PNG to PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose your images", text: "Select one or more images from your device and add them to the list of pages." },
      { name: "Set page layout", text: "Arrange the PNG files in reading order and set the paper size, orientation and margins." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faq: [
      { q: "Will transparent PNG areas stay clean on PDF pages?", a: "PNG images are embedded with their original detail, and transparent areas sit over the white PDF page background." },
      { q: "Can I combine PNG screenshots with JPG or WebP images?", a: "Yes. You can drag PNG, JPG, and WebP files together into one ordered PDF." },
    ],
    crossLink: { href: "/pdf-to-png", label: "PDF to PNG" }
  },
  tr: {
    name: "PNG'den PDF'e",
    title: "PNG Dosyasını PDF Yapma Ücretsiz (Yüklemesiz)",
    description: "PNG görsellerini tek bir PDF'in sayfalarına dönüştürün. Her görselin çevresinde kalacak boşluğu ayarlayın.",
    keywords: "png pdf yapma, png to pdf çevirici, png yi pdf yapma, şeffaf png pdf yap, pngleri birleştir pdf yap, resimleri pdf yapma",
    h1: "PNG'den PDF'e",
    tagline: "PNG görsellerini tek bir PDF'in sayfalarına dönüştürün. Her görselin çevresinde kalacak boşluğu ayarlayın.",
    howToName: "PNG'den PDF'e",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Görselleri ekleyin", text: "Cihazınızdan bir veya birden fazla görsel seçerek bunları sayfa listesine ekleyin." },
      { name: "Sayfa düzenini seçin", text: "PNG dosyalarını sıralayın, ardından kâğıt boyutunu, sayfa yönünü ve kenar boşluğunu seçin." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "Şeffaf PNG alanları PDF sayfalarında nasıl görünür?", a: "PNG görselleri özgün ayrıntılarıyla eklenir ve şeffaf alanlar beyaz PDF sayfa arka planı üzerinde temiz görünür." },
      { q: "PNG ekran görüntülerini JPG veya WebP görselleriyle birleştirebilir miyim?", a: "Evet. PNG, JPG ve WebP dosyalarını tek bir PDF içinde istediğiniz sıraya dizebilirsiniz." },
    ],
    crossLink: { href: "/tr/pdf-to-png", label: "PDF'ten PNG'ye" }
  },
};
export const flattenCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Flatten PDF Forms",
    title: "Flatten PDF Forms Free (No Upload) | GoSecurePDF",
    description: "Flatten PDF form fields to fix their values on the page. Removing annotations can also affect clickable links.",
    keywords: "flatten pdf, make pdf non editable, flatten pdf form fields, lock pdf forms, flatten annotations pdf",
    h1: "Flatten PDF Forms",
    tagline: "Flatten PDF form fields to fix their values on the page. Removing annotations can also affect clickable links.",
    howToName: "Flatten PDF Forms",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Open the form", text: "Choose an interactive PDF with form fields and keep a blank copy for future use." },
      { name: "Check annotation settings", text: "Choose whether to remove annotations as well, then flatten the form fields in the PDF." },
      { name: "Save a fixed copy", text: "Download the PDF and verify the answers. Keep the editable original for later changes." },
    ],
    faq: [
      { q: "Can I edit the fields after saving?", a: "The answers become page content. Keep the original interactive form if you need to make changes." },
      { q: "Why flatten a PDF before emailing or archiving?", a: "Flattening locks form entries into the page appearance so recipients see the exact filled values in any viewer without accidentally editing fields." },
    ],
    crossLink: { href: "/protect-pdf", label: "Encrypt PDF" }
  },
  tr: {
    name: "PDF Form Alanlarını Sabitle",
    title: "PDF Form Alanlarını Sabitleme Ücretsiz (Yüklemesiz)",
    description: "PDF formundaki yanıtları sayfa üzerinde sabitleyin. Notları kaldırmak bağlantıları da etkileyebilir.",
    keywords: "pdf düzleştirme, pdf form kilitleme, pdf düzenlenemez yapma, pdf flatten, değiştirilemez pdf yap",
    h1: "PDF Form Alanlarını Sabitle",
    tagline: "PDF formundaki yanıtları sayfa üzerinde sabitleyin. Notları kaldırmak bağlantıları da etkileyebilir.",
    howToName: "PDF Form Alanlarını Sabitle",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Formu açın", text: "Doldurulabilir alanları olan bir PDF formu seçin ve ilerisi için boş bir kopyasını saklayın." },
      { name: "Not ayarını inceleyin", text: "Notların da silinip silinmeyeceğini seçin ve form alanlarını sayfa üzerinde sabitleyin." },
      { name: "Sabit kopyayı kaydedin", text: "PDF'i indirip yanıtları kontrol edin. Değişiklik yapabilmek için ilk formu saklayın." },
    ],
    faq: [
      { q: "Kaydettikten sonra alanları düzenleyebilir miyim?", a: "Yanıtlar sayfa içeriğine dönüşür. Sonradan değişiklik yapmak için özgün formu saklayın." },
      { q: "Göndermeden veya arşivlemeden önce neden düzleştirmeliyim?", a: "Düzleştirme form yanıtlarını sayfa görünümüne sabitler; böylece alıcılar hangi görüntüleyiciyi kullanırsa kullansın alanları yanlışlıkla değiştirmeden aynı içeriği görür." },
    ],
    crossLink: { href: "/tr/protect-pdf", label: "PDF Şifrele" }
  },
};
export const signCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Sign PDF",
    title: "Sign PDF Free Online (No Upload) | GoSecurePDF",
    description: "Sign a PDF with a drawn, typed or uploaded signature. The visible mark does not include a digital certificate.",
    keywords: "sign pdf, electronic signature pdf, add signature to pdf, esign pdf free, draw signature pdf, sign contract online",
    h1: "Sign PDF",
    tagline: "Sign a PDF with a drawn, typed or uploaded signature. The visible mark does not include a digital certificate.",
    howToName: "Sign PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check the page", text: "Open the PDF and find a clear area on the page where the signature should appear." },
      { name: "Place your signature", text: "Draw, type or upload a signature, then choose where to place it on the PDF page." },
      { name: "Check the signature", text: "Open the signed PDF and check that the signature is legible and clear of the text." },
    ],
    faq: [
      { q: "Is this a certificate-based signature?", a: "No. Your signature is a visible mark placed on the page." },
      { q: "Can I resize and place my signature on any page?", a: "Yes. Draw or upload your signature, pick the page, and position it exactly where needed before downloading." },
    ],
    crossLink: { href: "/protect-pdf", label: "Encrypt PDF" }
  },
  tr: {
    name: "PDF İmzala",
    title: "PDF İmzalama Ücretsiz (Dosya Yüklemeden)",
    description: "PDF'e çizdiğiniz, yazdığınız veya yüklediğiniz imzayı ekleyin. Bu görsel imza dijital sertifika içermez.",
    keywords: "pdf imzala, pdf e imza ekleme, pdf imzalama programı, sözleşme imzalama online, ücretsiz pdf imza",
    h1: "PDF İmzala",
    tagline: "PDF'e çizdiğiniz, yazdığınız veya yüklediğiniz imzayı ekleyin. Bu görsel imza dijital sertifika içermez.",
    howToName: "PDF İmzala",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Sayfayı inceleyin", text: "PDF'i açıp imzalayacağınız sayfada imzanın sığacağı boş bir yer olup olmadığına bakın." },
      { name: "İmzayı yerleştirin", text: "İmzanızı çizin, yazın veya görsel olarak ekleyin. Sayfayı ve imzanın konumunu seçin." },
      { name: "İmzayı kontrol edin", text: "İmzalı PDF'i açın. İmzanın okunaklı olduğuna ve metni kapatmadığına emin olun." },
    ],
    faq: [
      { q: "Bu imza sertifikalı mı?", a: "Hayır. Sayfaya imzanızın görüntüsü yerleştirilir." },
      { q: "İmzamı istediğim sayfaya ve boyuta yerleştirebilir miyim?", a: "Evet. İmzanızı çizip veya yükleyip ilgili sayfada tam gereken yere yerleştirdikten sonra PDF'i indirebilirsiniz." },
    ],
    crossLink: { href: "/tr/protect-pdf", label: "PDF Şifrele" }
  },
};
export const extractImagesCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Extract Images from PDF",
    title: "Extract Images from PDF Free (No Upload) | GoSecurePDF",
    description: "Extract images embedded in a PDF into a ZIP archive. Choose the pages and skip small icons if you prefer.",
    keywords: "extract images from pdf, rip images from pdf, get photos from pdf, save images from pdf, download pictures from pdf",
    h1: "Extract Images from PDF",
    tagline: "Extract images embedded in a PDF into a ZIP archive. Choose the pages and skip small icons if you prefer.",
    howToName: "Extract Images from PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check the source", text: "Choose a PDF with embedded pictures. For complete page images, use PDF to PNG." },
      { name: "Set image options", text: "Choose the pages and output format, then decide whether to exclude small icons." },
      { name: "Open the ZIP", text: "Download the ZIP archive and open it to check which embedded images were extracted." },
    ],
    faq: [
      { q: "How can I export an entire page?", a: "Use PDF to JPG or PDF to PNG for full pages. This tool collects individual images stored in the PDF." },
      { q: "How are multiple extracted images downloaded?", a: "Extracted images are bundled into a single ZIP archive named after your document." },
    ],
    crossLink: { href: "/pdf-to-jpg", label: "PDF to JPG" }
  },
  tr: {
    name: "PDF'ten Görsel Çıkar",
    title: "PDF İçindeki Görselleri Çıkarma Ücretsiz (Yüklemesiz)",
    description: "PDF'e gömülü görselleri bir ZIP dosyasına çıkarın. Sayfaları seçip küçük simgeleri kapsam dışında bırakın.",
    keywords: "pdf görselleri çıkar, pdf ten fotoğraf alma, pdf içindeki resimleri kaydetme, pdf resim ayıklama, pdf fotoğraflarını indir",
    h1: "PDF'ten Görsel Çıkar",
    tagline: "PDF'e gömülü görselleri bir ZIP dosyasına çıkarın. Sayfaları seçip küçük simgeleri kapsam dışında bırakın.",
    howToName: "PDF'ten Görsel Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Kaynağı kontrol edin", text: "Gömülü görseller içeren PDF'i seçin. Tüm sayfayı almak için PDF'ten PNG'ye aracını kullanın." },
      { name: "Görsel biçimini seçin", text: "Sayfaları ve çıktı biçimini seçin. Dilerseniz küçük simgeleri atlayarak görselleri çıkarın." },
      { name: "ZIP dosyasını açın", text: "ZIP dosyasını indirip açın ve içindeki görselleri PDF'teki asıllarıyla karşılaştırın." },
    ],
    faq: [
      { q: "Sayfanın tamamını nasıl alabilirim?", a: "Tam sayfa için JPG veya PNG dönüşümünü seçin. Bu araç PDF'e gömülü görselleri ayrı ayrı çıkarır." },
      { q: "Birden fazla çıkarılan görsel nasıl indirilir?", a: "PDF'ten çıkarılan tüm görseller belgenin adını taşıyan tek bir ZIP arşivinde toplanır." },
    ],
    crossLink: { href: "/tr/pdf-to-jpg", label: "PDF'ten JPG'ye" }
  },
};
export const compressCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Compress PDF",
    title: "Compress PDF Free Without Uploading (0 KB Sent)",
    description: "Compress a PDF by re-encoding images inside the file. The size reduction depends on the images in your document.",
    keywords: "compress pdf, reduce pdf size, make pdf smaller",
    h1: "Compress PDF",
    tagline: "Compress a PDF by re-encoding images inside the file. The size reduction depends on the images in your document.",
    howToName: "Compress PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose a PDF", text: "Choose a PDF with photos or scans and note its file size before compression starts." },
      { name: "Let compression finish", text: "Images are processed automatically using a fixed preset. Wait for the size comparison." },
      { name: "Check the size", text: "Download the PDF and check both the file size and the quality of photos and diagrams." },
    ],
    faq: [
      { q: "How much smaller will the PDF be?", a: "The result depends on the images. If processing cannot reduce the size, the original file data is returned." },
      { q: "Can photo quality change?", a: "Yes. Re-encoding can affect detail. Compare small text and images before using the new PDF." },
    ],
    crossLink: { href: "/protect-pdf", label: "Encrypt PDF" }
  },
  tr: {
    name: "PDF Küçült",
    title: "PDF Küçültme Ücretsiz ve Dosya Yüklemeden (0 KB)",
    description: "PDF'in içindeki görselleri yeniden kodlayarak dosyayı küçültün. Boyut farkı belgedeki görsellere bağlıdır.",
    keywords: "pdf küçültme, pdf boyutu küçültme, pdf dosya boyutu azaltma",
    h1: "PDF Küçült",
    tagline: "PDF'in içindeki görselleri yeniden kodlayarak dosyayı küçültün. Boyut farkı belgedeki görsellere bağlıdır.",
    howToName: "PDF Küçült",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Fotoğraf veya tarama içeren PDF'in boyutuna bakın ve küçültmek için dosyayı seçin." },
      { name: "İşlemin bitmesini bekleyin", text: "Araç görselleri sabit bir ayarla yeniden kodlar. İşlem bitince dosya boyutlarını karşılaştırın." },
      { name: "Boyutu kontrol edin", text: "PDF'i indirin. Dosya boyutunu ve görsellerdeki ayrıntıları özgün belgeyle karşılaştırın." },
    ],
    faq: [
      { q: "PDF ne kadar küçülür?", a: "Sonuç görsellere bağlıdır. Dosya küçülmezse araç özgün dosya verilerini döndürür." },
      { q: "Fotoğrafların kalitesi değişir mi?", a: "Evet. Yeniden kodlama ayrıntıları etkileyebilir. Yeni dosyayı kullanmadan önce küçük yazıları ve fotoğrafları kontrol edin." },
    ],
    crossLink: { href: "/tr/protect-pdf", label: "PDF Şifrele" }
  },
};
export const redactCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Redact PDF Areas",
    title: "Redact PDF Free (Permanent, No Upload) | GoSecurePDF",
    description: "Permanently redact the areas you mark on PDF pages. All pages become images, so text selection is lost.",
    keywords: "redact PDF areas, permanently redact PDF",
    h1: "Redact PDF Areas",
    tagline: "Permanently redact the areas you mark on PDF pages. All pages become images, so text selection is lost.",
    howToName: "Redact PDF Areas",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Open your PDF", text: "Select the PDF and find the first page with information you need to redact." },
      { name: "Mark sensitive areas", text: "Drag across each item to cover it fully. Review the boxes on every page before applying." },
      { name: "Check the copy", text: "Download the redacted PDF and check that no sensitive details are still visible." },
    ],
    faq: [
      { q: "Can I select text after redaction?", a: "No. Every page is rasterized at 150 DPI, selected pixels are blacked out directly, and a fresh PDF is built without the original text layer, OCR text, annotations, attachments, thumbnails, or metadata." },
      { q: "What is the difference between visual redaction and metadata sanitization?", a: "Visual redaction rasterizes every page at 150 DPI, overwrites selected areas directly in the pixel buffer, and creates a fresh PDF with no original text layer, OCR layer, annotations, attachments, thumbnails, or metadata. Metadata sanitization removes hidden document properties, JavaScript actions, thumbnails, and attachments while keeping visible page content intact." },
    ],
    crossLink: { href: "/sanitize-pdf", label: "Clear PDF Metadata" }
  },
  tr: {
    name: "PDF'te Alan Karart",
    title: "PDF Karartma ve Sansürleme Ücretsiz (Kalıcı, Yüklemesiz)",
    description: "PDF'te işaretlediğiniz alanları kalıcı olarak karartın. Tüm sayfalar görsele dönüşür ve metin seçilemez.",
    keywords: "pdf alan karartma, kalıcı pdf karartma",
    h1: "PDF'te Alan Karart",
    tagline: "PDF'te işaretlediğiniz alanları kalıcı olarak karartın. Tüm sayfalar görsele dönüşür ve metin seçilemez.",
    howToName: "PDF'te Alan Karart",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i açın", text: "PDF'i seçin ve karartmanız gereken bilgilerin bulunduğu ilk sayfayı açın." },
      { name: "Alanları işaretleyin", text: "Her bilgiyi tamamen örtecek bir kutu çizin. Uygulamadan önce tüm sayfalara tekrar bakın." },
      { name: "Kopyayı kontrol edin", text: "Karartılmış PDF'i indirin ve hassas bilgilerin görünmediğini sayfa sayfa kontrol edin." },
    ],
    faq: [
      { q: "Karartmadan sonra metin seçilebilir mi?", a: "Hayır. Her sayfa 150 DPI görsel olarak işlenir, seçilen pikseller doğrudan siyaha çevrilir ve eski metin katmanı, OCR metni, açıklamalar, ekler, küçük resimler ve meta veriler olmadan yeni bir PDF oluşturulur." },
      { q: "Görsel karartma ile meta veri temizleme arasındaki fark nedir?", a: "Görsel karartma her sayfayı 150 DPI görsel olarak işler, seçilen alanların piksellerini doğrudan siyaha çevirir ve eski metin katmanı, OCR katmanı, açıklamalar, ekler, küçük resimler ve meta veriler olmadan yeni bir PDF oluşturur. Meta veri temizleme ise görünür sayfa içeriğini korurken gizli belge özelliklerini, JavaScript betiklerini, küçük resimleri ve ekleri siler." },
    ],
    crossLink: { href: "/tr/sanitize-pdf", label: "PDF Belge Bilgilerini Temizle" }
  },
};
export const repairCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Repair PDF",
    title: "Repair Corrupted PDF Free (No Upload) | GoSecurePDF",
    description: "Try to repair a damaged PDF by rebuilding its structure. The tool can only process files it can still open.",
    keywords: "repair pdf, fix corrupted pdf, recover broken pdf, damaged pdf fixer, open broken pdf online",
    h1: "Repair PDF",
    tagline: "Try to repair a damaged PDF by rebuilding its structure. The tool can only process files it can still open.",
    howToName: "Repair PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Keep the original", text: "Make a copy of the damaged PDF and select that copy to try the repair process." },
      { name: "Start the repair", text: "Run the repair to rewrite the parts of the file that the PDF reader can still access." },
      { name: "Test the copy", text: "If a copy is produced, open it in a PDF reader and check for missing pages or images." },
    ],
    faq: [
      { q: "Can every PDF be repaired?", a: "No. If the reader cannot open the file, the tool cannot rebuild its structure or recover lost pages." },
      { q: "Does repair overwrite my original file?", a: "No. It downloads a separate copy with _repaired.pdf in the name so your original document stays untouched." },
    ],
    crossLink: { href: "/compress-pdf", label: "Compress PDF" }
  },
  tr: {
    name: "PDF Onar",
    title: "Bozuk PDF Onarma Ücretsiz (Dosya Yüklemeden)",
    description: "Bozuk PDF'in okunabilen kısımlarını onarmayı deneyin. Araç yalnızca açabildiği belgeleri yeniden yazabilir.",
    keywords: "pdf onarma, bozuk pdf açma, hasarlı pdf düzeltme, pdf tamir etme, açılmayan pdf kurtarma",
    h1: "PDF Onar",
    tagline: "Bozuk PDF'in okunabilen kısımlarını onarmayı deneyin. Araç yalnızca açabildiği belgeleri yeniden yazabilir.",
    howToName: "PDF Onar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Aslını saklayın", text: "Bozuk PDF'in bir kopyasını oluşturun ve onarım denemesi için bu kopyayı seçin." },
      { name: "Onarımı başlatın", text: "İşlemi başlatın. Araç PDF'in okuyabildiği bölümlerini kullanarak dosyayı yeniden yazar." },
      { name: "Kopyayı sınayın", text: "Yeni dosya oluşursa PDF okuyucuda açın ve eksik sayfa veya görsel olup olmadığına bakın." },
    ],
    faq: [
      { q: "Her PDF onarılabilir mi?", a: "Hayır. Okuyucu dosyayı açamazsa araç yapıyı yeniden kuramaz. Kayıp sayfaları geri getiremez." },
      { q: "Onarım özgün dosyamın üzerine yazar mı?", a: "Hayır. Asıl belgeniz değişmeden kalır; onarılan sürüm adına _repaired.pdf eklenmiş ayrı bir dosya olarak iner." },
    ],
    crossLink: { href: "/tr/compress-pdf", label: "PDF Küçült" }
  },
};
export const grayscaleCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Convert PDF to Grayscale",
    title: "Convert PDF to Grayscale Free (Black & White, No Upload)",
    description: "Convert color PDF pages to images in shades of gray. Text may lose its selectability in the converted document.",
    keywords: "grayscale pdf, black and white pdf, convert pdf to b&w, remove color from pdf, save printer ink pdf",
    h1: "Convert PDF to Grayscale",
    tagline: "Convert color PDF pages to images in shades of gray. Text may lose its selectability in the converted document.",
    howToName: "Convert PDF to Grayscale",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Convert the colors", text: "Start the conversion to render each page as an image with a range of gray tones." },
      { name: "Check the details", text: "Download the PDF and zoom in on small print to check the clarity of the new page images." },
    ],
    faq: [
      { q: "Can I still select text after converting to grayscale?", a: "No. Every page is rendered as a grayscale image at about 144 DPI (2x scale), so text becomes part of the image and is no longer selectable or searchable." },
      { q: "Will my PDF file size get smaller?", a: "Not always. Because pages are re-saved as raster images, text-heavy vector PDFs can grow in size, while some color-heavy scans may shrink." },
    ],
    crossLink: { href: "/compress-pdf", label: "Compress PDF" }
  },
  tr: {
    name: "PDF'i Gri Tonlara Dönüştür",
    title: "PDF Siyah Beyaza Çevirme Ücretsiz (Gri Ton, Yüklemesiz)",
    description: "Renkli PDF sayfalarını gri tonlara dönüştürün. Sayfalar görsele dönüştüğü için metin seçilemeyebilir.",
    keywords: "pdf siyah beyaz yapma, renkli pdf i siyah beyaza çevirme, pdf grayscale yapma, yazıcı dostu pdf, pdf renklerini sil",
    h1: "PDF'i Gri Tonlara Dönüştür",
    tagline: "Renkli PDF sayfalarını gri tonlara dönüştürün. Sayfalar görsele dönüştüğü için metin seçilemeyebilir.",
    howToName: "PDF'i Gri Tonlara Dönüştür",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "Renkleri dönüştürün", text: "Dönüştürmeyi başlatın. Araç her sayfayı farklı gri tonları içeren bir görsele çevirir." },
      { name: "Ayrıntıları inceleyin", text: "PDF'i indirip küçük yazılara yakınlaşın ve yeni sayfa görüntülerinin okunaklılığını inceleyin." },
    ],
    faq: [
      { q: "Gri tonlamaya çevirdikten sonra metin seçilebilir mi?", a: "Hayır. Her sayfa yaklaşık 144 DPI (2x ölçek) gri tonlamalı görsel olarak kaydedilir; metin görselin parçası olur ve seçilemez ya da aranamaz." },
      { q: "Dosya boyutu küçülür mü?", a: "Her zaman değil. Sayfalar görsel olarak yeniden kaydedildiği için yoğun metin içeren vektör PDF dosyaları büyüyebilir; renkli taramalarda ise boyut düşebilir." },
    ],
    crossLink: { href: "/tr/compress-pdf", label: "PDF Küçült" }
  },
};
export const resizeCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Resize PDF Pages",
    title: "Resize PDF Pages to A4/Letter Free (No Upload)",
    description: "Resize PDF pages to fit a different paper size. Choose how much space to leave around the original page content.",
    keywords: "resize pdf, change pdf page size, scale pdf pages, convert pdf to a4, resize pdf to letter",
    h1: "Resize PDF Pages",
    tagline: "Resize PDF pages to fit a different paper size. Choose how much space to leave around the original page content.",
    howToName: "Resize PDF Pages",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Set paper size", text: "Select a paper size and margin so the original content fits inside the new page." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faq: [
      { q: "Do page proportions change?", a: "The tool scales the content proportionally to fit the area inside the margins." },
      { q: "Which target page sizes are supported?", a: "You can resize pages to A4, US Letter, or keep a Fit layout while adjusting margins around the scaled content." },
    ],
    crossLink: { href: "/crop-pdf", label: "Crop PDF" }
  },
  tr: {
    name: "PDF Sayfa Boyutunu Değiştir",
    title: "PDF Sayfa Boyutu Değiştirme Ücretsiz (A4, Yüklemesiz)",
    description: "PDF sayfalarını farklı bir kâğıt boyutuna uyarlayın. İçeriğin çevresinde kalacak kenar boşluğunu seçin.",
    keywords: "pdf boyutlandırma, pdf a4 yapma, pdf kağıt boyutu değiştirme, pdf letter to a4, pdf sayfa ölçüsü değiştir",
    h1: "PDF Sayfa Boyutunu Değiştir",
    tagline: "PDF sayfalarını farklı bir kâğıt boyutuna uyarlayın. İçeriğin çevresinde kalacak kenar boşluğunu seçin.",
    howToName: "PDF Sayfa Boyutunu Değiştir",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "Kâğıt boyutunu seçin", text: "Hedef kâğıt boyutunu ve içeriğin çevresinde bırakmak istediğiniz boşluğu belirleyin." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "İçerik orantılı mı ölçeklenir?", a: "Evet. İçerik en ve boy oranı korunarak kenar boşluklarının arasına sığdırılır." },
      { q: "Hangi hedef sayfa boyutları desteklenir?", a: "Sayfaları A4, US Letter veya Sığdır (Fit) düzenine getirebilir ve kenar boşluklarını içeriğe göre ayarlayabilirsiniz." },
    ],
    crossLink: { href: "/tr/crop-pdf", label: "PDF Kırp" }
  },
};
export const scanCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Scan to PDF",
    title: "Scan Documents to PDF Free in Browser (No Upload)",
    description: "Scan documents with your camera and save them as a PDF. Each photo becomes a page in the order you took it.",
    keywords: "scan to PDF, camera to PDF",
    h1: "Scan to PDF",
    tagline: "Scan documents with your camera and save them as a PDF. Each photo becomes a page in the order you took it.",
    howToName: "Scan to PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Allow camera access", text: "Allow your browser to use the camera and place the document on a flat, well-lit surface." },
      { name: "Capture each page", text: "Fit the whole page in the camera view and take a photo. Repeat for the remaining pages." },
      { name: "Save the PDF", text: "Create the PDF, download it and check that the pages are clear and in the right order." },
    ],
    faq: [
      { q: "Can I scan several pages?", a: "Yes. Take a photo of each page in order before creating the PDF. Each page keeps the proportions of its photo." },
      { q: "How are captured photos stored in the PDF?", a: "Each camera shot is saved as a high-quality JPEG (0.9) and embedded directly into the PDF, preserving original photo dimensions and proportions." },
    ],
    crossLink: { href: "/ocr-pdf", label: "Extract Text from PDF with OCR" }
  },
  tr: {
    name: "Kamerayla PDF Tara",
    title: "Kamerayla Belge Tarayıp PDF Yapma Ücretsiz (Yüklemesiz)",
    description: "Belgelerinizi kamerayla tarayıp tek PDF'e kaydedin. Her fotoğraf çekim sırasına göre ayrı bir sayfa olur.",
    keywords: "kamerayla pdf tara, belge tarama",
    h1: "Kamerayla PDF Tara",
    tagline: "Belgelerinizi kamerayla tarayıp tek PDF'e kaydedin. Her fotoğraf çekim sırasına göre ayrı bir sayfa olur.",
    howToName: "Kamerayla PDF Tara",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Kameraya izin verin", text: "Tarayıcının kamera erişimine izin verin ve belgeyi iyi aydınlatılmış düz bir zemine koyun." },
      { name: "Sayfaları çekin", text: "Sayfanın tamamını kadraja alıp fotoğrafını çekin. Kalan sayfaları da sırayla çekin." },
      { name: "PDF'i kaydedin", text: "PDF'i oluşturup indirin. Sayfaların sırasını ve yazıların okunaklılığını kontrol edin." },
    ],
    faq: [
      { q: "Birden fazla sayfa tarayabilir miyim?", a: "Evet. PDF'i oluşturmadan önce her sayfayı sırayla çekin. Sayfalar fotoğrafların en boy oranını korur." },
      { q: "Çekilen fotoğraflar PDF'e nasıl eklenir?", a: "Her çekim yüksek kaliteli JPEG (0.9) olarak alınır ve özgün boyut ile en boy oranı korunarak doğrudan PDF'e gömülür." },
    ],
    crossLink: { href: "/tr/ocr-pdf", label: "PDF'ten OCR ile Metin Çıkar" }
  },
};
export const bookletCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Create a PDF Booklet",
    title: "Create a Printable PDF Booklet Free (No Upload)",
    description: "Arrange PDF pages for a folded, double-sided booklet. Each side holds two pages in the order needed for folding.",
    keywords: "pdf booklet layout, booklet printing",
    h1: "Create a PDF Booklet",
    tagline: "Arrange PDF pages for a folded, double-sided booklet. Each side holds two pages in the order needed for folding.",
    howToName: "Create a PDF Booklet",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select your PDF", text: "Choose a PDF in reading order. The tool counts the pages to calculate the number of sheets." },
      { name: "Create the booklet", text: "Start the layout to pair the pages for folding. Blank spaces complete the last sheet." },
      { name: "Print both sides", text: "Download the booklet, print on both sides with short-edge binding and fold each sheet in half." },
    ],
    faq: [
      { q: "What if the page count is not a multiple of four?", a: "The tool leaves blank spaces so that each sheet has four page positions across its two sides." },
      { q: "How should I print the generated booklet PDF?", a: "Print double-sided with flip on short edge, then stack and fold the sheets in half down the center." },
    ],
    crossLink: { href: "/n-up-pdf", label: "Place Multiple PDF Pages per Sheet" }
  },
  tr: {
    name: "PDF Kitapçık Oluştur",
    title: "Yazdırılabilir PDF Kitapçık Oluşturma Ücretsiz",
    description: "PDF sayfalarını çift taraflı kitapçık baskısı için sıralayın. Her yüze katlama sırasına göre iki sayfa yerleşir.",
    keywords: "pdf kitapçık düzeni, kitapçık baskısı",
    h1: "PDF Kitapçık Oluştur",
    tagline: "PDF sayfalarını çift taraflı kitapçık baskısı için sıralayın. Her yüze katlama sırasına göre iki sayfa yerleşir.",
    howToName: "PDF Kitapçık Oluştur",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Okuma sırasındaki PDF'i seçin. Araç sayfaları sayarak gereken yaprak sayısını hesaplar." },
      { name: "Kitapçığı oluşturun", text: "Sayfaları katlama sırasına göre eşleştirmek için kitapçığı oluşturun. Eksik yerler boş kalır." },
      { name: "Çift taraflı yazdırın", text: "PDF'i indirip kısa kenardan çevirecek şekilde çift taraflı yazdırın ve yaprakları katlayın." },
    ],
    faq: [
      { q: "Sayfa sayısı dördün katı değilse ne olur?", a: "Her yaprağın iki yüzünde toplam dört sayfa yeri vardır. Eksik kalan yerler boş bırakılır." },
      { q: "Oluşturulan kitapçık PDF'ini nasıl yazdırmalıyım?", a: "Çift taraflı ve kısa kenardan çevirerek yazdırın; ardından yaprakları üst üste koyup ortadan ikiye katlayın." },
    ],
    crossLink: { href: "/tr/n-up-pdf", label: "PDF Sayfalarını Tek Yaprağa Sığdır" }
  },
};
export const compareCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Compare Two PDFs",
    title: "Compare Two PDFs Side by Side Free (No Upload)",
    description: "Compare two PDF versions with a slider or an overlay. Move between matching pages to spot changes in the layout.",
    keywords: "compare PDF files, PDF overlay, visual PDF comparison",
    h1: "Compare Two PDFs",
    tagline: "Compare two PDF versions with a slider or an overlay. Move between matching pages to spot changes in the layout.",
    howToName: "Compare Two PDFs",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose both PDFs", text: "Add the original and revised files separately or select both PDFs together in order." },
      { name: "Choose a view", text: "Drag the slider to reveal each version or overlay the pages to compare the same area." },
      { name: "Review the changes", text: "Move through the pages and note any differences you see. The tool does not create a report." },
    ],
    faq: [
      { q: "Will I get a list of changes?", a: "No. The comparison is visual. You can use the slider or overlay to inspect each page." },
      { q: "How do the slider and overlay modes work?", a: "Pages render side by side as visuals at 150 DPI. Slider mode drags a split bar between version A and version B, while overlay mode uses difference blending so changed regions stand out." },
    ],
    crossLink: { href: "/edit-pdf", label: "Add a White Box to PDF" }
  },
  tr: {
    name: "İki PDF'i Karşılaştır",
    title: "İki PDF Karşılaştırma Ücretsiz (Fark Bulma, Gizli)",
    description: "İki PDF'i kaydırıcıyla veya üst üste karşılaştırın. Sayfalar arasında geçiş yaparak düzen farklarını inceleyin.",
    keywords: "pdf karşılaştırma, pdf sürüm karşılaştırma",
    h1: "İki PDF'i Karşılaştır",
    tagline: "İki PDF'i kaydırıcıyla veya üst üste karşılaştırın. Sayfalar arasında geçiş yaparak düzen farklarını inceleyin.",
    howToName: "İki PDF'i Karşılaştır",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "İki PDF'i seçin", text: "Belgenin iki sürümünü ayrı ayrı ekleyin veya iki dosyayı aynı anda seçin." },
      { name: "Görünümü seçin", text: "İki sürümü görmek için kaydırıcıyı sürükleyin veya sayfaları üst üste getirip inceleyin." },
      { name: "Farkları inceleyin", text: "Sayfalar arasında ilerleyip gördüğünüz farkları not edin. Araç otomatik rapor üretmez." },
    ],
    faq: [
      { q: "Değişiklik listesi alabilir miyim?", a: "Hayır. Karşılaştırma görseldir. Sayfaları kaydırıcıyla veya üst üste inceleyebilirsiniz." },
      { q: "Kaydırıcı ve üst üste modları nasıl çalışır?", a: "Sayfalar 150 DPI görsel olarak karşılaştırılır. Kaydırıcı modu A ve B sürümlerini sürüklenebilir bir çizgiyle ayırır; üst üste modu ise fark karıştırması kullanarak değişen bölgeleri belirginleştirir." },
    ],
    crossLink: { href: "/tr/edit-pdf", label: "PDF'e Beyaz Kutu Ekle" }
  },
};
export const cropCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Crop PDF",
    title: "Crop PDF Pages Free (No Upload) | GoSecurePDF",
    description: "Crop PDF pages by framing the area to keep in view. Content outside the frame can remain inside the file.",
    keywords: "crop pdf, trim pdf margins, cut pdf borders, crop pdf pages online, adjust pdf margins",
    h1: "Crop PDF",
    tagline: "Crop PDF pages by framing the area to keep in view. Content outside the frame can remain inside the file.",
    howToName: "Crop PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Adjust the frame", text: "Move and resize the frame over the preview to set the visible area for all pages." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faq: [
      { q: "Is cropped content deleted?", a: "Content outside the visible page can remain in the document. Cropping is unsuitable for hiding confidential data." },
      { q: "Can I adjust margins before saving?", a: "Adjust the crop frame before saving to trim unwanted margins cleanly, and verify the preview on the first and last pages." },
    ],
    crossLink: { href: "/auto-crop", label: "Auto-Crop PDF" }
  },
  tr: {
    name: "PDF Kırp",
    title: "PDF Kırpma Ücretsiz (Dosya Yüklemeden)",
    description: "PDF'te görünmesini istediğiniz alanı seçerek sayfaları kırpın. Çerçeve dışındaki içerik dosyada kalabilir.",
    keywords: "pdf kırpma, pdf kenar boşluğu silme, pdf kenarlık kırp, pdf sayfa kırpıcı, online pdf crop",
    h1: "PDF Kırp",
    tagline: "PDF'te görünmesini istediğiniz alanı seçerek sayfaları kırpın. Çerçeve dışındaki içerik dosyada kalabilir.",
    howToName: "PDF Kırp",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "Çerçeveyi ayarlayın", text: "Önizlemedeki çerçeveyi taşıyıp boyutlandırarak sayfalarda görünecek alanı belirleyin." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "Kırpılan içerik silinir mi?", a: "Görünür alanın dışındaki içerik belgede kalabilir. Gizli bilgi içeren alanları saklamak için kırpmaya güvenmeyin." },
      { q: "Kenar boşluklarını nasıl kırpabilirim?", a: "Kaydetmeden önce kırpma çerçevesini ayarlayarak fazla kenar boşluklarını alabilir ve ilk ile son sayfadaki önizlemeyi kontrol edebilirsiniz." },
    ],
    crossLink: { href: "/tr/auto-crop", label: "PDF'i Otomatik Kırp" }
  },
};
export const ocrCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Extract Text from PDF with OCR",
    title: "OCR PDF to Text Free (English & Turkish, No Upload)",
    description: "Use OCR to read Turkish and English text in scans. Copy the result or save it as a plain text file.",
    keywords: "ocr pdf, extract text from image, scanned pdf to text, optical character recognition, convert image to text",
    h1: "Extract Text from PDF with OCR",
    tagline: "Use OCR to read Turkish and English text in scans. Copy the result or save it as a plain text file.",
    howToName: "Extract Text from PDF with OCR",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Add a scan", text: "Choose a scanned PDF, JPG or PNG with clear text in either Turkish or English." },
      { name: "Read the scan", text: "Run OCR and check the recognized text against the scan, especially names and numbers." },
      { name: "Save the text", text: "Copy the recognized text to the clipboard or download it as a plain text file." },
    ],
    faq: [
      { q: "Will the PDF become searchable?", a: "The result is plain text you can copy or download. The original PDF stays unchanged." },
      { q: "Which languages does OCR support and does it download anything?", a: "OCR runs with English and Turkish (eng+tur) via Tesseract. The language model downloads once on first use and recognition runs locally in your browser." },
    ],
    crossLink: { href: "/extract-text", label: "Extract Text from PDF" }
  },
  tr: {
    name: "PDF'ten OCR ile Metin Çıkar",
    title: "Taranmış PDF'ten Metin Çıkarma (Ücretsiz Türkçe OCR)",
    description: "Taranmış PDF ve görsellerden OCR ile metin çıkarın. Türkçe ve İngilizce metni kopyalayın veya TXT olarak alın.",
    keywords: "ocr pdf, resimdeki yazıyı kopyalama, taranmış pdf i metne çevirme, pdf yazı tanıma, optik karakter tanıma, fotoğraftaki yazıyı alma",
    h1: "PDF'ten OCR ile Metin Çıkar",
    tagline: "Taranmış PDF ve görsellerden OCR ile metin çıkarın. Türkçe ve İngilizce metni kopyalayın veya TXT olarak alın.",
    howToName: "PDF'ten OCR ile Metin Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Taramayı seçin", text: "Türkçe veya İngilizce yazıların okunabildiği bir PDF taraması, JPG ya da PNG seçin." },
      { name: "Metni tanıyın", text: "OCR işlemini başlatın. Özellikle adları ve sayıları taramadaki asıllarıyla karşılaştırın." },
      { name: "Metni kaydedin", text: "Tanıma sonucunu panoya kopyalayın veya düz metin olarak TXT dosyasına indirin." },
    ],
    faq: [
      { q: "PDF içinde arama yapabilir miyim?", a: "Araç kopyalanabilir düz metin verir. Özgün PDF'e aranabilir bir katman eklemez." },
      { q: "OCR hangi dilleri destekler ve internet gerekir mi?", a: "OCR, Tesseract ile İngilizce ve Türkçe (eng+tur) destekler. Dil modeli ilk kullanımda bir kez indirilir, metin tanıma ise tarayıcınızda yerel çalışır." },
    ],
    crossLink: { href: "/tr/extract-text", label: "PDF'ten Metin Çıkar" }
  },
};
export const removeBlankCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Delete Blank PDF Pages",
    title: "Delete Blank PDF Pages Free (No Upload) | GoSecurePDF",
    description: "Find and delete blank pages from a scanned PDF. Adjust sensitivity to account for specks and faint marks.",
    keywords: "remove blank pages from pdf, delete empty pages pdf, auto detect blank pages, clean scanned pdf, remove blank sheets",
    h1: "Delete Blank PDF Pages",
    tagline: "Find and delete blank pages from a scanned PDF. Adjust sensitivity to account for specks and faint marks.",
    howToName: "Delete Blank PDF Pages",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Open your PDF", text: "Select a PDF from your device and check the page order in the original document." },
      { name: "Check blank pages", text: "Set the detection sensitivity and review which pages are marked before deleting them." },
      { name: "Check the pages", text: "Download the new PDF and check the first and last pages and the order in between." },
    ],
    faq: [
      { q: "What about pale stamps or signatures?", a: "Check the marked pages before deletion. Change the sensitivity or unmark pages that contain faint marks." },
      { q: "Will my document stay intact if no blank pages are found?", a: "Yes. You can inspect detected pages before exporting and cancel or adjust sensitivity if nothing should be removed." },
    ],
    crossLink: { href: "/remove-pages", label: "Delete PDF Pages" }
  },
  tr: {
    name: "PDF'teki Boş Sayfaları Sil",
    title: "PDF Boş Sayfa Silme Ücretsiz (Yüklemesiz)",
    description: "PDF'teki boş sayfaları bulup kontrol ederek silin. Soluk izler varsa algılama hassasiyetini değiştirebilirsiniz.",
    keywords: "pdf boş sayfaları silme, otomatik boş sayfa silici, taranmış pdf boş sayfa temizleme, pdf beyaz sayfaları kaldır",
    h1: "PDF'teki Boş Sayfaları Sil",
    tagline: "PDF'teki boş sayfaları bulup kontrol ederek silin. Soluk izler varsa algılama hassasiyetini değiştirebilirsiniz.",
    howToName: "PDF'teki Boş Sayfaları Sil",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i açın", text: "Cihazınızdan bir PDF seçin ve işlem öncesinde belgenin sayfa sırasını kontrol edin." },
      { name: "Boş sayfaları inceleyin", text: "Hassasiyeti ayarlayın ve silmeden önce boş olarak işaretlenen sayfaları gözden geçirin." },
      { name: "Sayfaları kontrol edin", text: "Yeni PDF'i indirip ilk ve son sayfanın yanı sıra aradaki sayfaların sırasını kontrol edin." },
    ],
    faq: [
      { q: "Soluk damgalar veya imzalar varsa ne yapmalıyım?", a: "Silmeden önce işaretlenen sayfalara bakın. Hassasiyeti değiştirin veya soluk izler içeren sayfalardan işareti kaldırın." },
      { q: "Boş sayfa bulunmazsa belgem değişir mi?", a: "Hayır. Dışa aktarmadan önce işaretlenen sayfaları inceleyebilir, gerekirse hassasiyeti değiştirebilir veya işlemi iptal edebilirsiniz." },
    ],
    crossLink: { href: "/tr/remove-pages", label: "PDF Sayfa Sil" }
  },
};
export const editMetadataCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Edit PDF Metadata",
    title: "Edit PDF Metadata & Properties Free (No Upload)",
    description: "Edit the title, author and other details of a PDF. Fields you leave blank keep their existing values.",
    keywords: "edit pdf metadata, change pdf author, update pdf title, edit pdf properties, pdf metadata editor online",
    h1: "Edit PDF Metadata",
    tagline: "Edit the title, author and other details of a PDF. Fields you leave blank keep their existing values.",
    howToName: "Edit PDF Metadata",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check file properties", text: "Check the current document properties in your PDF reader, then select the file here." },
      { name: "Edit document details", text: "Enter a new title, author, subject or keywords and leave unchanged fields blank." },
      { name: "Check document properties", text: "Open the saved PDF in a reader and check its properties for the title and author." },
    ],
    faq: [
      { q: "Does leaving a field blank clear it?", a: "No. Empty fields keep their existing values. Use Clear PDF Metadata to clear document properties." },
      { q: "Does editing metadata affect page content?", a: "No. Only document properties such as title, author, subject, and keywords are updated; pages stay identical." },
    ],
    crossLink: { href: "/sanitize-pdf", label: "Clear PDF Metadata" }
  },
  tr: {
    name: "PDF Belge Bilgilerini Düzenle",
    title: "PDF Belge Bilgisi Düzenleme Ücretsiz (Yüklemesiz)",
    description: "PDF'in başlık, yazar ve konu bilgilerini düzenleyin. Boş bıraktığınız alanlarda mevcut değerler korunur.",
    keywords: "pdf meta veri düzenleme, pdf yazar adı değiştirme, pdf başlık değiştirme, pdf özellikleri düzenle, pdf metadata editor",
    h1: "PDF Belge Bilgilerini Düzenle",
    tagline: "PDF'in başlık, yazar ve konu bilgilerini düzenleyin. Boş bıraktığınız alanlarda mevcut değerler korunur.",
    howToName: "PDF Belge Bilgilerini Düzenle",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belge özelliklerine bakın", text: "PDF okuyucunuzda belgenin mevcut özelliklerine bakın ve ardından dosyayı buradan seçin." },
      { name: "Bilgileri düzenleyin", text: "Yeni başlık, yazar, konu veya anahtar kelimeleri girin. Değişmeyecek alanları boş bırakın." },
      { name: "Belge özelliklerini inceleyin", text: "Kaydettiğiniz PDF'i bir okuyucuda açıp belge özelliklerindeki başlık ve yazar alanlarına bakın." },
    ],
    faq: [
      { q: "Alanı boş bırakınca eski değer silinir mi?", a: "Hayır. Alan eski değerini korur. Belge özelliklerini silmek için PDF Belge Bilgilerini Temizle aracını kullanın." },
      { q: "Meta veri düzenlemek sayfa içeriğini değiştirir mi?", a: "Hayır. Yalnızca başlık, yazar, konu ve anahtar kelimeler gibi belge özellikleri güncellenir; sayfalar aynen kalır." },
    ],
    crossLink: { href: "/tr/sanitize-pdf", label: "PDF Belge Bilgilerini Temizle" }
  },
};
export const base64PdfCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Convert Between PDF and Base64",
    title: "PDF to Base64 & Base64 to PDF Free (No Upload)",
    description: "Convert a PDF to Base64 text or decode it back to PDF. Anyone with the string can recover the original file.",
    keywords: "base64 to pdf, decode base64 pdf, pdf to base64, convert base64 string to pdf, base64 pdf viewer",
    h1: "Convert Between PDF and Base64",
    tagline: "Convert a PDF to Base64 text or decode it back to PDF. Anyone with the string can recover the original file.",
    howToName: "Convert Between PDF and Base64",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose a direction", text: "Start with a PDF file to create text or a complete Base64 string to recover a PDF." },
      { name: "Convert the data", text: "Encode the PDF as text or paste the complete Base64 string to rebuild the PDF file." },
      { name: "Save the result", text: "Copy the Base64 text or download the decoded PDF, depending on the direction you chose." },
    ],
    faq: [
      { q: "Does Base64 protect a document?", a: "No. Anyone who has the full string can decode the PDF." },
      { q: "Does it support both PDF to Base64 and Base64 to PDF?", a: "Yes. Drop a PDF to generate its Base64 text, or paste a raw or Data URL Base64 string to decode and download it as decoded_document.pdf." },
    ],
    crossLink: { href: "/extract-text", label: "Extract Text from PDF" }
  },
  tr: {
    name: "PDF ve Base64 Dönüştürücü",
    title: "PDF Base64 Dönüştürücü Ücretsiz (Yüklemesiz)",
    description: "PDF'i Base64 metnine veya Base64 metnini PDF'e dönüştürün. Metni alan herkes dosyayı geri oluşturabilir.",
    keywords: "base64 to pdf, base64 pdf çözücü, pdf to base64, base64 kodunu pdf yapma, base64 pdf decoder online",
    h1: "PDF ve Base64 Dönüştürücü",
    tagline: "PDF'i Base64 metnine veya Base64 metnini PDF'e dönüştürün. Metni alan herkes dosyayı geri oluşturabilir.",
    howToName: "PDF ve Base64 Dönüştürücü",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Dönüşüm yönünü seçin", text: "Metin üretmek için PDF'i, PDF oluşturmak için dosyanın tam Base64 karşılığını hazırlayın." },
      { name: "Veriyi dönüştürün", text: "PDF'i metne dönüştürün veya dosyayı geri almak için Base64 metninin tamamını yapıştırın." },
      { name: "Sonucu kaydedin", text: "Seçtiğiniz yöne göre Base64 metnini kopyalayın veya metinden oluşturulan PDF'i indirin." },
    ],
    faq: [
      { q: "Base64 belgeyi korur mu?", a: "Hayır. Metnin tamamına sahip olan herkes PDF'i yeniden oluşturabilir." },
      { q: "Hem PDF'ten Base64'e hem Base64'ten PDF'e dönüşüm var mı?", a: "Evet. Base64 metni üretmek için PDF bırakabilir veya ham ya da Data URL biçimli Base64 metnini yapıştırıp decoded_document.pdf olarak indirebilirsiniz." },
    ],
    crossLink: { href: "/tr/extract-text", label: "PDF'ten Metin Çıkar" }
  },
};
export const invertPdfCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Invert PDF Colors",
    title: "Invert PDF Colors Free (Dark Mode / Negative, No Upload)",
    description: "Invert the colors of text and images throughout a PDF. Each page becomes an image at its original page size.",
    keywords: "invert PDF colors, negative colors",
    h1: "Invert PDF Colors",
    tagline: "Invert the colors of text and images throughout a PDF. Each page becomes an image at its original page size.",
    howToName: "Invert PDF Colors",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose your PDF", text: "Select a PDF from your device and keep the original so you can compare the colors." },
      { name: "Invert the colors", text: "The tool reverses light and dark tones across every page, including photos and diagrams." },
      { name: "Check the result", text: "Open the downloaded PDF and check the text contrast and colors in photos and diagrams." },
    ],
    faq: [
      { q: "Will I still be able to select the text?", a: "The new pages are images. Keep the original PDF if you need to search or copy its text." },
      { q: "What resolution is used when inverting colors?", a: "Each page is rendered via MuPDF at 200 DPI, inverted pixel by pixel, and saved as a PNG inside a new PDF at the original page size. Very large pages are capped at 32 million pixels." },
    ],
    crossLink: { href: "/grayscale-pdf", label: "Convert PDF to Grayscale" }
  },
  tr: {
    name: "PDF Renklerini Ters Çevir",
    title: "PDF Renklerini Ters Çevirme Ücretsiz (Negatif)",
    description: "PDF'teki metin ve görsellerin renklerini ters çevirin. Her sayfa aynı boyutta bir görsele dönüşür.",
    keywords: "pdf renklerini ters çevir, negatif renkler",
    h1: "PDF Renklerini Ters Çevir",
    tagline: "PDF'teki metin ve görsellerin renklerini ters çevirin. Her sayfa aynı boyutta bir görsele dönüşür.",
    howToName: "PDF Renklerini Ters Çevir",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Renklerini ters çevirmek istediğiniz PDF'i seçin ve karşılaştırmak için aslını saklayın." },
      { name: "Renkleri ters çevirin", text: "Araç fotoğraf ve şemalar dâhil tüm sayfalarda açık ve koyu tonları ters çevirir." },
      { name: "Sonucu inceleyin", text: "İndirilen PDF'i açıp yazıların kontrastını ve fotoğraflardaki renkleri kontrol edin." },
    ],
    faq: [
      { q: "Metni seçmeye devam edebilir miyim?", a: "Yeni sayfalar görsel olarak kaydedilir. Metinde arama yapmak veya yazıları kopyalamak için özgün PDF'i saklayın." },
      { q: "Ters çevrilen sayfalar hangi çözünürlükte kaydedilir?", a: "Her sayfa MuPDF ile 200 DPI çözünürlükte işlenir, renkleri piksel düzeyinde ters çevrilir ve özgün sayfa boyutunda PNG olarak yeni bir PDF'e kaydedilir. Çok büyük sayfalarda 32 milyon piksel sınırı uygulanır." },
    ],
    crossLink: { href: "/tr/grayscale-pdf", label: "PDF'i Gri Tonlara Dönüştür" }
  },
};
export const markdownPdfCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Markdown to PDF",
    title: "Markdown to PDF Converter Free (No Upload) | GoSecurePDF",
    description: "Convert Markdown text to a PDF from the preview. Check headings, lists and paragraphs as you edit the source.",
    keywords: "markdown to pdf, convert md to pdf, markdown pdf converter online, render markdown as pdf, md2pdf",
    h1: "Markdown to PDF",
    tagline: "Convert Markdown text to a PDF from the preview. Check headings, lists and paragraphs as you edit the source.",
    howToName: "Markdown to PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Enter Markdown text", text: "Type or paste Markdown into the editor, including any headings and lists you need." },
      { name: "Review the preview", text: "Check the rendered headings and list spacing, then adjust the Markdown before saving." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faq: [
      { q: "What gets saved?", a: "The PDF is based on the rendered preview. Check line breaks and long blocks of code after export." },
      { q: "How does it render the preview to PDF?", a: "The rendered HTML preview is captured to PDF in your browser, so check page breaks around wide tables or long code blocks." },
    ],
    crossLink: { href: "/html-to-pdf", label: "HTML to PDF" }
  },
  tr: {
    name: "Markdown'dan PDF'e",
    title: "Markdown PDF Dönüştürücü Ücretsiz (Yüklemesiz)",
    description: "Markdown metnini önizlemedeki düzene göre PDF'e dönüştürün. Başlıkları ve listeleri kaydetmeden inceleyin.",
    keywords: "markdown pdf yapma, md to pdf çevirici, markdown dan pdf oluşturma, github readme pdf yap, md2pdf online",
    h1: "Markdown'dan PDF'e",
    tagline: "Markdown metnini önizlemedeki düzene göre PDF'e dönüştürün. Başlıkları ve listeleri kaydetmeden inceleyin.",
    howToName: "Markdown'dan PDF'e",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Markdown metnini girin", text: "Metninizi başlıklarla ve listelerle birlikte Markdown biçiminde yazın veya alana yapıştırın." },
      { name: "Önizlemeyi inceleyin", text: "Başlıkların ve listelerin görünümünü kontrol edip gerekli değişiklikleri metinde yapın." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "PDF'e ne aktarılır?", a: "PDF önizlemeden oluşturulur. Kaydettikten sonra satır sonlarını ve uzun kod bloklarını kontrol edin." },
      { q: "Önizleme PDF olarak nasıl kaydedilir?", a: "Oluşturulan HTML önizlemesi tarayıcıda PDF'e aktarılır; geniş tablolar ve uzun kod bloklarındaki sayfa geçişlerini kontrol edin." },
    ],
    crossLink: { href: "/tr/html-to-pdf", label: "HTML'den PDF'e" }
  },
};
export const htmlPdfCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "HTML to PDF",
    title: "HTML to PDF Converter Free (No Upload) | GoSecurePDF",
    description: "Convert pasted HTML code into a PDF from its preview. Review the page layout before saving a copy of the result.",
    keywords: "html to pdf, convert html to pdf, web page to pdf, render html as pdf, html2pdf online converter",
    h1: "HTML to PDF",
    tagline: "Convert pasted HTML code into a PDF from its preview. Review the page layout before saving a copy of the result.",
    howToName: "HTML to PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Paste your HTML", text: "Paste HTML source code into the editor. A page address alone cannot supply the code." },
      { name: "Check the layout", text: "Review the rendered page and edit the HTML until the text and spacing look right." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faq: [
      { q: "Can I paste a web address?", a: "Paste the HTML code itself. The tool creates the PDF from the preview of that code." },
      { q: "Are external scripts or stylesheets loaded?", a: "Use self-contained HTML and inline styles when possible, because local rendering captures the preview directly inside the page." },
    ],
    crossLink: { href: "/markdown-to-pdf", label: "Markdown to PDF" }
  },
  tr: {
    name: "HTML'den PDF'e",
    title: "HTML PDF Dönüştürücü Ücretsiz (Yüklemesiz)",
    description: "Yapıştırdığınız HTML kodunu önizlemeden PDF'e dönüştürün. Kaydetmeden önce sayfa düzenini kontrol edin.",
    keywords: "html pdf yapma, html to pdf çevirici, web kodunu pdf yapma, html fatura pdf oluştur, online html2pdf",
    h1: "HTML'den PDF'e",
    tagline: "Yapıştırdığınız HTML kodunu önizlemeden PDF'e dönüştürün. Kaydetmeden önce sayfa düzenini kontrol edin.",
    howToName: "HTML'den PDF'e",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "HTML kodunu yapıştırın", text: "HTML kodunu düzenleme alanına yapıştırın. Tek başına bir web adresi kodun yerini tutmaz." },
      { name: "Düzeni kontrol edin", text: "Önizlemede metnin ve boşlukların nasıl göründüğüne bakıp HTML kodunu düzenleyin." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "Bir web adresi yapıştırabilir miyim?", a: "HTML kodunun kendisini yapıştırın. PDF bu kodun önizlemesinden oluşturulur." },
      { q: "Dış betikler veya stil dosyaları yüklenir mi?", a: "Mümkünse kendi içinde bütün HTML ve satır içi stiller kullanın; yerel oluşturucu doğrudan sayfadaki önizlemeyi kaydeder." },
    ],
    crossLink: { href: "/tr/markdown-to-pdf", label: "Markdown'dan PDF'e" }
  },
};
export const extractPagesCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Extract PDF Pages",
    title: "Extract Pages from PDF Free (No Upload) | GoSecurePDF",
    description: "Extract selected pages from a PDF into one new file. Keep just the chapters or forms you need to share.",
    keywords: "extract pdf pages, pull pages from pdf, save specific pages pdf, export single pdf page, split selected pages",
    h1: "Extract PDF Pages",
    tagline: "Extract selected pages from a PDF into one new file. Keep just the chapters or forms you need to share.",
    howToName: "Extract PDF Pages",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose a PDF", text: "Open the PDF and identify the pages that should go into the new document together." },
      { name: "Select the pages", text: "Mark the pages to extract, check the selection and copy them into a single PDF." },
      { name: "Check the pages", text: "Download the new PDF and check the first and last pages and the order in between." },
    ],
    faq: [
      { q: "How is this different from splitting a PDF?", a: "Extraction puts the selected pages in one file. Split PDF also offers one PDF per page." },
      { q: "Does extracting pages lower quality?", a: "No. Selected pages are copied into a new PDF with original vector text, images, and page order preserved." },
    ],
    crossLink: { href: "/split-pdf", label: "Split PDF" }
  },
  tr: {
    name: "PDF'ten Sayfa Çıkar",
    title: "PDF Sayfa Çıkarma Ücretsiz (Dosya Yüklemeden)",
    description: "Seçtiğiniz sayfaları PDF'ten tek dosya olarak çıkarın. Böylece yalnızca gereken bölümleri paylaşabilirsiniz.",
    keywords: "pdf sayfa ayıklama, pdf ten belirli sayfaları alma, pdf sayfa seçip kaydetme, pdf tek sayfa çıkarma",
    h1: "PDF'ten Sayfa Çıkar",
    tagline: "Seçtiğiniz sayfaları PDF'ten tek dosya olarak çıkarın. Böylece yalnızca gereken bölümleri paylaşabilirsiniz.",
    howToName: "PDF'ten Sayfa Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "PDF'i açın ve aynı dosyada toplamak istediğiniz sayfaların numaralarını belirleyin." },
      { name: "Sayfaları seçin", text: "Çıkarmak istediğiniz sayfaları işaretleyin ve seçiminizi tek bir PDF'e kopyalayın." },
      { name: "Sayfaları kontrol edin", text: "Yeni PDF'i indirip ilk ve son sayfanın yanı sıra aradaki sayfaların sırasını kontrol edin." },
    ],
    faq: [
      { q: "PDF Böl ile arasındaki fark nedir?", a: "Burada seçilen sayfalar tek dosyada toplanır. PDF Böl ile her sayfayı ayrı bir PDF olarak da alabilirsiniz." },
      { q: "Sayfa çıkarmak kaliteyi düşürür mü?", a: "Hayır. Seçilen sayfalar özgün vektör metin, görseller ve sayfa sırası korunarak yeni bir PDF'e kopyalanır." },
    ],
    crossLink: { href: "/tr/split-pdf", label: "PDF Böl" }
  },
};
export const annotatePdfCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Add Text to PDF",
    title: "Add Text & Notes to PDF Free (No Upload) | GoSecurePDF",
    description: "Add red text at a chosen position on a PDF page. Use it for a date, a label or a short note on the page.",
    keywords: "add text to pdf, pdf text note",
    h1: "Add Text to PDF",
    tagline: "Add red text at a chosen position on a PDF page. Use it for a date, a label or a short note on the page.",
    howToName: "Add Text to PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Position your text", text: "Type a short note, choose the page number and set the coordinates for the new text." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faq: [
      { q: "Can I edit this as a comment?", a: "The tool adds red text to the page itself. Keep a copy of the original to make changes later." },
      { q: "Does it support sticky notes or comments?", a: "No. This tool writes visible red text directly onto the chosen page coordinates and saves an annotated copy." },
    ],
    crossLink: { href: "/edit-pdf", label: "Add a White Box to PDF" }
  },
  tr: {
    name: "PDF'e Metin Ekle",
    title: "PDF Metin ve Not Ekleme Ücretsiz (Yüklemesiz)",
    description: "PDF sayfasında seçtiğiniz konuma kırmızı metin ekleyin. Tarih, kısa bir not veya etiket yazabilirsiniz.",
    keywords: "pdf metin ekle, pdf not ekle",
    h1: "PDF'e Metin Ekle",
    tagline: "PDF sayfasında seçtiğiniz konuma kırmızı metin ekleyin. Tarih, kısa bir not veya etiket yazabilirsiniz.",
    howToName: "PDF'e Metin Ekle",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "Metni yerleştirin", text: "Notunuzu yazın, sayfa numarasını seçin ve metnin yerleşeceği koordinatları girin." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "Eklenen metin yorum olarak düzenlenebilir mi?", a: "Kırmızı metin doğrudan sayfaya yazılır. Sonradan değişiklik yapmak için belgenin aslını saklayın." },
      { q: "Yapışkan not veya yorum ekliyor mu?", a: "Hayır. Bu araç seçtiğiniz sayfa konumuna doğrudan görünür kırmızı metin yazar ve yeni bir kopya kaydeder." },
    ],
    crossLink: { href: "/tr/edit-pdf", label: "PDF'e Beyaz Kutu Ekle" }
  },
};
export const editPdfCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Add a White Box to PDF",
    title: "Add a White Box to PDF Free (No Upload) | GoSecurePDF",
    description: "Cover a PDF area with a white rectangle for layout edits. The text underneath remains accessible in the file.",
    keywords: "white box on pdf, cover PDF area",
    h1: "Add a White Box to PDF",
    tagline: "Cover a PDF area with a white rectangle for layout edits. The text underneath remains accessible in the file.",
    howToName: "Add a White Box to PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Position the box", text: "Choose the page and set the position, width and height of the white rectangle." },
      { name: "Review the boxes", text: "Check the boxes on the saved PDF. Keep it private because the text can still be read." },
    ],
    faq: [
      { q: "Can someone recover covered text?", a: "Yes. Boxes only change the appearance of the page. Text underneath may still be searchable or selectable." },
      { q: "What does this editor actually add to a page?", a: "It places a solid white box over the area you choose. It does not erase underlying text or provide full paragraph editing; use Redact PDF Areas for sensitive data." },
    ],
    crossLink: { href: "/sign-pdf", label: "Sign PDF" }
  },
  tr: {
    name: "PDF'e Beyaz Kutu Ekle",
    title: "PDF Üzerine Beyaz Kutu Ekleme Ücretsiz (Yüklemesiz)",
    description: "PDF'te bir alanın üstünü beyaz bir kutuyla kapatın. Kutunun altındaki metne dosyadan hâlâ erişilebilir.",
    keywords: "pdf beyaz kutu, pdf alan kapatma",
    h1: "PDF'e Beyaz Kutu Ekle",
    tagline: "PDF'te bir alanın üstünü beyaz bir kutuyla kapatın. Kutunun altındaki metne dosyadan hâlâ erişilebilir.",
    howToName: "PDF'e Beyaz Kutu Ekle",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "Kutuyu yerleştirin", text: "Sayfayı seçin, ardından beyaz kutunun konumunu, genişliğini ve yüksekliğini belirleyin." },
      { name: "Kutuları kontrol edin", text: "PDF'teki kutuları inceleyin. Alttaki yazı okunabildiği için gizli dosyaları paylaşmayın." },
    ],
    faq: [
      { q: "Kapatılan yazı okunabilir mi?", a: "Evet. Kutular yalnızca sayfanın görünümünü değiştirir. Alttaki metin aranabilir veya seçilebilir." },
      { q: "Bu araç sayfaya tam olarak ne ekler?", a: "Seçtiğiniz alanın üzerine düz beyaz bir kutu yerleştirir. Alttaki metni silmez veya paragraf düzenlemez; gizli bilgiler için PDF'te Alan Karart aracını kullanın." },
    ],
    crossLink: { href: "/tr/sign-pdf", label: "PDF İmzala" }
  },
};
export const pdfFormsCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Fill PDF Forms",
    title: "Fill PDF Forms Free in Browser (No Upload)",
    description: "Fill in existing text fields in an interactive PDF form. Saving fixes your answers in place on the page.",
    keywords: "fill pdf forms, fillable pdf form, complete pdf form online, fill tax form pdf, sign pdf forms",
    h1: "Fill PDF Forms",
    tagline: "Fill in existing text fields in an interactive PDF form. Saving fixes your answers in place on the page.",
    howToName: "Fill PDF Forms",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Open the form", text: "Choose an interactive PDF with form fields and keep a blank copy for future use." },
      { name: "Fill the fields", text: "Enter your answers in the available text fields and check each entry before saving." },
      { name: "Save a fixed copy", text: "Download the PDF and verify the answers. Keep the editable original for later changes." },
    ],
    faq: [
      { q: "Can I edit the fields after saving?", a: "The answers become page content. Keep the original interactive form if you need to make changes." },
      { q: "Why flatten filled form fields on export?", a: "Flattening turns answers into fixed page content so every PDF reader displays the exact values without accidental edits." },
    ],
    crossLink: { href: "/flatten-pdf", label: "Flatten PDF Forms" }
  },
  tr: {
    name: "PDF Formu Doldur",
    title: "PDF Form Doldurma Ücretsiz (Dosya Yüklemeden)",
    description: "PDF formundaki mevcut metin alanlarını doldurun. Kaydettiğiniz kopyada yanıtlar sayfanın parçası olur.",
    keywords: "pdf form doldurma, interaktif pdf formu doldurucu, resmi evrak pdf doldur, dilekçe pdf formu doldurma",
    h1: "PDF Formu Doldur",
    tagline: "PDF formundaki mevcut metin alanlarını doldurun. Kaydettiğiniz kopyada yanıtlar sayfanın parçası olur.",
    howToName: "PDF Formu Doldur",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Formu açın", text: "Doldurulabilir alanları olan bir PDF formu seçin ve ilerisi için boş bir kopyasını saklayın." },
      { name: "Alanları doldurun", text: "Formdaki metin alanlarına yanıtlarınızı yazın ve kaydetmeden önce her birini kontrol edin." },
      { name: "Sabit kopyayı kaydedin", text: "PDF'i indirip yanıtları kontrol edin. Değişiklik yapabilmek için ilk formu saklayın." },
    ],
    faq: [
      { q: "Kaydettikten sonra alanları düzenleyebilir miyim?", a: "Yanıtlar sayfa içeriğine dönüşür. Sonradan değişiklik yapmak için özgün formu saklayın." },
      { q: "Doldurulan form alanları neden düzleştirilir?", a: "Düzleştirme yanıtları sabit sayfa içeriğine dönüştürür; böylece tüm PDF okuyucular aynı değerleri kazara değişmeden gösterir." },
    ],
    crossLink: { href: "/tr/flatten-pdf", label: "PDF Form Alanlarını Sabitle" }
  },
};
export const mixpdfCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Interleave PDF Pages",
    title: "Interleave & Alternate Two PDFs Free (No Upload)",
    description: "Interleave pages from two PDFs to combine two-sided scans. Set how many pages to take from each file in turn.",
    keywords: "mix pdf, alternate pdf pages, interleave pdf, merge odd and even pages, combine duplex scans",
    h1: "Interleave PDF Pages",
    tagline: "Interleave pages from two PDFs to combine two-sided scans. Set how many pages to take from each file in turn.",
    howToName: "Interleave PDF Pages",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Add both PDFs", text: "Select the two PDFs in order, starting with the one that contains the first page." },
      { name: "Set the pattern", text: "Choose how many pages to take from each PDF and reverse either stack if needed." },
      { name: "Check page pairs", text: "Open the saved PDF and check that the front and back of each sheet appear in order." },
    ],
    faq: [
      { q: "Which file should come first?", a: "Start with the file containing page one. If you scanned the backs in reverse order, reverse that stack before merging." },
      { q: "Can I mix unequal page counts or groups of pages?", a: "Yes. You can configure step counts for each file, and remaining pages from the longer PDF are appended at the end." },
    ],
    crossLink: { href: "/merge-pdf", label: "Merge PDFs" }
  },
  tr: {
    name: "İki PDF'i Dönüşümlü Birleştir",
    title: "İki PDF Dönüşümlü Birleştirme Ücretsiz (Yüklemesiz)",
    description: "İki PDF'ten sırayla sayfa alarak taramaları birleştirin. Ön ve arka yüzleri aynı dosyada eşleştirin.",
    keywords: "mix pdf, pdf sayfalarını karıştır, tek çift sayfa birleştirme, interleave pdf, arkalı önlü tarama birleştirme, pdf harmanlama",
    h1: "İki PDF'i Dönüşümlü Birleştir",
    tagline: "İki PDF'ten sırayla sayfa alarak taramaları birleştirin. Ön ve arka yüzleri aynı dosyada eşleştirin.",
    howToName: "İki PDF'i Dönüşümlü Birleştir",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "İki PDF'i ekleyin", text: "İlk sayfanın bulunduğu dosyayı 1. sıraya, araya eklenecek dosyayı 2. sıraya ekleyin." },
      { name: "Sıralamayı seçin", text: "Her PDF'ten kaçar sayfa alınacağını seçin. Arka yüzler ters tarandıysa o PDF'i sondan başa çevirin." },
      { name: "Önizlemeyi kontrol edin", text: "Alttaki çıktı sırasına bakın; uygunsa birleştirip indirin." },
    ],
    faq: [
      { q: "Önce hangi dosyayı eklemeliyim?", a: "İlk sayfanın bulunduğu dosyayla başlayın. Arka yüzleri sondan başa taradıysanız bu dosyanın sırasını ters çevirin." },
      { q: "Sayfa sayısı farklı dosyaları veya grupları birleştirebilir miyim?", a: "Evet. Her dosya için kaçar sayfa alınacağını seçebilirsiniz; uzun PDF'ten artan sayfalar en sona eklenir." },
    ],
    crossLink: { href: "/tr/merge-pdf", label: "PDF Birleştir" }
  },
};
export const splithalfpdfCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Split PDF Pages in Half",
    title: "Split PDF Pages in Half Free (No Upload)",
    description: "Split each PDF page into two halves in a single PDF. Separate facing book pages or cut a sheet horizontally.",
    keywords: "split pdf pages in half, split two page scans, cut pdf in half, split book scan pdf, horizontal vertical pdf split",
    h1: "Split PDF Pages in Half",
    tagline: "Split each PDF page into two halves in a single PDF. Separate facing book pages or cut a sheet horizontally.",
    howToName: "Split PDF Pages in Half",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check the spread", text: "Choose a PDF with facing pages and check which half should come first when reading." },
      { name: "Choose the cut", text: "Choose a vertical or horizontal cut, set the reading order and optionally skip the cover." },
      { name: "Check the pages", text: "Download the new PDF and check the first and last pages and the order in between." },
    ],
    faq: [
      { q: "Can I keep the cover whole?", a: "Yes. Skip the first page and split the remaining pages in the chosen direction." },
      { q: "Does it support both horizontal and vertical splits?", a: "Yes. Choose the split direction and reading order to separate two-page scans into individual pages in sequence." },
    ],
    crossLink: { href: "/split-pdf", label: "Split PDF" }
  },
  tr: {
    name: "PDF Sayfalarını İkiye Böl",
    title: "PDF Sayfalarını Ortadan İkiye Bölme Ücretsiz",
    description: "PDF sayfalarını ortadan yatay veya dikey olarak bölün. Yan yana taranmış kitap sayfalarını ayırabilirsiniz.",
    keywords: "pdf sayfalarını ikiye bölme, kitap taramasını bölme, yan yana iki sayfayı ayırma, pdf ortadan kesme",
    h1: "PDF Sayfalarını İkiye Böl",
    tagline: "PDF sayfalarını ortadan yatay veya dikey olarak bölün. Yan yana taranmış kitap sayfalarını ayırabilirsiniz.",
    howToName: "PDF Sayfalarını İkiye Böl",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Sayfa düzenine bakın", text: "Yan yana taranmış sayfaları içeren PDF'i seçip ilk hangi yarının okunacağını belirleyin." },
      { name: "Bölme yönünü seçin", text: "Yatay veya dikey kesimi ve okuma sırasını seçin. Dilerseniz kapağı olduğu gibi bırakın." },
      { name: "Sayfaları kontrol edin", text: "Yeni PDF'i indirip ilk ve son sayfanın yanı sıra aradaki sayfaların sırasını kontrol edin." },
    ],
    faq: [
      { q: "Kapak bütün kalabilir mi?", a: "Evet. İlk sayfayı atlayıp kalan sayfaları seçtiğiniz yönde ikiye bölebilirsiniz." },
      { q: "Hem yatay hem dikey bölmeyi destekliyor mu?", a: "Evet. Çift sayfa taramalarını sırayla tek sayfalara ayırmak için bölme yönünü ve okuma sırasını seçebilirsiniz." },
    ],
    crossLink: { href: "/tr/split-pdf", label: "PDF Böl" }
  },
};
export const extractbykeywordCopy = {
  en: {
    name: "Extract PDF Pages by Keyword",
    title: "Extract PDF Pages by Keyword Free (No Upload)",
    description: "Extract PDF pages that contain a word or phrase. Collect the matching pages in a new PDF for further review.",
    keywords: "extract pdf pages by keyword, search and split pdf, filter pdf pages by word, extract pages containing text",
    h1: "Extract PDF Pages by Keyword",
    tagline: "Extract PDF pages that contain a word or phrase. Collect the matching pages in a new PDF for further review.",
    howToName: "Extract PDF Pages by Keyword",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check the text", text: "Choose a PDF with selectable text. For image-only scans, use the OCR tool first." },
      { name: "Enter a search term", text: "Type the word or phrase to look for in the PDF text and start extracting matching pages." },
      { name: "Check the matches", text: "If pages match, open the new PDF and check the search term in its original context." },
    ],
    faq: [
      { q: "Will an image of a word match?", a: "Search uses the text layer. A photo of a word needs text recognition first." },
      { q: "What happens if the keyword matches on several pages?", a: "Every page containing a match in its text layer is collected into one new PDF in original document order." },
    ],
    crossLink: { href: "/extract-pages", label: "Extract PDF Pages" }
  },
  tr: {
    name: "PDF'ten Kelimeye Göre Sayfa Çıkar",
    title: "Kelimeye Göre PDF Sayfa Çıkarma Ücretsiz (Yüklemesiz)",
    description: "Aradığınız kelimeyi içeren sayfaları PDF'ten çıkarın. Eşleşen sayfaları tek bir belgede toplayabilirsiniz.",
    keywords: "kelimeye göre pdf sayfa çıkarma, aranan kelimenin sayfalarını ayırma, pdf te arama yapıp sayfaları bölme",
    h1: "PDF'ten Kelimeye Göre Sayfa Çıkar",
    tagline: "Aradığınız kelimeyi içeren sayfaları PDF'ten çıkarın. Eşleşen sayfaları tek bir belgede toplayabilirsiniz.",
    howToName: "PDF'ten Kelimeye Göre Sayfa Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Metni kontrol edin", text: "Metni seçilebilen bir PDF kullanın. Yalnızca görüntü içeren taramalar için önce OCR'ı deneyin." },
      { name: "Aranacak ifadeyi girin", text: "PDF metninde aramak istediğiniz kelimeyi veya ifadeyi yazıp sayfaları çıkarın." },
      { name: "Eşleşmeleri kontrol edin", text: "Eşleşme varsa yeni PDF'i açın ve ifadenin hangi cümlelerde geçtiğini kontrol edin." },
    ],
    faq: [
      { q: "Görseldeki kelimeler bulunur mu?", a: "Araç PDF metninde arama yapar. Yalnızca resim olarak bulunan yazıları önce OCR ile tanımak gerekir." },
      { q: "Anahtar kelime birden fazla sayfada geçerse ne olur?", a: "Metin katmanında eşleşme bulunan tüm sayfalar özgün sırayla tek bir yeni PDF dosyasında toplanır." },
    ],
    crossLink: { href: "/tr/extract-pages", label: "PDF'ten Sayfa Çıkar" }
  },
};

export const splitbysizeCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Split PDF by Size",
    title: "Split PDF by File Size Free (No Upload) | GoSecurePDF",
    description: "Split a PDF into parts up to your target size in MB. Oversized single pages are automatically compressed to help stay under the limit.",
    keywords: "split pdf by size, split pdf by mb, split pdf for email attachment, chunk large pdf, divide pdf by size limit, break down massive pdf",
    h1: "Split PDF by Size",
    tagline: "Split a PDF into parts up to your target size in MB. Oversized single pages are automatically compressed when needed.",
    howToName: "Split PDF by Size",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose your PDF", text: "Check the original file size, then select the PDF from your device or drop it here." },
      { name: "Set a target size", text: "Enter the target size in megabytes. Pages that already fit stay untouched; oversized single pages are automatically compressed." },
      { name: "Check part sizes", text: "Download the ZIP and review any notice if a page still exceeds your limit after compression." },
    ],
    faq: [
      { q: "What happens if a single page is larger than my limit?", a: "The tool automatically compresses images on that page step by step until it fits under your limit. If it still exceeds the limit, the summary lists the exact file and size." },
      { q: "How are multiple output parts downloaded?", a: "All resulting PDF parts are bundled into one ZIP archive." },
    ],
    crossLink: { href: "/compress-pdf", label: "Compress PDF" }
  },
  tr: {
    name: "PDF'i Boyuta Göre Böl",
    title: "PDF Dosya Boyutuna Göre Bölme Ücretsiz (Yüklemesiz)",
    description: "PDF'i belirlediğiniz MB sınırına göre parçalara bölün. Tek başına büyük sayfalar sınırı aşmaması için otomatik küçültülür.",
    keywords: "pdf mb ye göre bölme, boyuta göre pdf parçalama, eposta için pdf bölme, büyük pdf parçalara ayır, dosya boyutuna göre pdf böl",
    h1: "PDF'i Boyuta Göre Böl",
    tagline: "PDF'i belirlediğiniz MB sınırına göre parçalara bölün. Tek başına büyük sayfalar gerektiğinde otomatik küçültülür.",
    howToName: "PDF'i Boyuta Göre Böl",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Dosyanın başlangıç boyutuna bakın. Ardından PDF'i cihazınızdan seçin veya buraya bırakın." },
      { name: "Hedef boyutu belirleyin", text: "Her parça için MB sınırını girin. Sığan sayfalar olduğu gibi kalır; tek başına büyük sayfalar otomatik küçültülür." },
      { name: "Boyutları kontrol edin", text: "ZIP dosyasını indirin. Sınırı aşan bir parça kalırsa sonuç ekranında tam boyutu gösterilir." },
    ],
    faq: [
      { q: "Tek bir sayfa belirlediğim sınırdan büyükse ne olur?", a: "Araç o sayfadaki görselleri sınırın altına düşene kadar kademeli olarak küçültür. Buna rağmen sınırı aşan bir parça kalırsa sonuç ekranında açıkça listelenir." },
      { q: "Oluşan parçalar nasıl indirilir?", a: "Tüm PDF parçaları tek bir ZIP arşivinde indirilir." },
    ],
    crossLink: { href: "/tr/compress-pdf", label: "PDF Küçült" }
  },
};
export const addmarginsCopy = {
  en: {
    name: "Add Margins to PDF",
    title: "Add Margins to PDF Pages Free (No Upload) | GoSecurePDF",
    description: "Add space around PDF pages for binding or handwritten notes. Set each edge separately or use equal margins.",
    keywords: "add margins to pdf, add padding to pdf, extra margins for hole punching, gutter margin pdf, widen pdf margins",
    h1: "Add Margins to PDF",
    tagline: "Add space around PDF pages for binding or handwritten notes. Set each edge separately or use equal margins.",
    howToName: "Add Margins to PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Set margin widths", text: "Enter the extra space in millimeters for all sides together or adjust each edge separately." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faq: [
      { q: "Does adding margins shrink the content?", a: "The page grows by the amount you choose. The original content moves to leave room for the new margins." },
      { q: "Can I keep original text sharpness?", a: "Yes. Margins expand the page canvas without rasterizing or shrinking your existing vector text and images." },
    ],
    crossLink: { href: "/crop-pdf", label: "Crop PDF" }
  },
  tr: {
    name: "PDF'e Kenar Boşluğu Ekle",
    title: "PDF Kenar Boşluğu Ekleme Ücretsiz (Yüklemesiz)",
    description: "Cilt veya notlar için PDF'e kenar boşluğu ekleyin. Her kenarı ayrı ayarlayın ya da hepsine eşit pay verin.",
    keywords: "pdf kenar boşluğu ekleme, ciltleme payı pdf, delgeç payı bırakma, pdf e pay ekle, kenar boşluğu genişletme",
    h1: "PDF'e Kenar Boşluğu Ekle",
    tagline: "Cilt veya notlar için PDF'e kenar boşluğu ekleyin. Her kenarı ayrı ayarlayın ya da hepsine eşit pay verin.",
    howToName: "PDF'e Kenar Boşluğu Ekle",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "Boşlukları ayarlayın", text: "Tüm kenarlar için tek bir değer girin veya her kenarın payını milimetre olarak ayrı belirleyin." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "Kenar boşluğu eklemek içeriği küçültür mü?", a: "Araç sayfayı seçtiğiniz ölçüde genişletir. Kenarlara yer açmak için içeriği kaydırır." },
      { q: "Özgün metin netliği korunur mu?", a: "Evet. Kenar boşlukları mevcut vektör metin ve görselleri rasterize etmeden veya küçültmeden sayfa alanını genişletir." },
    ],
    crossLink: { href: "/tr/crop-pdf", label: "PDF Kırp" }
  },
};
export const pdftosvgCopy = {
  en: {
    name: "PDF to SVG",
    title: "PDF to SVG Vector Converter Free (No Upload)",
    description: "Convert each PDF page to a separate SVG graphic. Open exported pages in a browser or a vector graphics editor.",
    keywords: "pdf to svg, convert pdf to vector, vector pdf converter, export pdf as svg, scalable vector graphics pdf",
    h1: "PDF to SVG",
    tagline: "Convert each PDF page to a separate SVG graphic. Open exported pages in a browser or a vector graphics editor.",
    howToName: "PDF to SVG",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select your PDF", text: "Choose a PDF from your device and check which pages you need in the converted file." },
      { name: "Convert to SVG", text: "The converter creates an SVG for each page and groups multiple files into a ZIP archive." },
      { name: "Save the images", text: "Download the image for a single page or open the ZIP archive for multiple pages." },
    ],
    faq: [
      { q: "Do photographs turn into vector paths?", a: "Embedded photos can remain raster images inside the SVG." },
      { q: "Can I open the SVG files in design tools?", a: "Yes. Vector shapes and text export cleanly for tools like Figma, Illustrator, or Inkscape; check embedded photos separately." },
    ],
    crossLink: { href: "/pdf-to-png", label: "PDF to PNG" }
  },
  tr: {
    name: "PDF'ten SVG'ye",
    title: "PDF SVG Vektör Dönüştürücü Ücretsiz (Yüklemesiz)",
    description: "Her PDF sayfasını ayrı bir SVG görseline dönüştürün. Görselleri tarayıcıda veya çizim programında açın.",
    keywords: "pdf to svg, pdf vektör yapma, pdf i svg ye çevirme, figma için pdf aktarma, çizimi svg yapma",
    h1: "PDF'ten SVG'ye",
    tagline: "Her PDF sayfasını ayrı bir SVG görseline dönüştürün. Görselleri tarayıcıda veya çizim programında açın.",
    howToName: "PDF'ten SVG'ye",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "PDF'i seçin ve asıl belgede hangi sayfaların dönüştürüleceğini kontrol edin." },
      { name: "SVG'ye dönüştürün", text: "Araç her sayfa için bir SVG oluşturur ve birden fazla dosya varsa bunları ZIP'te toplar." },
      { name: "Görselleri kaydedin", text: "Tek sayfa için görseli indirin. Birden fazla sayfa için ZIP'i açıp görselleri çıkarın." },
    ],
    faq: [
      { q: "Fotoğraflar vektör çizimine dönüşür mü?", a: "Gömülü fotoğraflar SVG içinde piksel tabanlı görüntüler olarak kalabilir." },
      { q: "SVG dosyalarını tasarım araçlarında açabilir miyim?", a: "Evet. Vektör şekiller ve metinler Figma, Illustrator veya Inkscape gibi araçlar için dışa aktarılır; gömülü fotoğrafları ayrıca kontrol edin." },
    ],
    crossLink: { href: "/tr/pdf-to-png", label: "PDF'ten PNG'ye" }
  },
};

export const removeAnnotationsCopy = {
  en: {
    name: "Remove PDF Annotations",
    title: "Remove PDF Annotations & Comments Free (No Upload)",
    description: "Remove highlights, comments or drawings from a PDF. Choose which types to remove and whether to keep links.",
    keywords: "remove annotations from pdf, delete pdf comments, strip pdf highlights, clean markup pdf, remove sticky notes pdf",
    h1: "Remove PDF Annotations",
    tagline: "Remove highlights, comments or drawings from a PDF. Choose which types to remove and whether to keep links.",
    howToName: "Remove PDF Annotations",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Choose annotation types", text: "Select the kinds of marks to remove and check the link setting before applying the changes." },
      { name: "Check the result", text: "Open the new PDF and compare it with the original to check what was removed and what remains." },
    ],
    faq: [
      { q: "Can I keep links while removing comments?", a: "Yes. Choose comments and enable the option to preserve links before saving." },
      { q: "Are links kept by default?", a: "Yes. Link preservation is enabled by default so you can strip comments and highlights without breaking navigation." },
    ],
    crossLink: { href: "/annotate-pdf", label: "Add Text to PDF" }
  },
  tr: {
    name: "PDF'teki Not ve İşaretleri Sil",
    title: "PDF Not ve İşaretlerini Silme Ücretsiz (Yüklemesiz)",
    description: "PDF'ten yorumları, vurguları veya çizimleri silin. Bağlantıları korumak isteyip istemediğinizi seçin.",
    keywords: "pdf notları silme, pdf sarı vurguları temizleme, pdf ek açıklamaları kaldır, temiz pdf yap",
    h1: "PDF'teki Not ve İşaretleri Sil",
    tagline: "PDF'ten yorumları, vurguları veya çizimleri silin. Bağlantıları korumak isteyip istemediğinizi seçin.",
    howToName: "PDF'teki Not ve İşaretleri Sil",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "İşaret türlerini seçin", text: "Silinecek yorum, vurgu veya çizim türlerini seçin ve bağlantıları koruma ayarını inceleyin." },
      { name: "Sonucu kontrol edin", text: "Yeni PDF'i aslıyla karşılaştırın. Silinen ve belgede kalan öğeleri tek tek kontrol edin." },
    ],
    faq: [
      { q: "Yorumları silerken bağlantıları koruyabilir miyim?", a: "Evet. Yorumları seçin ve kaydetmeden önce bağlantıları koruma seçeneğini etkinleştirin." },
      { q: "Bağlantılar varsayılan olarak korunur mu?", a: "Evet. Bağlantı koruma varsayılan olarak açıktır; böylece gezinme bağlantılarını bozmadan yorum ve vurguları silebilirsiniz." },
    ],
    crossLink: { href: "/tr/annotate-pdf", label: "PDF'e Metin Ekle" }
  },
};
export const pdfToWebpCopy = {
  en: {
    name: "PDF to WebP",
    title: "PDF to WebP Converter Free (No Upload) | GoSecurePDF",
    description: "Convert PDF pages to WebP images for use on the web. Multiple pages are packaged together in a ZIP archive.",
    keywords: "pdf to webp, convert pdf to webp, pdf page to webp, compress pdf to webp",
    h1: "PDF to WebP",
    tagline: "Convert PDF pages to WebP images for use on the web. Multiple pages are packaged together in a ZIP archive.",
    howToName: "PDF to WebP",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select your PDF", text: "Choose a PDF from your device and check which pages you need in the converted file." },
      { name: "Convert the pages", text: "The tool renders each complete page, including text and pictures, as one WebP image." },
      { name: "Save the images", text: "Download the image for a single page or open the ZIP archive for multiple pages." },
    ],
    faq: [
      { q: "Can I change the resolution?", a: "The converter renders each page at 150 DPI and saves the result in WebP format." },
      { q: "How is a multi-page PDF downloaded?", a: "A single-page PDF downloads directly as a .webp file; multi-page documents are packed into a ZIP at 150 DPI and 0.85 quality." },
    ],
    crossLink: { href: "/pdf-to-jpg", label: "PDF to JPG" }
  },
  tr: {
    name: "PDF'ten WebP'ye",
    title: "PDF WebP Dönüştürücü Ücretsiz (Yüklemesiz)",
    description: "PDF sayfalarını web için WebP görsellerine dönüştürün. Çok sayfalı belgelerde görselleri ZIP olarak alın.",
    keywords: "pdf to webp, pdf webp dönüştürücü, web sitesi için pdf resim yapma, hafif görsel formatı webp",
    h1: "PDF'ten WebP'ye",
    tagline: "PDF sayfalarını web için WebP görsellerine dönüştürün. Çok sayfalı belgelerde görselleri ZIP olarak alın.",
    howToName: "PDF'ten WebP'ye",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "PDF'i seçin ve asıl belgede hangi sayfaların dönüştürüleceğini kontrol edin." },
      { name: "Sayfaları dönüştürün", text: "Araç her sayfayı, üzerindeki yazı ve resimlerle birlikte tek bir WebP görseline dönüştürür." },
      { name: "Görselleri kaydedin", text: "Tek sayfa için görseli indirin. Birden fazla sayfa için ZIP'i açıp görselleri çıkarın." },
    ],
    faq: [
      { q: "Çözünürlüğü değiştirebilir miyim?", a: "Araç sayfaları sabit 150 DPI çözünürlükte işler ve WebP olarak kaydeder." },
      { q: "Çok sayfalı PDF nasıl indirilir?", a: "Tek sayfalı PDF doğrudan .webp olarak iner; çok sayfalı belgeler 150 DPI ve 0.85 kaliteyle tek bir ZIP arşivinde toplanır." },
    ],
    crossLink: { href: "/tr/pdf-to-jpg", label: "PDF'ten JPG'ye" }
  },
};
export const autoCropCopy = {
  en: {
    name: "Auto-Crop PDF",
    title: "Auto Crop PDF White Margins Free (No Upload)",
    description: "Crop blank PDF margins around detected page content. Leave extra space to protect notes near the page edges.",
    keywords: "auto crop pdf, automatic pdf margin trimmer, remove white borders pdf, tight crop pdf online",
    h1: "Auto-Crop PDF",
    tagline: "Crop blank PDF margins around detected page content. Leave extra space to protect notes near the page edges.",
    howToName: "Auto-Crop PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Add your scan", text: "Choose the PDF that contains your scans and keep the original for comparison." },
      { name: "Set the padding", text: "Choose how much space to leave around the detected content and apply the automatic crop." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faq: [
      { q: "Is cropped content deleted?", a: "Content outside the visible page can remain in the document. Cropping is unsuitable for hiding confidential data." },
      { q: "Can I leave a small border around the content?", a: "Yes. Configure padding before running auto-crop so text and page frames do not sit right against the page edge." },
    ],
    crossLink: { href: "/crop-pdf", label: "Crop PDF" }
  },
  tr: {
    name: "PDF'i Otomatik Kırp",
    title: "PDF Otomatik Kırpma Ücretsiz (Boş Kenar, Yüklemesiz)",
    description: "PDF sayfalarındaki boş kenarları otomatik kırpın. Kenar notları için içeriğin çevresinde biraz pay bırakın.",
    keywords: "otomatik pdf kırpma, pdf kenar boşluklarını otomatik sil, akıllı pdf crop, e kitap için pdf kırpma",
    h1: "PDF'i Otomatik Kırp",
    tagline: "PDF sayfalarındaki boş kenarları otomatik kırpın. Kenar notları için içeriğin çevresinde biraz pay bırakın.",
    howToName: "PDF'i Otomatik Kırp",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Taramayı ekleyin", text: "Taramalarınızı içeren PDF'i seçin ve karşılaştırmak için belgenin aslını saklayın." },
      { name: "Kırpma payını seçin", text: "Algılanan içeriğin çevresinde ne kadar boşluk kalacağını seçip otomatik kırpmayı başlatın." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "Kırpılan içerik silinir mi?", a: "Görünür alanın dışındaki içerik belgede kalabilir. Gizli bilgi içeren alanları saklamak için kırpmaya güvenmeyin." },
      { q: "İçeriğin çevresinde biraz boşluk bırakabilir miyim?", a: "Evet. Otomatik kırpma öncesinde iç boşluk ayarlayarak yazıların ve çerçevelerin sayfa kenarına yapışmasını önleyebilirsiniz." },
    ],
    crossLink: { href: "/tr/crop-pdf", label: "PDF Kırp" }
  },
};
export const extractTocCopy = {
  en: {
    name: "Extract PDF Contents List",
    title: "Extract PDF Table of Contents Free (No Upload)",
    description: "Extract a contents list from PDF bookmarks or headings. Save the section names and page numbers as Markdown.",
    keywords: "PDF table of contents, bookmarks, Markdown",
    h1: "Extract PDF Contents List",
    tagline: "Extract a contents list from PDF bookmarks or headings. Save the section names and page numbers as Markdown.",
    howToName: "Extract PDF Contents List",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose a document", text: "Select a PDF and check its navigation panel for bookmarks that point to sections." },
      { name: "Find section titles", text: "The tool reads bookmarks first and looks for headings if the PDF has no outline." },
      { name: "Review the Markdown", text: "Save the Markdown file and compare the section titles with the original document." },
    ],
    faq: [
      { q: "What if there are no bookmarks?", a: "The tool looks for likely headings and saves the results in Markdown. Check the proposed sections." },
      { q: "What format is the extracted table of contents?", a: "It saves the outline as a structured Markdown file with headings and page references you can copy or edit." },
    ],
    crossLink: { href: "/split-bookmarks", label: "Split PDF by Bookmarks" }
  },
  tr: {
    name: "PDF'ten İçindekiler Listesi Çıkar",
    title: "PDF İçindekiler Listesi Çıkarma Ücretsiz (Yüklemesiz)",
    description: "PDF'ten bölüm adlarını ve sayfa numaralarını çıkarın. İçindekiler listesini Markdown olarak kaydedin.",
    keywords: "pdf içindekiler, yer imleri, Markdown",
    h1: "PDF'ten İçindekiler Listesi Çıkar",
    tagline: "PDF'ten bölüm adlarını ve sayfa numaralarını çıkarın. İçindekiler listesini Markdown olarak kaydedin.",
    howToName: "PDF'ten İçindekiler Listesi Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belgeyi seçin", text: "PDF'i seçin ve gezinme panelinde bölümlere giden yer imleri olup olmadığını kontrol edin." },
      { name: "Bölüm başlıklarını bulun", text: "Araç önce yer imlerini okur. Yer imi yoksa sayfalardaki bölüm başlıklarını arar." },
      { name: "Markdown dosyasını inceleyin", text: "Markdown dosyasını kaydedin ve bölüm başlıklarını özgün belgedekilerle karşılaştırın." },
    ],
    faq: [
      { q: "Yer imi yoksa ne olur?", a: "Araç olası başlıkları arayıp Markdown dosyasına yazar. Bulunan bölümleri kontrol edin." },
      { q: "Çıkarılan içindekiler hangi biçimde kaydedilir?", a: "Belge yapısı, kopyalayıp düzenleyebileceğiniz başlıklar ve sayfa referanslarıyla düzenli bir Markdown dosyası olarak indirilir." },
    ],
    crossLink: { href: "/tr/split-bookmarks", label: "PDF'i Yer İmlerine Göre Böl" }
  },
};

export const overlayPdfCopy = {
  en: {
    name: "Add Letterhead to PDF",
    title: "Add Letterhead Overlay to PDF Free (No Upload)",
    description: "Add a PDF template as letterhead on selected pages. The first page of the template supplies the letterhead.",
    keywords: "add letterhead to pdf, pdf overlay, pdf stationery template, pdf background stamp, merge pdf layers",
    h1: "Add Letterhead to PDF",
    tagline: "Add a PDF template as letterhead on selected pages. The first page of the template supplies the letterhead.",
    howToName: "Add Letterhead to PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Add both files", text: "Choose the main PDF and a second PDF whose first page contains your letterhead." },
      { name: "Place the template", text: "Choose the foreground or background and apply the template to all pages, the first or the rest." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faq: [
      { q: "How many template pages are used?", a: "Only the first page is used, even when the template contains several pages." },
      { q: "Can I apply the template only to selected pages?", a: "Yes. Choose whether to apply page 1 of your template to all pages, only the first page, or every page except the first." },
    ],
    crossLink: { href: "/watermark-pdf", label: "Add a Watermark to PDF" }
  },
  tr: {
    name: "PDF'e Antet Ekle",
    title: "PDF Antet ve Şablon Ekleme Ücretsiz (Yüklemesiz)",
    description: "Şablonun ilk sayfasını PDF'e antet olarak ekleyin. Anteti metnin önüne veya arkasına yerleştirebilirsiniz.",
    keywords: "pdf antetli kağıt ekleme, pdf antet giydirme, kurumsal antet pdf yapma, pdf arka plan şablonu, pdf overlay",
    h1: "PDF'e Antet Ekle",
    tagline: "Şablonun ilk sayfasını PDF'e antet olarak ekleyin. Anteti metnin önüne veya arkasına yerleştirebilirsiniz.",
    howToName: "PDF'e Antet Ekle",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Dosyaları ekleyin", text: "Önce ana belgeyi, ardından ilk sayfasında antet bulunan PDF şablonunu seçin." },
      { name: "Anteti yerleştirin", text: "Ön veya arka planı seçin. Anteti ilk sayfaya, diğer sayfalara ya da tümüne uygulayın." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "Şablonun kaç sayfası kullanılır?", a: "Şablon birden fazla sayfa içerse bile yalnızca ilk sayfası kullanılır." },
      { q: "Şablonu yalnızca belirli sayfalara uygulayabilir miyim?", a: "Evet. Şablonun ilk sayfasını tüm sayfalara, yalnızca ilk sayfaya veya ilk sayfa dışındaki tüm sayfalara uygulayabilirsiniz." },
    ],
    crossLink: { href: "/tr/watermark-pdf", label: "PDF'e Filigran Ekle" }
  },
};

export const changeBgCopy = {
  en: {
    name: "Change PDF Background Color",
    title: "Change PDF Background Color Free (No Upload)",
    description: "Change the background color behind the content of PDF pages. Opaque images can cover the color underneath them.",
    keywords: "change pdf background color, sepia pdf reader, eye care pdf background, tinted pdf pages, custom pdf background",
    h1: "Change PDF Background Color",
    tagline: "Change the background color behind the content of PDF pages. Opaque images can cover the color underneath them.",
    howToName: "Change PDF Background Color",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Choose a color", text: "Select a preset color or enter a HEX value and check the background in the preview." },
      { name: "Review the PDF", text: "Save the PDF and check the page edges and content placement before sharing it." },
    ],
    faq: [
      { q: "Why is the new color hidden?", a: "Opaque scans or pictures can cover the background color." },
      { q: "Does changing the background affect text readability?", a: "Dark backgrounds can lower contrast behind black text, so always check the output file before sharing or printing." },
    ],
    crossLink: { href: "/invert-pdf", label: "Invert PDF Colors" }
  },
  tr: {
    name: "PDF Arka Plan Rengini Değiştir",
    title: "PDF Arka Plan Rengi Değiştirme Ücretsiz (Yüklemesiz)",
    description: "PDF sayfalarının arka plan rengini değiştirin. Sayfayı kaplayan opak görseller bu rengi örtebilir.",
    keywords: "pdf arka plan rengi değiştirme, sepya pdf okuyucu, göz dinlendirici pdf arka planı, krem rengi pdf yap",
    h1: "PDF Arka Plan Rengini Değiştir",
    tagline: "PDF sayfalarının arka plan rengini değiştirin. Sayfayı kaplayan opak görseller bu rengi örtebilir.",
    howToName: "PDF Arka Plan Rengini Değiştir",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "Rengi seçin", text: "Hazır renklerden birini seçin veya HEX kodu girin ve önizlemede arka planı kontrol edin." },
      { name: "PDF'i kontrol edin", text: "PDF'i kaydedin. Paylaşmadan önce sayfa kenarlarını ve içeriğin yerleşimini kontrol edin." },
    ],
    faq: [
      { q: "Yeni renk neden görünmüyor?", a: "Opak taramalar veya resimler sayfanın arkasındaki rengi kapatabilir." },
      { q: "Arka plan rengini değiştirmek okunabilirliği etkiler mi?", a: "Koyu arka planlar siyah metnin okunabilirliğini azaltabilir; paylaşmadan veya yazdırmadan önce çıktıyı mutlaka kontrol edin." },
    ],
    crossLink: { href: "/tr/invert-pdf", label: "PDF Renklerini Ters Çevir" }
  },
};

export const autoRedactCopy = {
  en: {
    name: "Auto-Redact PDF Text",
    title: "Auto-Redact Sensitive PDF Text Free (Local WASM)",
    description: "Automatically redact matching text in a PDF file. Review each page for missed details, especially in images.",
    keywords: "auto redact PDF text, automatic PDF redaction",
    h1: "Auto-Redact PDF Text",
    tagline: "Automatically redact matching text in a PDF file. Review each page for missed details, especially in images.",
    howToName: "Auto-Redact PDF Text",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose your PDF", text: "Choose a PDF with selectable text. Automatic matching cannot read words inside images." },
      { name: "Find matching text", text: "The tool detects patterns such as email addresses and IBANs and blacks out the matches." },
      { name: "Review all pages", text: "Download the image-based PDF and check for missed details before sharing the file." },
    ],
    faq: [
      { q: "Does it find all personal information?", a: "No. The tool checks text against specific patterns. Check for missed matches and manually redact any remaining details." },
      { q: "What is the difference between visual redaction and metadata sanitization?", a: "Automatic visual redaction rasterizes every page at 150 DPI, blacks out matched text pixels directly, and creates a fresh PDF without original text layers, OCR text, annotations, attachments, thumbnails, or metadata. Metadata sanitization only removes hidden document properties, JavaScript actions, thumbnails, and attachments while keeping visible page content intact." },
    ],
    crossLink: { href: "/redact-pdf", label: "Redact PDF Areas" }
  },
  tr: {
    name: "PDF Metnini Otomatik Karart",
    title: "PDF Otomatik Sansürleme: Gizli Metin Karart (Ücretsiz)",
    description: "PDF'te eşleşen metinleri otomatik olarak karartın. Özellikle görsellerde kalan bilgileri ayrıca kontrol edin.",
    keywords: "pdf otomatik karartma, metin karartma",
    h1: "PDF Metnini Otomatik Karart",
    tagline: "PDF'te eşleşen metinleri otomatik olarak karartın. Özellikle görsellerde kalan bilgileri ayrıca kontrol edin.",
    howToName: "PDF Metnini Otomatik Karart",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Metni seçilebilen bir PDF ekleyin. Araç görsellerin içindeki yazıları okuyamaz." },
      { name: "Eşleşmeleri karartın", text: "Araç e-posta adresi ve IBAN gibi kalıpları arar, eşleşen alanları kalıcı olarak karartır." },
      { name: "Sayfaları gözden geçirin", text: "Görsele dönüşen sayfaları inceleyin. Paylaşmadan önce atlanan alanları elle karartın." },
    ],
    faq: [
      { q: "Tüm kişisel bilgiler bulunur mu?", a: "Hayır. Araç belirli metin kalıplarını arar. Görselleri ve eşleşmeyen bilgileri ayrıca kontrol edin." },
      { q: "Görsel karartma ile meta veri temizleme arasındaki fark nedir?", a: "Otomatik görsel karartma her sayfayı 150 DPI görsel olarak işler, eşleşen yazıların piksellerini doğrudan siyaha çevirir ve eski metin katmanı, OCR metni, açıklamalar, ekler, küçük resimler ve meta veriler olmadan yeni bir PDF oluşturur. Meta veri temizleme ise görünür sayfa içeriğini korurken yalnızca gizli belge özelliklerini, JavaScript betiklerini, küçük resimleri ve ekleri siler." },
    ],
    crossLink: { href: "/tr/redact-pdf", label: "PDF'te Alan Karart" }
  },
};
export const smartMarkdownCopy = {
  en: {
    name: "PDF to Markdown",
    title: "Convert PDF to Markdown Free (No Upload, Local)",
    description: "Convert PDF text and headings to a Markdown document. Review the suggested heading levels before publishing.",
    keywords: "pdf to markdown ai, convert pdf to md, smart pdf markdown converter, rag pdf to markdown, llm ready pdf parser",
    h1: "PDF to Markdown",
    tagline: "Convert PDF text and headings to a Markdown document. Review the suggested heading levels before publishing.",
    howToName: "PDF to Markdown",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check the text", text: "Choose a PDF with selectable text. For image-only scans, use the OCR tool first." },
      { name: "Identify the headings", text: "The tool uses text formatting to estimate heading levels and mark them in Markdown." },
      { name: "Review the Markdown", text: "Save the Markdown file and compare the section titles with the original document." },
    ],
    faq: [
      { q: "How are headings identified?", a: "Heading levels are estimates based on text formatting. Check them against your source." },
      { q: "What works best as input?", a: "Text-based PDFs convert most cleanly. Scanned pages without a text layer should go through OCR first." },
    ],
    crossLink: { href: "/extract-text", label: "Extract Text from PDF" }
  },
  tr: {
    name: "PDF'ten Markdown'a",
    title: "PDF Markdown Dönüştürücü Ücretsiz (Yüklemesiz)",
    description: "PDF metnini başlıklarıyla birlikte Markdown'a dönüştürün. Yayımlamadan önce başlık düzeylerini kontrol edin.",
    keywords: "pdf markdown yapma, pdf to md ai, yapay zeka için pdf metne çevirme, obsidian pdf markdown, notion pdf aktarma",
    h1: "PDF'ten Markdown'a",
    tagline: "PDF metnini başlıklarıyla birlikte Markdown'a dönüştürün. Yayımlamadan önce başlık düzeylerini kontrol edin.",
    howToName: "PDF'ten Markdown'a",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Metni kontrol edin", text: "Metni seçilebilen bir PDF kullanın. Yalnızca görüntü içeren taramalar için önce OCR'ı deneyin." },
      { name: "Başlıkları inceleyin", text: "Araç yazı biçimine bakarak başlık düzeylerini tahmin eder ve Markdown işaretlerini ekler." },
      { name: "Markdown dosyasını inceleyin", text: "Markdown dosyasını kaydedin ve bölüm başlıklarını özgün belgedekilerle karşılaştırın." },
    ],
    faq: [
      { q: "Başlık düzeyleri nasıl belirlenir?", a: "Yazı biçiminden tahmin edilir. Başlıkları belgenin aslıyla karşılaştırın." },
      { q: "Hangi dosyalar en iyi sonucu verir?", a: "Metin tabanlı PDF dosyaları en temiz sonucu verir. Metin katmanı olmayan taranmış sayfalarda önce OCR çalıştırın." },
    ],
    crossLink: { href: "/tr/extract-text", label: "PDF'ten Metin Çıkar" }
  },
};

export const contrastEnhancerCopy = {
  en: {
    name: "Adjust PDF Contrast",
    title: "PDF Contrast & Brightness Enhancer Free (No Upload)",
    description: "Adjust contrast and brightness on faint PDF scans. Pages become images, so text selection may be lost.",
    keywords: "enhance pdf contrast, darken faded pdf text, fix light scan pdf, sharpen scanned document, boost pdf readability",
    h1: "Adjust PDF Contrast",
    tagline: "Adjust contrast and brightness on faint PDF scans. Pages become images, so text selection may be lost.",
    howToName: "Adjust PDF Contrast",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Add your scan", text: "Choose the PDF that contains your scans and keep the original for comparison." },
      { name: "Adjust the tones", text: "Use the contrast and brightness controls to make faint marks easier to see in the preview." },
      { name: "Check the details", text: "Download the PDF and zoom in on small print to check the clarity of the new page images." },
    ],
    faq: [
      { q: "Does enhancing contrast keep text selectable?", a: "No. Every page is rasterized at about 144 DPI (2x scale) to adjust brightness and contrast, so text becomes part of the image." },
      { q: "What settings can I adjust?", a: "You can tune brightness and contrast sliders with a live page preview before exporting the enhanced PDF." },
    ],
    crossLink: { href: "/ocr-pdf", label: "Extract Text from PDF with OCR" }
  },
  tr: {
    name: "PDF Kontrastını Ayarla",
    title: "PDF Kontrast ve Parlaklık Artırma Ücretsiz (Yüklemesiz)",
    description: "Soluk PDF taramalarında kontrastı ve parlaklığı ayarlayın. Sayfalar görsele dönüştüğü için metin seçilemeyebilir.",
    keywords: "pdf kontrast artırma, silik pdf koyulaştırma, soluk fotokopi netleştirme, taranmış evrakı belirginleştirme",
    h1: "PDF Kontrastını Ayarla",
    tagline: "Soluk PDF taramalarında kontrastı ve parlaklığı ayarlayın. Sayfalar görsele dönüştüğü için metin seçilemeyebilir.",
    howToName: "PDF Kontrastını Ayarla",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Taramayı ekleyin", text: "Taramalarınızı içeren PDF'i seçin ve karşılaştırmak için belgenin aslını saklayın." },
      { name: "Tonları ayarlayın", text: "Önizlemede soluk çizgiler belirginleşene kadar kontrast ve parlaklık değerlerini değiştirin." },
      { name: "Ayrıntıları inceleyin", text: "PDF'i indirip küçük yazılara yakınlaşın ve yeni sayfa görüntülerinin okunaklılığını inceleyin." },
    ],
    faq: [
      { q: "Kontrast artırma metni seçilebilir bırakır mı?", a: "Hayır. Parlaklık ve kontrastı uygulamak için her sayfa yaklaşık 144 DPI (2x ölçek) görsel olarak işlenir; metin görselin parçası olur." },
      { q: "Hangi ayarları değiştirebilirim?", a: "Dışa aktarmadan önce canlı sayfa önizlemesiyle parlaklık ve kontrast kaydırıcılarını ayarlayabilirsiniz." },
    ],
    crossLink: { href: "/tr/ocr-pdf", label: "PDF'ten OCR ile Metin Çıkar" }
  },
};

export const pdfToHtmlCopy = {
  en: {
    name: "PDF to HTML",
    title: "PDF to HTML Converter Free (No Upload) | GoSecurePDF",
    description: "Convert a PDF into an HTML file for a web browser. Page images preserve layout and text can be selected.",
    keywords: "pdf to html, convert pdf to webpage, pdf to html5 converter, extract html from pdf, pdf to responsive html",
    h1: "PDF to HTML",
    tagline: "Convert a PDF into an HTML file for a web browser. Page images preserve layout and text can be selected.",
    howToName: "PDF to HTML",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select your PDF", text: "Choose a PDF from your device and check which pages you need in the converted file." },
      { name: "Convert to HTML", text: "The tool pairs each rendered page with selectable text where the PDF provides it." },
      { name: "Open the HTML", text: "Save the HTML file and open it in your browser to check the layout and text layer." },
    ],
    faq: [
      { q: "Can I edit the page as a website?", a: "The HTML uses page images and a text layer. It does not reconstruct individual website components." },
      { q: "Why is there both a page image and a text layer?", a: "The 150 DPI page image preserves background graphics and tables while the text layer keeps words selectable and searchable." },
    ],
    crossLink: { href: "/html-to-pdf", label: "HTML to PDF" }
  },
  tr: {
    name: "PDF'ten HTML'e",
    title: "PDF HTML Dönüştürücü Ücretsiz (Yüklemesiz)",
    description: "PDF'i tarayıcıda açabileceğiniz bir HTML dosyasına dönüştürün. Varsa metin katmanı yazıları seçmenizi sağlar.",
    keywords: "pdf to html, pdf i web sitesi yapma, pdf html dönüştürücü, pdf den web sayfası oluşturma",
    h1: "PDF'ten HTML'e",
    tagline: "PDF'i tarayıcıda açabileceğiniz bir HTML dosyasına dönüştürün. Varsa metin katmanı yazıları seçmenizi sağlar.",
    howToName: "PDF'ten HTML'e",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "PDF'i seçin ve asıl belgede hangi sayfaların dönüştürüleceğini kontrol edin." },
      { name: "HTML'e dönüştürün", text: "Araç her sayfanın görüntüsüne PDF'ten okuyabildiği metinleri ayrı bir katman olarak ekler." },
      { name: "HTML dosyasını açın", text: "HTML dosyasını kaydedip tarayıcıda açın. Sayfa düzenini ve metin katmanını kontrol edin." },
    ],
    faq: [
      { q: "Sayfayı bir web sitesi gibi düzenleyebilir miyim?", a: "HTML dosyası sayfa görüntüleri ve metin katmanı içerir. Ayrı web bileşenleri oluşturulmaz." },
      { q: "Neden hem sayfa görüntüsü hem metin katmanı var?", a: "150 DPI sayfa görüntüsü arka plan grafiklerini ve tabloları korur, metin katmanı ise kelimelerin seçilip aranmasını sağlar." },
    ],
    crossLink: { href: "/tr/html-to-pdf", label: "HTML'den PDF'e" }
  },
};
export const extractFontsCopy = {
  en: {
    name: "Extract Fonts from PDF",
    title: "Extract Fonts from PDF Free (No Upload) | GoSecurePDF",
    description: "Extract available font files and a PDF font report. Use the report to identify fonts with no embedded file.",
    keywords: "extract fonts from pdf, what font is in pdf, download pdf fonts, extract ttf from pdf, pdf font finder",
    h1: "Extract Fonts from PDF",
    tagline: "Extract available font files and a PDF font report. Use the report to identify fonts with no embedded file.",
    howToName: "Extract Fonts from PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a document", text: "Choose a PDF from your device or drag the document into the file selection area." },
      { name: "Find embedded fonts", text: "The tool checks font references and looks for embedded font data it can export." },
      { name: "Check the report", text: "Open the TXT report or unpack the ZIP to see the report and any available font files." },
    ],
    faq: [
      { q: "Why did I only get a report?", a: "A PDF can name a font without including font data that can be exported." },
      { q: "Does it show which pages use each font?", a: "Yes. The tool scans page resources to list fonts alongside the pages where they appear and exports any embedded font streams it finds." },
    ],
    crossLink: { href: "/extract-colors", label: "Extract PDF Color Codes" }
  },
  tr: {
    name: "PDF'ten Yazı Tipi Çıkar",
    title: "PDF Yazı Tipi ve Font Çıkarma Ücretsiz (Yüklemesiz)",
    description: "PDF'ten gömülü yazı tiplerini ve kullanım raporunu çıkarın. Dosya yoksa rapordaki yazı tipi adlarına bakın.",
    keywords: "pdf font bulma, pdf te hangi yazı tipi kullanılmış, pdf font çıkarma, pdf yazı fontunu öğrenme, ttf çıkarma",
    h1: "PDF'ten Yazı Tipi Çıkar",
    tagline: "PDF'ten gömülü yazı tiplerini ve kullanım raporunu çıkarın. Dosya yoksa rapordaki yazı tipi adlarına bakın.",
    howToName: "PDF'ten Yazı Tipi Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belgeyi seçin", text: "İçeriğini incelemek istediğiniz PDF'i cihazınızdan seçin veya dosya alanına sürükleyin." },
      { name: "Yazı tiplerini bulun", text: "Araç kullanılan yazı tiplerini listeler ve PDF'e gömülü yazı tipi dosyalarını arar." },
      { name: "Raporu inceleyin", text: "TXT raporunu açın veya ZIP'teki raporu ve bulunan yazı tipi dosyalarını inceleyin." },
    ],
    faq: [
      { q: "Neden yalnızca rapor aldım?", a: "PDF'te yazı tipinin adı geçse bile çıkarılabilecek bir yazı tipi dosyası bulunmayabilir." },
      { q: "Hangi yazı tipinin hangi sayfalarda kullanıldığı gösterilir mi?", a: "Evet. Araç sayfa kaynaklarını tarayıp yazı tiplerini geçtikleri sayfalarla listeler ve bulduğu gömülü yazı tipi dosyalarını çıkarır." },
    ],
    crossLink: { href: "/tr/extract-colors", label: "PDF'ten Renk Kodlarını Çıkar" }
  },
};

export const removeImagesCopy = {
  en: {
    name: "Remove Images from PDF",
    title: "Remove Images from PDF Free (No Upload) | GoSecurePDF",
    description: "Remove embedded images from the pages of a PDF. Vector drawings and text can remain in the resulting file.",
    keywords: "remove images from pdf, delete all photos in pdf, text only pdf, strip pictures from pdf, ink saver pdf",
    h1: "Remove Images from PDF",
    tagline: "Remove embedded images from the pages of a PDF. Vector drawings and text can remain in the resulting file.",
    howToName: "Remove Images from PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Remove image objects", text: "The tool looks for embedded pictures and removes the commands used to display them." },
      { name: "Check the result", text: "Open the new PDF and compare it with the original to check what was removed and what remains." },
    ],
    faq: [
      { q: "Why are some graphics still visible?", a: "Vector shapes are drawn separately and may remain after removing embedded images." },
      { q: "Does removing images shrink large scanned PDFs?", a: "Yes on mixed documents, though on image-only scans removing embedded photos leaves blank pages behind." },
    ],
    crossLink: { href: "/remove-text", label: "Remove Text from PDF" }
  },
  tr: {
    name: "PDF'teki Görselleri Sil",
    title: "PDF Görsel ve Resim Silme Ücretsiz (Yüklemesiz)",
    description: "PDF sayfalarına gömülü resimleri ve fotoğrafları silin. Vektör çizimleri ve metinler dosyada kalabilir.",
    keywords: "pdf teki resimleri silme, pdf fotoğrafları kaldırma, salt metin pdf yapma, yazıcı dostu pdf resimsiz",
    h1: "PDF'teki Görselleri Sil",
    tagline: "PDF sayfalarına gömülü resimleri ve fotoğrafları silin. Vektör çizimleri ve metinler dosyada kalabilir.",
    howToName: "PDF'teki Görselleri Sil",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "Görselleri silin", text: "Araç sayfaya gömülü görselleri bulup bunları gösteren çizim komutlarını kaldırmayı dener." },
      { name: "Sonucu kontrol edin", text: "Yeni PDF'i aslıyla karşılaştırın. Silinen ve belgede kalan öğeleri tek tek kontrol edin." },
    ],
    faq: [
      { q: "Bazı çizimler neden hâlâ görünüyor?", a: "Vektör şekilleri ayrı komutlarla çizildiği için gömülü görseller silinse de kalabilir." },
      { q: "Görselleri silmek dosya boyutunu küçültür mü?", a: "Karma belgelerde evet; ancak yalnızca taramadan oluşan PDF dosyalarında gömülü görselleri silmek boş sayfalar bırakır." },
    ],
    crossLink: { href: "/tr/remove-text", label: "PDF'teki Metinleri Sil" }
  },
};

export const extractUrlsCopy = {
  en: {
    name: "Extract Links from PDF",
    title: "Extract Links & URLs from PDF Free (No Upload)",
    description: "Extract web links from PDF text and clickable areas. Save the addresses as a list to review without opening them.",
    keywords: "extract urls from pdf, get links from pdf, list all links in pdf, export hyperlinks pdf, extract email addresses pdf",
    h1: "Extract Links from PDF",
    tagline: "Extract web links from PDF text and clickable areas. Save the addresses as a list to review without opening them.",
    howToName: "Extract Links from PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a document", text: "Choose a PDF from your device or drag the document into the file selection area." },
      { name: "Find web addresses", text: "The tool checks link targets and searches the page text for written web addresses." },
      { name: "Open the text file", text: "Open the downloaded TXT file in a text editor to check and copy the values you need." },
    ],
    faq: [
      { q: "Which links are included?", a: "The TXT report includes detected clickable links and addresses written as text." },
      { q: "Are duplicate links listed repeatedly?", a: "No. Identical URLs are deduplicated in the TXT report so each address appears cleanly with its page reference." },
    ],
    crossLink: { href: "/extract-text", label: "Extract Text from PDF" }
  },
  tr: {
    name: "PDF'ten Bağlantı Çıkar",
    title: "PDF Link Çıkartıcı Ücretsiz (Bağlantı, Yüklemesiz)",
    description: "PDF'teki bağlantıları metin dosyasına çıkarın. Tıklanabilir alanları ve metinde geçen adresleri birlikte inceleyin.",
    keywords: "pdf link çıkarma, pdf teki linkleri bulma, pdf url ayıklama, pdf web sitelerini listeleme, pdf link toplayıcı",
    h1: "PDF'ten Bağlantı Çıkar",
    tagline: "PDF'teki bağlantıları metin dosyasına çıkarın. Tıklanabilir alanları ve metinde geçen adresleri birlikte inceleyin.",
    howToName: "PDF'ten Bağlantı Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belgeyi seçin", text: "İçeriğini incelemek istediğiniz PDF'i cihazınızdan seçin veya dosya alanına sürükleyin." },
      { name: "Bağlantıları bulun", text: "Araç hem tıklanabilir bağlantıların hedeflerini hem de metinde yazılı adresleri arar." },
      { name: "Metin dosyasını açın", text: "İndirdiğiniz TXT dosyasını bir düzenleyicide açıp gereken kısımları seçerek kopyalayın." },
    ],
    faq: [
      { q: "Hangi bağlantılar listelenir?", a: "TXT raporunda tıklanabilir bağlantılar ve metinde bulunan web adresleri yer alır." },
      { q: "Aynı bağlantılar tekrar tekrar listelenir mi?", a: "Hayır. Aynı adresler TXT raporunda tekilleştirilerek sayfa bilgisiyle düzenli biçimde gösterilir." },
    ],
    crossLink: { href: "/tr/extract-text", label: "PDF'ten Metin Çıkar" }
  },
};

export const removeDuplicatesCopy = {
  en: {
    name: "Delete Duplicate PDF Pages",
    title: "Delete Duplicate PDF Pages Free (No Upload)",
    description: "Delete repeated PDF pages by comparing page images. Check the result for small differences between similar pages.",
    keywords: "remove duplicate pages from pdf, delete duplicate pdf pages, find identical pages in pdf, clean duplicate scans",
    h1: "Delete Duplicate PDF Pages",
    tagline: "Delete repeated PDF pages by comparing page images. Check the result for small differences between similar pages.",
    howToName: "Delete Duplicate PDF Pages",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Keep a copy", text: "Save the original PDF before starting so you can check for pages removed by mistake." },
      { name: "Compare page images", text: "The tool compares low-resolution page images and keeps the first copy of each match." },
      { name: "Review the result", text: "If duplicates were found, check the saved PDF for missing pages with small differences." },
    ],
    faq: [
      { q: "Can similar pages be mistaken for duplicates?", a: "Yes. The comparison uses small page images. Check pages with small changes such as a date or invoice number." },
      { q: "How does duplicate detection compare pages?", a: "Each page is rendered at 36 DPI to compute a visual signature, so identical pages match even when their PDF structure differs." },
    ],
    crossLink: { href: "/remove-pages", label: "Delete PDF Pages" }
  },
  tr: {
    name: "PDF'te Yinelenen Sayfaları Sil",
    title: "PDF Yinelenen Sayfaları Silme Ücretsiz (Yüklemesiz)",
    description: "PDF'te aynı görünen sayfaların tekrarlarını silin. Benzer sayfalardaki küçük farklar gözden kaçabilir.",
    keywords: "pdf çift sayfaları silme, yinelenen sayfaları kaldırma, mükerrer pdf sayfa silici, aynı sayfaları sil pdf",
    h1: "PDF'te Yinelenen Sayfaları Sil",
    tagline: "PDF'te aynı görünen sayfaların tekrarlarını silin. Benzer sayfalardaki küçük farklar gözden kaçabilir.",
    howToName: "PDF'te Yinelenen Sayfaları Sil",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Kopya saklayın", text: "Yanlışlıkla silinen sayfaları kontrol edebilmek için PDF'in aslını saklayıp dosyayı seçin." },
      { name: "Sayfaları karşılaştırın", text: "Araç sayfaların küçük görüntülerini karşılaştırır ve aynı görünenlerin ilkini saklar." },
      { name: "Sonucu inceleyin", text: "Tekrar bulunduysa yeni PDF'i açıp küçük farklar içeren sayfaların silinip silinmediğine bakın." },
    ],
    faq: [
      { q: "Benzer sayfalar yanlışlıkla silinebilir mi?", a: "Evet. Küçük sayfa görüntüleri karşılaştırılırken tarih veya fatura numarası gibi ayrıntılar gözden kaçabilir." },
      { q: "Yinelenen sayfalar nasıl karşılaştırılır?", a: "Her sayfa 36 DPI çözünürlükte işlenerek görsel imza üretilir; böylece PDF yapısı farklı olsa bile birebir aynı sayfalar yakalanır." },
    ],
    crossLink: { href: "/tr/remove-pages", label: "PDF Sayfa Sil" }
  },
};
export const extractAttachmentsCopy = {
  en: {
    name: "Extract PDF Attachments",
    title: "Extract Embedded PDF Attachments Free (No Upload)",
    description: "Extract files stored as attachments inside a PDF. Save a single attachment or collect multiple files in a ZIP.",
    keywords: "extract pdf attachments, download files from pdf, extract embedded files pdf, get pdf attachment, save pdf files",
    h1: "Extract PDF Attachments",
    tagline: "Extract files stored as attachments inside a PDF. Save a single attachment or collect multiple files in a ZIP.",
    howToName: "Extract PDF Attachments",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a document", text: "Choose a PDF from your device or drag the document into the file selection area." },
      { name: "Find attached files", text: "The tool checks the document for embedded files such as invoice data or spreadsheets." },
      { name: "Save the attachments", text: "Download a single attachment directly or open the ZIP archive for several files." },
    ],
    faq: [
      { q: "Where are the attachments?", a: "The tool checks for embedded files. An external link alone does not supply a file." },
      { q: "What if the PDF contains no embedded files?", a: "The tool reports that no attachments were found instead of downloading an empty archive." },
    ],
    crossLink: { href: "/extract-images", label: "Extract Images from PDF" }
  },
  tr: {
    name: "PDF'ten Dosya Eklerini Çıkar",
    title: "PDF Gömülü Dosya Eklerini Çıkarma Ücretsiz",
    description: "PDF'e eklenmiş dosyaları belgeden ayrı olarak çıkarın. Tek eki kendi biçiminde, birden fazla eki ZIP olarak alın.",
    keywords: "pdf eklerini çıkarma, pdf dosya eki indir, e fatura xml çıkarma, pdf içine gömülü dosyaları alma",
    h1: "PDF'ten Dosya Eklerini Çıkar",
    tagline: "PDF'e eklenmiş dosyaları belgeden ayrı olarak çıkarın. Tek eki kendi biçiminde, birden fazla eki ZIP olarak alın.",
    howToName: "PDF'ten Dosya Eklerini Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belgeyi seçin", text: "İçeriğini incelemek istediğiniz PDF'i cihazınızdan seçin veya dosya alanına sürükleyin." },
      { name: "Ekleri bulun", text: "Araç PDF'in içindeki fatura verisi veya hesap tablosu gibi dosya eklerini arar." },
      { name: "Ekleri kaydedin", text: "Tek bir eki doğrudan indirin. Birden fazla ek varsa ZIP arşivini açıp dosyaları çıkarın." },
    ],
    faq: [
      { q: "Dosya ekleri nerede aranır?", a: "Araç PDF'e gömülü dosyaları arar. Dışarıya verilen bir bağlantı tek başına ek sayılmaz." },
      { q: "PDF'te gömülü dosya yoksa ne olur?", a: "Boş bir arşiv indirmek yerine araç belgede gömülü ek bulunmadığını bildirir." },
    ],
    crossLink: { href: "/tr/extract-images", label: "PDF'ten Görsel Çıkar" }
  },
};

export const extractColorsCopy = {
  en: {
    name: "Extract PDF Color Codes",
    title: "Extract Color Palette from PDF Free (HEX/RGB, No Upload)",
    description: "Extract RGB and HEX color codes from PDF drawing commands. Use the text report to reuse a fill or stroke color.",
    keywords: "extract colors from pdf, pdf color palette generator, get hex codes from pdf, brand colors pdf extractor",
    h1: "Extract PDF Color Codes",
    tagline: "Extract RGB and HEX color codes from PDF drawing commands. Use the text report to reuse a fill or stroke color.",
    howToName: "Extract PDF Color Codes",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a document", text: "Choose a PDF from your device or drag the document into the file selection area." },
      { name: "Find color values", text: "The tool looks for RGB values used to set fill and stroke colors in page content." },
      { name: "Open the text file", text: "Open the downloaded TXT file in a text editor to check and copy the values you need." },
    ],
    faq: [
      { q: "Are colors sampled from photos?", a: "The report uses RGB fill and stroke commands. It does not sample individual pixels in photos." },
      { q: "Are CMYK or spot colors included?", a: "No. It scans page content streams for RGB fill (rg) and stroke (RG) operators and converts them to HEX and RGB values." },
    ],
    crossLink: { href: "/extract-fonts", label: "Extract Fonts from PDF" }
  },
  tr: {
    name: "PDF'ten Renk Kodlarını Çıkar",
    title: "PDF Renk Kodu Çıkarma Ücretsiz (HEX/RGB, Yüklemesiz)",
    description: "PDF'teki çizimlerden RGB ve HEX renk kodlarını çıkarın. Dolgu ve çizgi renklerini metin raporunda inceleyin.",
    keywords: "pdf renk paleti bulma, pdf hex kodu alma, kurumsal renkleri çıkarma, pdf renk analizi, tasarım renkleri pdf",
    h1: "PDF'ten Renk Kodlarını Çıkar",
    tagline: "PDF'teki çizimlerden RGB ve HEX renk kodlarını çıkarın. Dolgu ve çizgi renklerini metin raporunda inceleyin.",
    howToName: "PDF'ten Renk Kodlarını Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belgeyi seçin", text: "İçeriğini incelemek istediğiniz PDF'i cihazınızdan seçin veya dosya alanına sürükleyin." },
      { name: "Renk değerlerini bulun", text: "Araç sayfanın çizim komutlarında dolgu ve çizgi için kullanılan RGB değerlerini arar." },
      { name: "Metin dosyasını açın", text: "İndirdiğiniz TXT dosyasını bir düzenleyicide açıp gereken kısımları seçerek kopyalayın." },
    ],
    faq: [
      { q: "Fotoğraftaki renkler de çıkarılır mı?", a: "Rapor RGB dolgu ve çizgi komutlarına dayanır. Fotoğraf piksellerinden örnek alınmaz." },
      { q: "CMYK veya özel baskı renkleri dahil edilir mi?", a: "Hayır. Yalnızca sayfa akışındaki RGB dolgu (rg) ve çizgi (RG) komutları taranıp HEX ve RGB değerlerine çevrilir." },
    ],
    crossLink: { href: "/tr/extract-fonts", label: "PDF'ten Yazı Tipi Çıkar" }
  },
};

export const removeTextCopy = {
  en: {
    name: "Remove Text from PDF",
    title: "Remove Text from PDF Free (No Upload) | GoSecurePDF",
    description: "Remove text blocks and text notes from PDF pages. Words inside photos or scanned images can remain visible.",
    keywords: "remove text from pdf, delete text layer pdf, image only pdf, strip words from pdf, make pdf pictures only",
    h1: "Remove Text from PDF",
    tagline: "Remove text blocks and text notes from PDF pages. Words inside photos or scanned images can remain visible.",
    howToName: "Remove Text from PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a PDF", text: "Select the PDF you want to change and keep a copy of the original for comparison." },
      { name: "Remove text blocks", text: "The tool looks for text commands and free text notes to remove from the page." },
      { name: "Check the result", text: "Open the new PDF and compare it with the original to check what was removed and what remains." },
    ],
    faq: [
      { q: "Will this erase text in scans?", a: "Scanned words can remain as part of an image. Do not rely on this operation to erase confidential data." },
      { q: "Does removing text keep embedded graphics?", a: "Yes. It targets text streams while leaving embedded images and vector lines in place." },
    ],
    crossLink: { href: "/remove-images", label: "Remove Images from PDF" }
  },
  tr: {
    name: "PDF'teki Metinleri Sil",
    title: "PDF Metin Silme Ücretsiz (Dosya Yüklemeden)",
    description: "PDF sayfalarındaki metin bloklarını ve yazılı notları silin. Görsellerin içindeki yazılar kalabilir.",
    keywords: "pdf yazılarını silme, pdf metin katmanını temizleme, sadece resim kalsın pdf, boyama sayfası pdf metin sil",
    h1: "PDF'teki Metinleri Sil",
    tagline: "PDF sayfalarındaki metin bloklarını ve yazılı notları silin. Görsellerin içindeki yazılar kalabilir.",
    howToName: "PDF'teki Metinleri Sil",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "Değişiklik yapacağınız PDF'i seçin ve karşılaştırmak için dosyanın aslını saklayın." },
      { name: "Metinleri silin", text: "Araç sayfalardaki metin komutlarını ve serbest metin notlarını bulup kaldırmayı dener." },
      { name: "Sonucu kontrol edin", text: "Yeni PDF'i aslıyla karşılaştırın. Silinen ve belgede kalan öğeleri tek tek kontrol edin." },
    ],
    faq: [
      { q: "Taramalardaki yazılar da silinir mi?", a: "Görsel içindeki yazılar kalabilir. Gizli verileri silmek için bu işleme güvenmeyin." },
      { q: "Metni silmek gömülü görselleri korur mu?", a: "Evet. Metin akışları temizlenirken gömülü görseller ve vektör çizgiler yerinde kalır." },
    ],
    crossLink: { href: "/tr/remove-images", label: "PDF'teki Görselleri Sil" }
  },
};

export const extractJavascriptCopy = {
  en: {
    name: "Extract JavaScript from PDF",
    title: "Inspect PDF JavaScript Free (Local Security Check)",
    description: "Extract embedded JavaScript from a PDF for inspection. Extraction leaves scripts in place without running them.",
    keywords: "extract javascript from pdf, inspect pdf js, pdf malware analysis, detect pdf scripts, security audit pdf",
    h1: "Extract JavaScript from PDF",
    tagline: "Extract embedded JavaScript from a PDF for inspection. Extraction leaves scripts in place without running them.",
    howToName: "Extract JavaScript from PDF",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a document", text: "Choose a PDF from your device or drag the document into the file selection area." },
      { name: "Find embedded scripts", text: "The tool checks document actions and objects for JavaScript and gathers the code it finds." },
      { name: "Inspect the code", text: "Save the JS file and open it as plain text in an editor to inspect it without running it." },
    ],
    faq: [
      { q: "Are scripts run during extraction?", a: "No. The tool collects the code for inspection. Open the JS file as text and avoid running unknown scripts." },
      { q: "Why inspect PDF JavaScript as plain text?", a: "Embedded scripts can trigger actions when opened, so exporting them as text lets you audit suspicious files safely." },
    ],
    crossLink: { href: "/sanitize-pdf", label: "Clear PDF Metadata" }
  },
  tr: {
    name: "PDF'ten JavaScript Çıkar",
    title: "PDF JavaScript Tarama ve Çıkarma Ücretsiz (Yüklemesiz)",
    description: "PDF'e gömülü JavaScript kodlarını incelemek için çıkarın. Kodlar işlem sırasında çalıştırılmaz ve PDF'te kalır.",
    keywords: "pdf javascript çıkarma, pdf virüs analizi, zararlı pdf kod kontrolü, pdf script ayıklama, siber güvenlik pdf",
    h1: "PDF'ten JavaScript Çıkar",
    tagline: "PDF'e gömülü JavaScript kodlarını incelemek için çıkarın. Kodlar işlem sırasında çalıştırılmaz ve PDF'te kalır.",
    howToName: "PDF'ten JavaScript Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belgeyi seçin", text: "İçeriğini incelemek istediğiniz PDF'i cihazınızdan seçin veya dosya alanına sürükleyin." },
      { name: "Betikleri bulun", text: "Araç belge eylemlerinde ve PDF nesnelerinde JavaScript arar ve bulduğu kodları toplar." },
      { name: "Kodu inceleyin", text: "JS dosyasını kaydedin ve kodu çalıştırmadan incelemek için metin düzenleyicide açın." },
    ],
    faq: [
      { q: "Kodlar çıkarılırken çalıştırılır mı?", a: "Hayır. Araç kodları inceleme için toplar. JS dosyasını metin olarak açın ve tanımadığınız betikleri çalıştırmayın." },
      { q: "PDF JavaScript kodlarını neden düz metin olarak incelemeliyim?", a: "Gömülü betikler dosya açıldığında işlem başlatabilir; metin olarak dışa aktarmak şüpheli dosyaları güvenle incelemenizi sağlar." },
    ],
    crossLink: { href: "/tr/sanitize-pdf", label: "PDF Belge Bilgilerini Temizle" }
  },
};

export const splitBookmarksCopy = {
  en: {
    name: "Split PDF by Bookmarks",
    title: "Split PDF by Bookmarks Free (No Upload) | GoSecurePDF",
    description: "Split a PDF into chapters at its top-level bookmarks. Each bookmark marks the start of a separate PDF file.",
    keywords: "split pdf by bookmarks, split pdf by chapter, split ebook by toc, split document by outline, bookmark chapter splitter",
    h1: "Split PDF by Bookmarks",
    tagline: "Split a PDF into chapters at its top-level bookmarks. Each bookmark marks the start of a separate PDF file.",
    howToName: "Split PDF by Bookmarks",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose a document", text: "Select a PDF and check its navigation panel for bookmarks that point to sections." },
      { name: "Check chapter starts", text: "Use a PDF whose main bookmarks point to chapter openings. Nested entries are skipped." },
      { name: "Open the archive", text: "Download the ZIP and open the PDF files to check where each part begins and ends." },
    ],
    faq: [
      { q: "Do nested bookmarks create separate files?", a: "Only top-level bookmarks with a readable page destination start new sections." },
      { q: "What if my PDF has no bookmarks?", a: "The tool needs top-level outline entries with valid page targets. For unbookmarked files, use Split PDF by page range." },
    ],
    crossLink: { href: "/extract-toc", label: "Extract PDF Contents List" }
  },
  tr: {
    name: "PDF'i Yer İmlerine Göre Böl",
    title: "PDF Yer İmlerine Göre Bölme Ücretsiz (Yüklemesiz)",
    description: "PDF'i ana yer imlerinin gösterdiği sayfalardan bölün. Her ana yer imi yeni bir bölümün başlangıcını belirler.",
    keywords: "yer imlerine göre pdf bölme, pdf kitap bölümlere ayırma, fihriste göre pdf kesme, bölüm bölüm pdf yapma",
    h1: "PDF'i Yer İmlerine Göre Böl",
    tagline: "PDF'i ana yer imlerinin gösterdiği sayfalardan bölün. Her ana yer imi yeni bir bölümün başlangıcını belirler.",
    howToName: "PDF'i Yer İmlerine Göre Böl",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belgeyi seçin", text: "PDF'i seçin ve gezinme panelinde bölümlere giden yer imleri olup olmadığını kontrol edin." },
      { name: "Bölüm başlangıçlarını inceleyin", text: "Ana yer imleri bölüm başlarına giden bir PDF kullanın. Alt yer imleri bölme noktası sayılmaz." },
      { name: "Arşivi açın", text: "ZIP dosyasını indirip içindeki PDF'leri açın. Her bölümün başlangıcını ve sonunu kontrol edin." },
    ],
    faq: [
      { q: "Alt yer imleri de ayrı dosya oluşturur mu?", a: "Yalnızca hedef sayfası okunabilen ana yer imleri yeni bölüm başlatır." },
      { q: "PDF'imde yer imi yoksa ne olur?", a: "Bu araç geçerli sayfa hedefli ana yer imlerine ihtiyaç duyar. Yer imi olmayan dosyalar için PDF Böl aracını kullanın." },
    ],
    crossLink: { href: "/tr/extract-toc", label: "PDF'ten İçindekiler Listesi Çıkar" }
  },
};

export const splitBlankCopy: Record<"en" | "tr", ToolCopy> = {
  en: {
    name: "Split PDF at Blank Pages",
    title: "Split PDF at Blank Pages Free (No Upload)",
    description: "Split a PDF where blank pages separate documents. Each group of pages becomes a separate document.",
    keywords: "split pdf by blank page, batch scan separator, split on blank page, scan barcode separator pdf, split batch scans",
    h1: "Split PDF at Blank Pages",
    tagline: "Split a PDF where blank pages separate documents. Each group of pages becomes a separate document.",
    howToName: "Split PDF at Blank Pages",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Add your scan", text: "Choose the PDF that contains your scans and keep the original for comparison." },
      { name: "Check the separators", text: "Use empty sheets between documents. Marks or text on a separator can affect detection." },
      { name: "Open the archive", text: "Download the ZIP and open the PDF files to check where each part begins and ends." },
    ],
    faq: [
      { q: "Why was a blank sheet missed?", a: "A scan can look blank but contain an image. The tool checks the page content and text, so it can miss such sheets." },
      { q: "How are the split sections downloaded?", a: "When blank separator pages are detected, the tool divides the document around them and packages the sections for download." },
    ],
    crossLink: { href: "/remove-blank-pages", label: "Delete Blank PDF Pages" }
  },
  tr: {
    name: "PDF'i Boş Sayfalardan Böl",
    title: "PDF Boş Sayfalardan Bölme Ücretsiz (Yüklemesiz)",
    description: "PDF'i belgeler arasındaki boş sayfalardan bölün. Birlikte taradığınız belgeleri ayrı PDF'ler olarak alın.",
    keywords: "boş sayfaya göre pdf bölme, toplu tarama ayırıcı, boş kağıtla evrak bölme, otomatik dosya ayırıcı pdf",
    h1: "PDF'i Boş Sayfalardan Böl",
    tagline: "PDF'i belgeler arasındaki boş sayfalardan bölün. Birlikte taradığınız belgeleri ayrı PDF'ler olarak alın.",
    howToName: "PDF'i Boş Sayfalardan Böl",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Taramayı ekleyin", text: "Taramalarınızı içeren PDF'i seçin ve karşılaştırmak için belgenin aslını saklayın." },
      { name: "Ayraçları kontrol edin", text: "Belgelerin arasındaki sayfalar boş olmalı. Küçük izler bile algılamayı etkileyebilir." },
      { name: "Arşivi açın", text: "ZIP dosyasını indirip içindeki PDF'leri açın. Her bölümün başlangıcını ve sonunu kontrol edin." },
    ],
    faq: [
      { q: "Boş bir sayfa neden atlandı?", a: "Boş görünen bir tarama aslında bir resim içerebilir. Araç sayfa içeriğini ve metni denetlediği için böyle bir ayracı tanımayabilir." },
      { q: "Bölünen bölümler nasıl indirilir?", a: "Boş ayraç sayfalar bulunduğunda belge bu sayfalara göre bölümlere ayrılır ve indirme için paketlenir." },
    ],
    crossLink: { href: "/tr/remove-blank-pages", label: "PDF'teki Boş Sayfaları Sil" }
  },
};
export const viewerPrefsCopy = {
  en: {
    name: "Set PDF Opening View",
    title: "Set PDF Opening View & Zoom Free (No Upload)",
    description: "Set the preferred layout and panels for opening a PDF. Some PDF readers may ignore these display preferences.",
    keywords: "pdf viewer preferences, set pdf default zoom, hide toolbars pdf, open pdf full screen, pdf display settings",
    h1: "Set PDF Opening View",
    tagline: "Set the preferred layout and panels for opening a PDF. Some PDF readers may ignore these display preferences.",
    howToName: "Set PDF Opening View",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check file properties", text: "Check the current document properties in your PDF reader, then select the file here." },
      { name: "Set viewing preferences", text: "Choose an opening mode and page layout, then adjust window and toolbar preferences." },
      { name: "Test the view", text: "Open the saved PDF in the reader you plan to use and check which settings take effect." },
    ],
    faq: [
      { q: "Why does the file look different in another reader?", a: "Each reader decides which opening preferences to apply. Test the PDF in the reader your audience will use." },
      { q: "Does changing viewer preferences alter page content?", a: "No. It only updates opening instructions such as page layout or display mode inside the PDF catalog." },
    ],
    crossLink: { href: "/edit-metadata", label: "Edit PDF Metadata" }
  },
  tr: {
    name: "PDF Açılış Görünümünü Ayarla",
    title: "PDF Açılış Görünümü Ayarlama Ücretsiz (Yüklemesiz)",
    description: "PDF açıldığında gösterilecek düzeni ve panelleri seçin. Bazı PDF okuyucular bu ayarları uygulamayabilir.",
    keywords: "pdf açılış ayarları, pdf tam ekran açma, pdf varsayılan yakınlaştırma, çift sayfa pdf açılış, pdf görünüm tercihleri",
    h1: "PDF Açılış Görünümünü Ayarla",
    tagline: "PDF açıldığında gösterilecek düzeni ve panelleri seçin. Bazı PDF okuyucular bu ayarları uygulamayabilir.",
    howToName: "PDF Açılış Görünümünü Ayarla",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belge özelliklerine bakın", text: "PDF okuyucunuzda belgenin mevcut özelliklerine bakın ve ardından dosyayı buradan seçin." },
      { name: "Görünümü ayarlayın", text: "Açılış modunu ve sayfa düzenini seçin. Pencere ve araç çubuğu tercihlerini ayarlayın." },
      { name: "Görünümü sınayın", text: "Kaydettiğiniz dosyayı kullanacağınız PDF okuyucuda açıp hangi ayarların uygulandığına bakın." },
    ],
    faq: [
      { q: "Dosya başka bir okuyucuda neden farklı açılıyor?", a: "Her okuyucu farklı tercihleri destekler. PDF'i alıcının kullanacağı okuyucuda da deneyin." },
      { q: "Görüntüleyici tercihlerini değiştirmek içeriği bozar mı?", a: "Hayır. Yalnızca PDF kataloğundaki sayfa düzeni veya görünüm modu gibi açılış ayarlarını günceller." },
    ],
    crossLink: { href: "/tr/edit-metadata", label: "PDF Belge Bilgilerini Düzenle" }
  },
};

export const extractHiddenTextCopy = {
  en: {
    name: "Extract PDF Text by Page",
    title: "Find Hidden Text in PDF Free (No Upload Checker)",
    description: "Extract text from each PDF page into a TXT report. The report groups visible and hidden text together.",
    keywords: "pdf text report, extract text by page",
    h1: "Extract PDF Text by Page",
    tagline: "Extract text from each PDF page into a TXT report. The report groups visible and hidden text together.",
    howToName: "Extract PDF Text by Page",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select a document", text: "Choose a PDF from your device or drag the document into the file selection area." },
      { name: "Collect page text", text: "The tool records readable text by page without labeling which parts are hidden." },
      { name: "Open the text file", text: "Open the downloaded TXT file in a text editor to check and copy the values you need." },
    ],
    faq: [
      { q: "Does the report identify hidden text?", a: "The report groups text by page. It does not label text as visible or hidden." },
      { q: "Can this reveal text trapped under shapes or overlays?", a: "Yes. Because it dumps raw text streams per page into a TXT report, words covered by shapes or transparent layers still appear." },
    ],
    crossLink: { href: "/sanitize-pdf", label: "Clear PDF Metadata" }
  },
  tr: {
    name: "PDF'ten Sayfa Sayfa Metin Çıkar",
    title: "PDF Sayfa Sayfa Metin Çıkarma Ücretsiz (Yüklemesiz)",
    description: "PDF'ten sayfa sayfa metin çıkarıp TXT raporu alın. Raporda görünen ve gizli metinler birlikte listelenir.",
    keywords: "pdf metin raporu, sayfa sayfa metin çıkarma",
    h1: "PDF'ten Sayfa Sayfa Metin Çıkar",
    tagline: "PDF'ten sayfa sayfa metin çıkarıp TXT raporu alın. Raporda görünen ve gizli metinler birlikte listelenir.",
    howToName: "PDF'ten Sayfa Sayfa Metin Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belgeyi seçin", text: "İçeriğini incelemek istediğiniz PDF'i cihazınızdan seçin veya dosya alanına sürükleyin." },
      { name: "Metinleri çıkarın", text: "Araç okuyabildiği metinleri sayfa sırasına göre toplar. Gizli metinleri ayrıca işaretlemez." },
      { name: "Metin dosyasını açın", text: "İndirdiğiniz TXT dosyasını bir düzenleyicide açıp gereken kısımları seçerek kopyalayın." },
    ],
    faq: [
      { q: "Raporda gizli metin işaretlenir mi?", a: "Metinler sayfalara göre gruplanır. Hangilerinin gizli olduğu ayrıca belirtilmez." },
      { q: "Üzeri şekille örtülmüş metni gösterir mi?", a: "Evet. Ham metin akışlarını sayfa sayfa TXT raporuna döktüğü için şekillerle örtülmüş veya saydam katmandaki yazılar yine görünür." },
    ],
    crossLink: { href: "/tr/sanitize-pdf", label: "PDF Belge Bilgilerini Temizle" }
  },
};

export const wipeBookmarksCopy = {
  en: {
    name: "Delete PDF Bookmarks",
    title: "Delete PDF Bookmarks & Outlines Free (No Upload)",
    description: "Delete bookmarks from the PDF navigation panel. A printed table of contents on a page stays in the document.",
    keywords: "wipe pdf bookmarks, delete all bookmarks pdf, remove pdf outline tree, strip table of contents pdf",
    h1: "Delete PDF Bookmarks",
    tagline: "Delete bookmarks from the PDF navigation panel. A printed table of contents on a page stays in the document.",
    howToName: "Delete PDF Bookmarks",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Choose a document", text: "Select a PDF and check its navigation panel for bookmarks that point to sections." },
      { name: "Delete the bookmarks", text: "The tool removes the bookmark list from the file while leaving the page content in place." },
      { name: "Check the result", text: "Open the new PDF and compare it with the original to check what was removed and what remains." },
    ],
    faq: [
      { q: "Will the printed contents page disappear?", a: "The tool removes the bookmark list in the navigation panel. Printed headings and page numbers remain." },
      { q: "Does removing bookmarks change page order or size?", a: "No. Only the outline panel entries are deleted; pages, text, links on pages, and order stay untouched." },
    ],
    crossLink: { href: "/extract-toc", label: "Extract PDF Contents List" }
  },
  tr: {
    name: "PDF Yer İmlerini Sil",
    title: "PDF Yer İmlerini Silme Ücretsiz (Yüklemesiz)",
    description: "PDF'in gezinme panelindeki yer imlerini silin. Sayfalarda basılı olan içindekiler listesi belgede kalır.",
    keywords: "pdf yer imlerini silme, pdf içindekiler ağacını kaldırma, pdf fihrist silici, temiz yer imsiz pdf",
    h1: "PDF Yer İmlerini Sil",
    tagline: "PDF'in gezinme panelindeki yer imlerini silin. Sayfalarda basılı olan içindekiler listesi belgede kalır.",
    howToName: "PDF Yer İmlerini Sil",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Belgeyi seçin", text: "PDF'i seçin ve gezinme panelinde bölümlere giden yer imleri olup olmadığını kontrol edin." },
      { name: "Yer imlerini silin", text: "Araç sayfaların içeriğini değiştirmeden belgenin yer imi listesini kaldırır." },
      { name: "Sonucu kontrol edin", text: "Yeni PDF'i aslıyla karşılaştırın. Silinen ve belgede kalan öğeleri tek tek kontrol edin." },
    ],
    faq: [
      { q: "Basılı içindekiler sayfası silinir mi?", a: "Araç gezinme panelindeki yer imlerini siler. Sayfadaki başlıklar ve numaralar kalır." },
      { q: "Yer imlerini silmek sayfa sırasını veya boyutunu değiştirir mi?", a: "Hayır. Yalnızca gezinme panelindeki yer imi kayıtları silinir; sayfalar, metin, sayfa içi bağlantılar ve sıralama aynen kalır." },
    ],
    crossLink: { href: "/tr/extract-toc", label: "PDF'ten İçindekiler Listesi Çıkar" }
  },
};

export const extractTablesCopy = {
  en: {
    name: "Extract PDF Tables to Excel",
    title: "Extract PDF Tables to Excel Free (CSV/XLSX, No Upload)",
    description: "Extract tables from PDF text into an Excel workbook. Check that columns line up before using the values.",
    keywords: "extract PDF tables, PDF to Excel, XLSX",
    h1: "Extract PDF Tables to Excel",
    tagline: "Extract tables from PDF text into an Excel workbook. Check that columns line up before using the values.",
    howToName: "Extract PDF Tables to Excel",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check the table", text: "Choose a PDF with selectable table text. The tool uses the positions of those words." },
      { name: "Extract the tables", text: "The tool groups text by position to estimate where rows and columns begin and end." },
      { name: "Check the workbook", text: "Open the XLSX file in a spreadsheet app and compare rows and columns with the PDF." },
    ],
    faq: [
      { q: "How should I check a table?", a: "Open the XLSX file and check merged cells and multi-line entries against the PDF. Rows are inferred from text positions." },
      { q: "What file format does it export?", a: "Detected tables are exported into an Excel workbook (.xlsx) named after your PDF." },
    ],
    crossLink: { href: "/extract-text", label: "Extract Text from PDF" }
  },
  tr: {
    name: "PDF'ten Excel'e Tablo Çıkar",
    title: "PDF Tabloyu Excel'e Çevirme Ücretsiz (Yüklemesiz)",
    description: "PDF'teki tabloları Excel çalışma kitabına çıkarın. Verileri kullanmadan önce sütunların hizasını kontrol edin.",
    keywords: "pdf tablo çıkarma, pdf excel, xlsx",
    h1: "PDF'ten Excel'e Tablo Çıkar",
    tagline: "PDF'teki tabloları Excel çalışma kitabına çıkarın. Verileri kullanmadan önce sütunların hizasını kontrol edin.",
    howToName: "PDF'ten Excel'e Tablo Çıkar",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Tabloyu inceleyin", text: "Tablodaki yazıların seçilebildiği bir PDF kullanın. Araç bu metinlerin konumunu esas alır." },
      { name: "Tabloyu çıkarın", text: "Araç metinlerin sayfadaki konumuna bakarak satır ve sütun sınırlarını tahmin eder." },
      { name: "Tabloyu kontrol edin", text: "XLSX dosyasını bir hesap tablosu uygulamasında açıp satır ve sütunları PDF ile karşılaştırın." },
    ],
    faq: [
      { q: "Tabloyu nasıl kontrol edebilirim?", a: "XLSX dosyasındaki birleşik hücreleri ve çok satırlı değerleri PDF ile karşılaştırın. Satırlar yazıların konumundan tahmin edilir." },
      { q: "Hangi dosya biçiminde dışa aktarılır?", a: "Algılanan tablolar PDF adınızı taşıyan bir Excel çalışma kitabı (.xlsx) olarak indirilir." },
    ],
    crossLink: { href: "/tr/extract-text", label: "PDF'ten Metin Çıkar" }
  },
};
export const pdfToJsonCopy = {
  en: {
    name: "PDF to JSON",
    title: "PDF to JSON Converter Free (No Upload) | GoSecurePDF",
    description: "Convert PDF text blocks and page numbers to JSON. Use the page structure to process the text in your own code.",
    keywords: "pdf to json, parse pdf to json, extract pdf json, pdf data parser developer, pdf structure to json online",
    h1: "PDF to JSON",
    tagline: "Convert PDF text blocks and page numbers to JSON. Use the page structure to process the text in your own code.",
    howToName: "PDF to JSON",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Select your PDF", text: "Choose a PDF from your device and check which pages you need in the converted file." },
      { name: "Collect text blocks", text: "The converter groups text blocks by page and adds the file name and total page count." },
      { name: "Check the JSON", text: "Save the JSON file and check the page numbers and text blocks in a text editor." },
    ],
    faq: [
      { q: "What does each page contain?", a: "Each page entry includes its number and the text blocks found on that page." },
      { q: "What is the output filename and structure?", a: "It downloads a -parsed.json file containing an array of page objects with page numbers and extracted text blocks." },
    ],
    crossLink: { href: "/extract-text", label: "Extract Text from PDF" }
  },
  tr: {
    name: "PDF'ten JSON'a",
    title: "PDF JSON Dönüştürücü Ücretsiz (Yüklemesiz)",
    description: "PDF'teki metin bloklarını sayfa numaralarıyla JSON'a dönüştürün. Her sayfanın verilerine ayrı ayrı erişin.",
    keywords: "pdf to json, pdf json çevirici, pdf parse etme, yapay zeka için pdf json, yazılımcı pdf araçları",
    h1: "PDF'ten JSON'a",
    tagline: "PDF'teki metin bloklarını sayfa numaralarıyla JSON'a dönüştürün. Her sayfanın verilerine ayrı ayrı erişin.",
    howToName: "PDF'ten JSON'a",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "PDF'i seçin", text: "PDF'i seçin ve asıl belgede hangi sayfaların dönüştürüleceğini kontrol edin." },
      { name: "Metin bloklarını çıkarın", text: "Araç metinleri sayfa numarasına göre gruplar, dosya adını ve toplam sayfa sayısını ekler." },
      { name: "JSON dosyasını inceleyin", text: "JSON dosyasını kaydedin ve düzenleyicide sayfa numaralarıyla metin bloklarını inceleyin." },
    ],
    faq: [
      { q: "Her sayfa için hangi veriler var?", a: "Her kayıtta sayfa numarası ve o sayfada bulunan metin blokları yer alır." },
      { q: "Çıktı dosyası adı ve yapısı nasıldır?", a: "Her sayfa için sayfa numarası ve çıkarılan metin bloklarını içeren -parsed.json uzantılı bir dosya indirilir." },
    ],
    crossLink: { href: "/tr/extract-text", label: "PDF'ten Metin Çıkar" }
  },
};

export const audioReaderCopy = {
  en: {
    name: "Read PDF Aloud",
    title: "Read PDF Aloud Free (Text to Speech, No Upload)",
    description: "Listen to PDF text with a voice from your device. Choose a reading speed and pause when you need to take notes.",
    keywords: "voice pdf, pdf reader, pdf reader free, all free, pdf audio reader, read pdf aloud, pdf text to speech, listen to pdf online, free tts pdf reader",
    h1: "Read PDF Aloud",
    tagline: "Listen to PDF text with a voice from your device. Choose a reading speed and pause when you need to take notes.",
    howToName: "Read PDF Aloud",
    howItWorks: "How it works",
    faqTitle: "Frequently asked questions",
    steps: [
      { name: "Check the text", text: "Choose a PDF with selectable text. For image-only scans, use the OCR tool first." },
      { name: "Choose a voice", text: "Select an available voice, adjust the speaking rate and start listening to the text." },
      { name: "Control playback", text: "Pause the reading to take notes and resume when you are ready to listen again." },
    ],
    faq: [
      { q: "Can I save an audio file?", a: "You can listen in the browser and save the text as TXT. Available voices depend on your device." },
      { q: "Does it work with scanned image-only PDFs?", a: "It reads the PDF text layer using your browser speech engine. Run OCR on scanned documents first so text can be spoken." },
    ],
    crossLink: { href: "/extract-text", label: "Extract Text from PDF" }
  },
  tr: {
    name: "PDF'i Sesli Oku",
    title: "PDF Sesli Okuma Ücretsiz (Tarayıcıda, Yüklemesiz)",
    description: "PDF metnini cihazınızdaki seslerden biriyle dinleyin. Okuma hızını ayarlayın, not alırken duraklatın.",
    keywords: "voice pdf, pdf reader, pdf reader free, all free, sesli pdf okuyucu, pdf seslendirme, pdf sesli dinleme, ücretsiz pdf okuyucu, pdf text to speech, pdf okutma",
    h1: "PDF'i Sesli Oku",
    tagline: "PDF metnini cihazınızdaki seslerden biriyle dinleyin. Okuma hızını ayarlayın, not alırken duraklatın.",
    howToName: "PDF'i Sesli Oku",
    howItWorks: "Nasıl çalışır?",
    faqTitle: "Sık Sorulan Sorular",
    steps: [
      { name: "Metni kontrol edin", text: "Metni seçilebilen bir PDF kullanın. Yalnızca görüntü içeren taramalar için önce OCR'ı deneyin." },
      { name: "Okuma sesini seçin", text: "Cihazınızdaki seslerden birini seçin, okuma hızını ayarlayın ve sesli okumayı başlatın." },
      { name: "Okumayı yönetin", text: "Not almak için sesli okumayı duraklatın. Hazır olduğunuzda kaldığınız yerden devam edin." },
    ],
    faq: [
      { q: "Ses dosyası kaydedebilir miyim?", a: "Sesi tarayıcıda dinleyebilir, metni TXT olarak kaydedebilirsiniz. Ses seçenekleri cihazınıza bağlıdır." },
      { q: "Taranmış görsel PDF dosyalarını okur mu?", a: "Tarayıcınızın ses motoruyla PDF metin katmanını okur. Taranmış belgelerde seslendirmeden önce OCR çalıştırın." },
    ],
    crossLink: { href: "/tr/extract-text", label: "PDF'ten Metin Çıkar" }
  },
};


