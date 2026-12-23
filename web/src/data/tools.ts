export type Lang = 'en' | 'tr';

export type ToolCategoryId =
  | 'convert-to-pdf'
  | 'convert-from-pdf'
  | 'organize-pages'
  | 'edit-annotate'
  | 'compress-optimize'
  | 'security-inspect';

export type FileKind = 'pdf' | 'image' | 'markup';

export interface ToolCategory {
  id: ToolCategoryId;
  en: { name: string; shortName: string; description: string };
  tr: { name: string; shortName: string; description: string };
}

export interface ToolCopy {
  name: string;
  summary: string;
  format: string;
}

export interface ToolEntry {
  slug: string;
  category: ToolCategoryId;
  core?: boolean;
  accepts: FileKind[];
  keywords: string[];
  en: ToolCopy;
  tr: ToolCopy;
}

export interface BlogGuide {
  slugEn: string;
  slugTr: string;
  titleEn: string;
  titleTr: string;
  summaryEn: string;
  summaryTr: string;
  relatedTools: string[];
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'organize-pages',
    en: {
      name: 'Organize & Pages',
      shortName: 'Organize',
      description: 'Merge, split, reorder, extract, and clean multi-page documents.',
    },
    tr: {
      name: 'Sayfa Düzenle',
      shortName: 'Sayfa düzenle',
      description: 'Çok sayfalı belgeleri birleştirin, bölün, sıralayın ve temizleyin.',
    },
  },
  {
    id: 'convert-from-pdf',
    en: {
      name: 'Convert from PDF',
      shortName: 'From PDF',
      description: 'Export PDF pages to images, vectors, text, Excel tables, Markdown, or JSON.',
    },
    tr: {
      name: "PDF'ten Dönüştür",
      shortName: "PDF'ten",
      description: 'PDF sayfalarını görsel, vektör, metin, tablo, Markdown veya JSON olarak aktarın.',
    },
  },
  {
    id: 'convert-to-pdf',
    en: {
      name: 'Convert to PDF',
      shortName: 'To PDF',
      description: 'Build PDF documents from photos, HTML, Markdown, or Base64.',
    },
    tr: {
      name: "PDF'e Dönüştür",
      shortName: "PDF'e",
      description: 'Fotoğrafları, HTML kodunu, Markdown veya Base64 metnini PDF\'e dönüştürün.',
    },
  },
  {
    id: 'compress-optimize',
    en: {
      name: 'Compress & Optimize',
      shortName: 'Optimize',
      description: 'Shrink file size, crop margins, adjust contrast, resize, or repair broken files.',
    },
    tr: {
      name: 'Küçült ve İyileştir',
      shortName: 'Küçült',
      description: 'Dosya boyutunu küçültün, kenarları kırpın, taramaları netleştirin veya onarın.',
    },
  },
  {
    id: 'edit-annotate',
    en: {
      name: 'Edit & Annotate',
      shortName: 'Edit',
      description: 'Sign, fill forms, stamp watermarks, number pages and edit metadata.',
    },
    tr: {
      name: 'Düzenle ve İşaretle',
      shortName: 'Düzenle',
      description: 'İmzalayın, form doldurun, filigran ve sayfa numarası ekleyin.',
    },
  },
  {
    id: 'security-inspect',
    en: {
      name: 'Security & Inspect',
      shortName: 'Security',
      description: 'Encrypt PDFs, remove passwords, clear metadata and inspect embedded scripts.',
    },
    tr: {
      name: 'Güvenlik ve İncele',
      shortName: 'Güvenlik',
      description: 'PDF şifreleyin, parola kaldırın, belge bilgilerini temizleyin ve gömülü betikleri inceleyin.',
    },
  },
];

export const TOOLS: ToolEntry[] = [
  // ── 1. Organize & Pages (17) ───────────────────────────────────────────────
  {
    slug: 'merge-pdf',
    category: 'organize-pages',
    core: true,
    accepts: ['pdf'],
    keywords: ['combine', 'join', 'concat', 'birlestir'],
    en: { name: "Merge PDFs", summary: "Merge two or more PDF files in the order you choose.", format: 'PDF' },
    tr: { name: "PDF Birleştir", summary: "Birden fazla PDF'i seçtiğiniz sırayla birleştirin.", format: 'PDF' },
  },
  {
    slug: 'split-pdf',
    category: 'organize-pages',
    core: true,
    accepts: ['pdf'],
    keywords: ['cut', 'separate', 'ranges', 'bol', 'ayir'],
    en: { name: "Split PDF", summary: "Split selected PDF pages into one file or separate PDFs.", format: 'PDF / ZIP' },
    tr: { name: "PDF Böl", summary: "PDF'i seçtiğiniz sayfalara göre bölün ve kaydedin.", format: 'PDF / ZIP' },
  },
  {
    slug: 'organize-pdf',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['reorder', 'sort', 'arrange', 'sirala', 'duzenle'],
    en: { name: "Organize PDF Pages", summary: "Reorder, rotate or delete pages in a PDF before saving.", format: 'PDF' },
    tr: { name: "PDF Sayfalarını Düzenle", summary: "PDF sayfalarını sıralayın, döndürün veya silin.", format: 'PDF' },
  },
  {
    slug: 'extract-pages',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['pick', 'select', 'sayfa cikar', 'ayikla'],
    en: { name: "Extract PDF Pages", summary: "Extract selected pages from a PDF into one new file.", format: 'PDF' },
    tr: { name: "PDF'ten Sayfa Çıkar", summary: "Seçtiğiniz sayfaları PDF'ten tek dosya olarak çıkarın.", format: 'PDF' },
  },
  {
    slug: 'remove-pages',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['delete', 'drop', 'sayfa sil'],
    en: { name: "Delete PDF Pages", summary: "Delete selected PDF pages and keep the remaining pages.", format: 'PDF' },
    tr: { name: "PDF Sayfa Sil", summary: "PDF'ten seçtiğiniz sayfaları silip kalanları saklayın.", format: 'PDF' },
  },
  {
    slug: 'rotate-pdf',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['turn', 'orientation', 'dondur'],
    en: { name: "Rotate PDF Pages", summary: "Rotate PDF pages to correct sideways or upside-down scans.", format: 'PDF' },
    tr: { name: "PDF Sayfalarını Döndür", summary: "Yan ya da baş aşağı duran PDF sayfalarını döndürün.", format: 'PDF' },
  },
  {
    slug: 'reverse-pdf',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['invert order', 'backwards', 'tersine cevir'],
    en: { name: "Reverse PDF Page Order", summary: "Reverse the order of all pages in a PDF in one pass.", format: 'PDF' },
    tr: { name: "PDF Sayfa Sırasını Tersine Çevir", summary: "PDF'te son sayfayı başa alarak sırayı tersine çevirin.", format: 'PDF' },
  },
  {
    slug: 'mix-pdf',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['interleave', 'alternate', 'duplex', 'karistir'],
    en: { name: "Interleave PDF Pages", summary: "Interleave pages from two PDFs to combine two-sided scans.", format: 'PDF' },
    tr: { name: "İki PDF'i Dönüşümlü Birleştir", summary: "İki PDF'ten sırayla sayfa alarak taramaları birleştirin.", format: 'PDF' },
  },
  {
    slug: 'split-half-pdf',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['spreads', '2-up', 'book scan', 'ortadan bol'],
    en: { name: "Split PDF Pages in Half", summary: "Split each PDF page into two halves in a single PDF.", format: 'PDF' },
    tr: { name: "PDF Sayfalarını İkiye Böl", summary: "PDF sayfalarını ortadan yatay veya dikey olarak bölün.", format: 'PDF' },
  },
  {
    slug: 'split-by-size',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['mb', 'limit', 'chunk', 'boyuta gore bol'],
    en: { name: "Split PDF by Size", summary: "Split a PDF into parts using a target size in MB.", format: 'ZIP' },
    tr: { name: "PDF'i Boyuta Göre Böl", summary: "PDF'i belirlediğiniz dosya boyutuna göre parçalara bölün.", format: 'ZIP' },
  },
  {
    slug: 'split-bookmarks',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['chapters', 'toc', 'outline', 'bolumlere gore'],
    en: { name: "Split PDF by Bookmarks", summary: "Split a PDF into chapters at its top-level bookmarks.", format: 'ZIP' },
    tr: { name: "PDF'i Yer İmlerine Göre Böl", summary: "PDF'i ana yer imlerinin gösterdiği sayfalardan bölün.", format: 'ZIP' },
  },
  {
    slug: 'split-blank',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['batch', 'scanner', 'separator', 'bos sayfadan'],
    en: { name: "Split PDF at Blank Pages", summary: "Split a PDF where blank pages separate documents.", format: 'ZIP' },
    tr: { name: "PDF'i Boş Sayfalardan Böl", summary: "PDF'i belgeler arasındaki boş sayfalardan bölün.", format: 'ZIP' },
  },
  {
    slug: 'extract-by-keyword',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['search', 'filter', 'match', 'kelimeyle cikar'],
    en: { name: "Extract PDF Pages by Keyword", summary: "Extract PDF pages that contain a word or phrase.", format: 'PDF' },
    tr: { name: "PDF'ten Kelimeye Göre Sayfa Çıkar", summary: "Aradığınız kelimeyi içeren sayfaları PDF'ten çıkarın.", format: 'PDF' },
  },
  {
    slug: 'remove-blank-pages',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['empty', 'white pages', 'bos sayfa sil'],
    en: { name: "Delete Blank PDF Pages", summary: "Find and delete blank pages from a scanned PDF.", format: 'PDF' },
    tr: { name: "PDF'teki Boş Sayfaları Sil", summary: "PDF'teki boş sayfaları bulup kontrol ederek silin.", format: 'PDF' },
  },
  {
    slug: 'remove-duplicates',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['identical', 'dedupe', 'kopya sil', 'yinelenen'],
    en: { name: "Delete Duplicate PDF Pages", summary: "Delete repeated PDF pages by comparing page images.", format: 'PDF' },
    tr: { name: "PDF'te Yinelenen Sayfaları Sil", summary: "PDF'te aynı görünen sayfaların tekrarlarını silin.", format: 'PDF' },
  },
  {
    slug: 'booklet-pdf',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['fold', 'print', 'imposition', 'kitapcik'],
    en: { name: "Create a PDF Booklet", summary: "Arrange PDF pages for a folded, double-sided booklet.", format: 'PDF' },
    tr: { name: "PDF Kitapçık Oluştur", summary: "PDF sayfalarını çift taraflı kitapçık baskısı için sıralayın.", format: 'PDF' },
  },
  {
    slug: 'n-up-pdf',
    category: 'organize-pages',
    accepts: ['pdf'],
    keywords: ['multiple pages per sheet', 'grid', 'print', 'coklu sayfa'],
    en: { name: "Place Multiple PDF Pages per Sheet", summary: "Fit several PDF pages on one A4 sheet in a grid.", format: 'PDF' },
    tr: { name: "PDF Sayfalarını Tek Yaprağa Sığdır", summary: "Birden çok PDF sayfasını tek A4 yaprağına sığdırın.", format: 'PDF' },
  },

  // ── 2. Convert from PDF (18) ───────────────────────────────────────────────
  {
    slug: 'pdf-to-png',
    category: 'convert-from-pdf',
    core: true,
    accepts: ['pdf'],
    keywords: ['raster', 'lossless', 'image', 'screenshot', 'png'],
    en: { name: "PDF to PNG", summary: "Convert selected PDF pages to individual PNG images.", format: 'PNG / ZIP' },
    tr: { name: "PDF'ten PNG'ye", summary: "Seçtiğiniz PDF sayfalarını PNG görsellerine dönüştürün.", format: 'PNG / ZIP' },
  },
  {
    slug: 'pdf-to-jpg',
    category: 'convert-from-pdf',
    core: true,
    accepts: ['pdf'],
    keywords: ['jpeg', 'photo', 'image', 'jpg'],
    en: { name: "PDF to JPG", summary: "Convert PDF pages to JPG images at your chosen resolution.", format: 'JPG / ZIP' },
    tr: { name: "PDF'ten JPG'ye", summary: "PDF sayfalarını seçtiğiniz çözünürlükte JPG'ye dönüştürün.", format: 'JPG / ZIP' },
  },
  {
    slug: 'pdf-to-webp',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['webp', 'modern image', 'web'],
    en: { name: "PDF to WebP", summary: "Convert PDF pages to WebP images for use on the web.", format: 'WebP / ZIP' },
    tr: { name: "PDF'ten WebP'ye", summary: "PDF sayfalarını web için WebP görsellerine dönüştürün.", format: 'WebP / ZIP' },
  },
  {
    slug: 'pdf-to-svg',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['vector', 'scalable', 'svg', 'vektor'],
    en: { name: "PDF to SVG", summary: "Convert each PDF page to a separate SVG graphic.", format: 'SVG / ZIP' },
    tr: { name: "PDF'ten SVG'ye", summary: "Her PDF sayfasını ayrı bir SVG görseline dönüştürün.", format: 'SVG / ZIP' },
  },
  {
    slug: 'pdf-to-html',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['webpage', 'html', 'web sayfasi'],
    en: { name: "PDF to HTML", summary: "Convert a PDF into an HTML file for a web browser.", format: 'HTML' },
    tr: { name: "PDF'ten HTML'e", summary: "PDF'i tarayıcıda açabileceğiniz bir HTML dosyasına dönüştürün.", format: 'HTML' },
  },
  {
    slug: 'pdf-to-json',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['developer', 'structured', 'api', 'json'],
    en: { name: "PDF to JSON", summary: "Convert PDF text blocks and page numbers to JSON.", format: 'JSON' },
    tr: { name: "PDF'ten JSON'a", summary: "PDF'teki metin bloklarını sayfa numaralarıyla JSON'a dönüştürün.", format: 'JSON' },
  },
  {
    slug: 'pdf-a',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['archive', 'iso', 'compliance', 'arsiv', 'pdfa'],
    en: { name: "Update PDF Archive Metadata", summary: "Update the PDF title, producer and dates for archiving.", format: "PDF" },
    tr: { name: "Arşiv İçin PDF Bilgilerini Güncelle", summary: "Arşiv için PDF başlığını ve tarihlerini güncelleyin.", format: "PDF" },
  },
  {
    slug: 'smart-markdown',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['md', 'llm', 'ai', 'markdown'],
    en: { name: "PDF to Markdown", summary: "Convert PDF text and headings to a Markdown document.", format: 'MD' },
    tr: { name: "PDF'ten Markdown'a", summary: "PDF metnini başlıklarıyla birlikte Markdown'a dönüştürün.", format: 'MD' },
  },
  {
    slug: 'extract-text',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['txt', 'copy', 'plain text', 'metin cikar', 'yazi'],
    en: { name: "Extract Text from PDF", summary: "Extract selectable text from PDF pages into a TXT file.", format: 'TXT' },
    tr: { name: "PDF'ten Metin Çıkar", summary: "PDF'teki seçilebilir metni TXT dosyasına çıkarın.", format: 'TXT' },
  },
  {
    slug: 'ocr-pdf',
    category: 'convert-from-pdf',
    core: true,
    accepts: ['pdf', 'image'],
    keywords: ['scan', 'tesseract', 'recognize', 'taranmis', 'ocr'],
    en: { name: "Extract Text from PDF with OCR", summary: "Use OCR to read Turkish and English text in scans.", format: 'TXT' },
    tr: { name: "PDF'ten OCR ile Metin Çıkar", summary: "Taranmış PDF ve görsellerden OCR ile metin çıkarın.", format: 'TXT' },
  },
  {
    slug: 'extract-images',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['embedded', 'photos', 'zip', 'gorsel cikar', 'resim'],
    en: { name: "Extract Images from PDF", summary: "Extract images embedded in a PDF into a ZIP archive.", format: 'ZIP' },
    tr: { name: "PDF'ten Görsel Çıkar", summary: "PDF'e gömülü görselleri bir ZIP dosyasına çıkarın.", format: 'ZIP' },
  },
  {
    slug: 'extract-tables',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['csv', 'excel', 'spreadsheet', 'tablo cikar'],
    en: { name: "Extract PDF Tables to Excel", summary: "Extract tables from PDF text into an Excel workbook.", format: "XLSX" },
    tr: { name: "PDF'ten Excel'e Tablo Çıkar", summary: "PDF'teki tabloları Excel çalışma kitabına çıkarın.", format: "XLSX" },
  },
  {
    slug: 'audio-reader',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['tts', 'speech', 'listen', 'sesli okuma'],
    en: { name: "Read PDF Aloud", summary: "Listen to PDF text with a voice from your device.", format: 'TTS' },
    tr: { name: "PDF'i Sesli Oku", summary: "PDF metnini cihazınızdaki seslerden biriyle dinleyin.", format: 'TTS' },
  },
  {
    slug: 'extract-toc',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['bookmarks', 'outline', 'headings', 'icindekiler'],
    en: { name: "Extract PDF Contents List", summary: "Extract a contents list from PDF bookmarks or headings.", format: "MD" },
    tr: { name: "PDF'ten İçindekiler Listesi Çıkar", summary: "PDF'ten bölüm adlarını ve sayfa numaralarını çıkarın.", format: "MD" },
  },
  {
    slug: 'extract-urls',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['links', 'hyperlinks', 'baglanti', 'link'],
    en: { name: "Extract Links from PDF", summary: "Extract web links from PDF text and clickable areas.", format: 'TXT' },
    tr: { name: "PDF'ten Bağlantı Çıkar", summary: "PDF'teki bağlantıları metin dosyasına çıkarın.", format: 'TXT' },
  },
  {
    slug: 'extract-attachments',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['embedded files', 'portfolio', 'ekleri cikar'],
    en: { name: "Extract PDF Attachments", summary: "Extract files stored as attachments inside a PDF.", format: "File / ZIP" },
    tr: { name: "PDF'ten Dosya Eklerini Çıkar", summary: "PDF'e eklenmiş dosyaları belgeden ayrı olarak çıkarın.", format: "Dosya / ZIP" },
  },
  {
    slug: 'extract-fonts',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['ttf', 'otf', 'typeface', 'yazi tipi', 'font'],
    en: { name: "Extract Fonts from PDF", summary: "Extract available font files and a PDF font report.", format: "ZIP / TXT" },
    tr: { name: "PDF'ten Yazı Tipi Çıkar", summary: "PDF'ten gömülü yazı tiplerini ve kullanım raporunu çıkarın.", format: "ZIP / TXT" },
  },
  {
    slug: 'extract-colors',
    category: 'convert-from-pdf',
    accepts: ['pdf'],
    keywords: ['palette', 'hex', 'swatches', 'renk paleti'],
    en: { name: "Extract PDF Color Codes", summary: "Extract RGB and HEX color codes from PDF drawing commands.", format: "TXT" },
    tr: { name: "PDF'ten Renk Kodlarını Çıkar", summary: "PDF'teki çizimlerden RGB ve HEX renk kodlarını çıkarın.", format: "TXT" },
  },

  // ── 3. Convert to PDF (7) ──────────────────────────────────────────────────
  {
    slug: 'jpg-to-pdf',
    category: 'convert-to-pdf',
    core: true,
    accepts: ['image'],
    keywords: ['jpeg', 'photos', 'pictures', 'fotograf', 'jpg'],
    en: { name: "JPG to PDF", summary: "Convert JPG photos into a PDF in the order you choose.", format: 'JPG / PDF' },
    tr: { name: "JPG'den PDF'e", summary: "JPG fotoğraflarını seçtiğiniz sırayla PDF'e dönüştürün.", format: 'JPG / PDF' },
  },
  {
    slug: 'png-to-pdf',
    category: 'convert-to-pdf',
    accepts: ['image'],
    keywords: ['screenshots', 'lossless', 'png'],
    en: { name: "PNG to PDF", summary: "Convert PNG images into pages of a single PDF file.", format: 'PNG / PDF' },
    tr: { name: "PNG'den PDF'e", summary: "PNG görsellerini tek bir PDF'in sayfalarına dönüştürün.", format: 'PNG / PDF' },
  },
  {
    slug: 'img-to-pdf',
    category: 'convert-to-pdf',
    accepts: ['image'],
    keywords: ['webp', 'jpg', 'png', 'mixed images', 'gorsel', 'resim'],
    en: { name: "Images to PDF", summary: "Convert a mix of JPG, PNG and WebP images into one PDF.", format: 'IMG / PDF' },
    tr: { name: "Görselleri PDF'e Dönüştür", summary: "JPG, PNG ve WebP görsellerini tek PDF'e dönüştürün.", format: 'IMG / PDF' },
  },
  {
    slug: 'scan-to-pdf',
    category: 'convert-to-pdf',
    accepts: ['image'],
    keywords: ['camera', 'receipt', 'document', 'kamera', 'tara'],
    en: { name: "Scan to PDF", summary: "Scan documents with your camera and save them as a PDF.", format: 'CAM / PDF' },
    tr: { name: "Kamerayla PDF Tara", summary: "Belgelerinizi kamerayla tarayıp tek PDF'e kaydedin.", format: 'CAM / PDF' },
  },
  {
    slug: 'markdown-to-pdf',
    category: 'convert-to-pdf',
    accepts: ['markup'],
    keywords: ['md', 'readme', 'notes', 'markdown'],
    en: { name: "Markdown to PDF", summary: "Convert Markdown text to a PDF from the preview.", format: 'MD / PDF' },
    tr: { name: "Markdown'dan PDF'e", summary: "Markdown metnini önizlemedeki düzene göre PDF'e dönüştürün.", format: 'MD / PDF' },
  },
  {
    slug: 'html-to-pdf',
    category: 'convert-to-pdf',
    accepts: ['markup'],
    keywords: ['code', 'invoice', 'markup', 'html'],
    en: { name: "HTML to PDF", summary: "Convert pasted HTML code into a PDF from its preview.", format: 'HTML / PDF' },
    tr: { name: "HTML'den PDF'e", summary: "Yapıştırdığınız HTML kodunu önizlemeden PDF'e dönüştürün.", format: 'HTML / PDF' },
  },
  {
    slug: 'base64-pdf',
    category: 'convert-to-pdf',
    accepts: ['pdf', 'markup'],
    keywords: ['encode', 'decode', 'data uri', 'base64'],
    en: { name: "Convert Between PDF and Base64", summary: "Convert a PDF to Base64 text or decode it back to PDF.", format: 'B64 / PDF' },
    tr: { name: "PDF ve Base64 Dönüştürücü", summary: "PDF'i Base64 metnine veya Base64 metnini PDF'e dönüştürün.", format: 'B64 / PDF' },
  },

  // ── 4. Compress & Optimize (10) ────────────────────────────────────────────
  {
    slug: 'compress-pdf',
    category: 'compress-optimize',
    core: true,
    accepts: ['pdf'],
    keywords: ['shrink', 'reduce', 'email', 'sikistir', 'kucult'],
    en: { name: "Compress PDF", summary: "Compress a PDF by re-encoding images inside the file.", format: 'PDF' },
    tr: { name: "PDF Küçült", summary: "PDF'in içindeki görselleri yeniden kodlayarak dosyayı küçültün.", format: 'PDF' },
  },
  {
    slug: 'crop-pdf',
    category: 'compress-optimize',
    accepts: ['pdf'],
    keywords: ['trim', 'margins', 'kirp'],
    en: { name: "Crop PDF", summary: "Crop PDF pages by framing the area to keep in view.", format: 'PDF' },
    tr: { name: "PDF Kırp", summary: "PDF'te görünmesini istediğiniz alanı seçerek sayfaları kırpın.", format: 'PDF' },
  },
  {
    slug: 'auto-crop',
    category: 'compress-optimize',
    accepts: ['pdf'],
    keywords: ['whitespace', 'trim', 'otomatik kirp'],
    en: { name: "Auto-Crop PDF", summary: "Crop blank PDF margins around detected page content.", format: 'PDF' },
    tr: { name: "PDF'i Otomatik Kırp", summary: "PDF sayfalarındaki boş kenarları otomatik kırpın.", format: 'PDF' },
  },
  {
    slug: 'add-margins',
    category: 'compress-optimize',
    accepts: ['pdf'],
    keywords: ['padding', 'whitespace', 'notes', 'kenar boslugu'],
    en: { name: "Add Margins to PDF", summary: "Add space around PDF pages for binding or handwritten notes.", format: 'PDF' },
    tr: { name: "PDF'e Kenar Boşluğu Ekle", summary: "Cilt veya notlar için PDF'e kenar boşluğu ekleyin.", format: 'PDF' },
  },
  {
    slug: 'resize-pdf',
    category: 'compress-optimize',
    accepts: ['pdf'],
    keywords: ['a4', 'letter', 'dimensions', 'boyutlandir'],
    en: { name: "Resize PDF Pages", summary: "Resize PDF pages to fit a different paper size.", format: 'PDF' },
    tr: { name: "PDF Sayfa Boyutunu Değiştir", summary: "PDF sayfalarını farklı bir kâğıt boyutuna uyarlayın.", format: 'PDF' },
  },
  {
    slug: 'grayscale-pdf',
    category: 'compress-optimize',
    accepts: ['pdf'],
    keywords: ['black and white', 'ink', 'print', 'siyah beyaz'],
    en: { name: "Convert PDF to Grayscale", summary: "Convert color PDF pages to images in shades of gray.", format: 'PDF' },
    tr: { name: "PDF'i Gri Tonlara Dönüştür", summary: "Renkli PDF sayfalarını gri tonlara dönüştürün.", format: 'PDF' },
  },
  {
    slug: 'invert-pdf',
    category: 'compress-optimize',
    accepts: ['pdf'],
    keywords: ['dark mode', 'night reading', 'renkleri ters cevir', 'koyu mod'],
    en: { name: "Invert PDF Colors", summary: "Invert the colors of text and images throughout a PDF.", format: 'PDF' },
    tr: { name: "PDF Renklerini Ters Çevir", summary: "PDF'teki metin ve görsellerin renklerini ters çevirin.", format: 'PDF' },
  },
  {
    slug: 'change-bg',
    category: 'compress-optimize',
    accepts: ['pdf'],
    keywords: ['sepia', 'tint', 'paper color', 'arka plan'],
    en: { name: "Change PDF Background Color", summary: "Change the background color behind the content of PDF pages.", format: 'PDF' },
    tr: { name: "PDF Arka Plan Rengini Değiştir", summary: "PDF sayfalarının arka plan rengini değiştirin.", format: 'PDF' },
  },
  {
    slug: 'contrast-enhancer',
    category: 'compress-optimize',
    accepts: ['pdf'],
    keywords: ['brighten', 'sharpen', 'scan', 'tarama netlestir'],
    en: { name: "Adjust PDF Contrast", summary: "Adjust contrast and brightness on faint PDF scans.", format: 'PDF' },
    tr: { name: "PDF Kontrastını Ayarla", summary: "Soluk PDF taramalarında kontrastı ve parlaklığı ayarlayın.", format: 'PDF' },
  },
  {
    slug: 'repair-pdf',
    category: 'compress-optimize',
    accepts: ['pdf'],
    keywords: ['corrupt', 'fix', 'recover', 'onar', 'bozuk'],
    en: { name: "Repair PDF", summary: "Try to repair a damaged PDF by rebuilding its structure.", format: 'PDF' },
    tr: { name: "PDF Onar", summary: "Bozuk PDF'in okunabilen kısımlarını onarmayı deneyin.", format: 'PDF' },
  },

  // ── 5. Edit & Annotate (14) ────────────────────────────────────────────────
  {
    slug: 'edit-pdf',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['whiteout', 'cover', 'modify', 'duzenle'],
    en: { name: "Add a White Box to PDF", summary: "Cover a PDF area with a white rectangle for layout edits.", format: 'PDF' },
    tr: { name: "PDF'e Beyaz Kutu Ekle", summary: "PDF'te bir alanın üstünü beyaz bir kutuyla kapatın.", format: 'PDF' },
  },
  {
    slug: 'annotate-pdf',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['notes', 'highlight', 'markup', 'not ekle'],
    en: { name: "Add Text to PDF", summary: "Add red text at a chosen position on a PDF page.", format: 'PDF' },
    tr: { name: "PDF'e Metin Ekle", summary: "PDF sayfasında seçtiğiniz konuma kırmızı metin ekleyin.", format: 'PDF' },
  },
  {
    slug: 'sign-pdf',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['signature', 'draw', 'contract', 'imza', 'imzala'],
    en: { name: "Sign PDF", summary: "Sign a PDF with a drawn, typed or uploaded signature.", format: 'PDF' },
    tr: { name: "PDF İmzala", summary: "PDF'e çizdiğiniz, yazdığınız veya yüklediğiniz imzayı ekleyin.", format: 'PDF' },
  },
  {
    slug: 'pdf-forms',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['acroform', 'fields', 'checkbox', 'form doldur'],
    en: { name: "Fill PDF Forms", summary: "Fill in existing text fields in an interactive PDF form.", format: 'PDF' },
    tr: { name: "PDF Formu Doldur", summary: "PDF formundaki mevcut metin alanlarını doldurun.", format: 'PDF' },
  },
  {
    slug: 'flatten-pdf',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['bake', 'lock fields', 'duzlestir'],
    en: { name: "Flatten PDF Forms", summary: "Flatten PDF form fields to fix their values on the page.", format: 'PDF' },
    tr: { name: "PDF Form Alanlarını Sabitle", summary: "PDF formundaki yanıtları sayfa üzerinde sabitleyin.", format: 'PDF' },
  },
  {
    slug: 'watermark-pdf',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['stamp', 'draft', 'confidential', 'filigran'],
    en: { name: "Add a Watermark to PDF", summary: "Add a translucent text watermark to every PDF page.", format: 'PDF' },
    tr: { name: "PDF'e Filigran Ekle", summary: "PDF'in her sayfasına yarı saydam metin filigranı ekleyin.", format: 'PDF' },
  },
  {
    slug: 'add-page-numbers',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['pagination', 'footer', 'header', 'sayfa numarasi'],
    en: { name: "Add Page Numbers to PDF", summary: "Add page numbers to a PDF and choose where they appear.", format: 'PDF' },
    tr: { name: "PDF'e Sayfa Numarası Ekle", summary: "PDF'e istediğiniz konumda sayfa numaraları ekleyin.", format: 'PDF' },
  },
  {
    slug: 'bates-numbering',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['legal', 'exhibit', 'index', 'bates', 'hukuk'],
    en: { name: "Add Bates Numbers to PDF", summary: "Add consecutive Bates numbers to the lower right of PDF pages.", format: 'PDF' },
    tr: { name: "PDF'e Bates Numarası Ekle", summary: "PDF sayfalarının sağ altına sırayla Bates numarası ekleyin.", format: 'PDF' },
  },
  {
    slug: 'overlay-pdf',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['letterhead', 'template', 'background', 'antet'],
    en: { name: "Add Letterhead to PDF", summary: "Add a PDF template as letterhead on selected pages.", format: 'PDF' },
    tr: { name: "PDF'e Antet Ekle", summary: "Şablonun ilk sayfasını PDF'e antet olarak ekleyin.", format: 'PDF' },
  },
  {
    slug: 'edit-metadata',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['author', 'title', 'subject', 'properties', 'meta veri'],
    en: { name: "Edit PDF Metadata", summary: "Edit the title, author and other details of a PDF.", format: 'PDF' },
    tr: { name: "PDF Belge Bilgilerini Düzenle", summary: "PDF'in başlık, yazar ve konu bilgilerini düzenleyin.", format: 'PDF' },
  },
  {
    slug: 'remove-annotations',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['comments', 'sticky notes', 'clean', 'yorum sil'],
    en: { name: "Remove PDF Annotations", summary: "Remove highlights, comments or drawings from a PDF.", format: 'PDF' },
    tr: { name: "PDF'teki Not ve İşaretleri Sil", summary: "PDF'ten yorumları, vurguları veya çizimleri silin.", format: 'PDF' },
  },
  {
    slug: 'remove-text',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['template', 'strip text', 'metin sil', 'yazi sil'],
    en: { name: "Remove Text from PDF", summary: "Remove text blocks and text notes from PDF pages.", format: 'PDF' },
    tr: { name: "PDF'teki Metinleri Sil", summary: "PDF sayfalarındaki metin bloklarını ve yazılı notları silin.", format: 'PDF' },
  },
  {
    slug: 'remove-images',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['save ink', 'text only', 'gorsel sil', 'resim sil'],
    en: { name: "Remove Images from PDF", summary: "Remove embedded images from the pages of a PDF.", format: 'PDF' },
    tr: { name: "PDF'teki Görselleri Sil", summary: "PDF sayfalarına gömülü resimleri ve fotoğrafları silin.", format: 'PDF' },
  },
  {
    slug: 'compare-pdf',
    category: 'edit-annotate',
    accepts: ['pdf'],
    keywords: ['diff', 'changes', 'revisions', 'karsilastir'],
    en: { name: "Compare Two PDFs", summary: "Compare two PDF versions with a slider or an overlay.", format: "View" },
    tr: { name: "İki PDF'i Karşılaştır", summary: "İki PDF'i kaydırıcıyla veya üst üste karşılaştırın.", format: "Görünüm" },
  },

  // ── 6. Security & Inspect (9) ──────────────────────────────────────────────
  {
    slug: 'protect-pdf',
    category: 'security-inspect',
    core: true,
    accepts: ['pdf'],
    keywords: ['encrypt', 'password', 'lock', 'sifrele', 'parola'],
    en: { name: "Encrypt PDF", summary: "Encrypt a PDF with a password required to open it.", format: 'PDF' },
    tr: { name: "PDF Şifrele", summary: "PDF'i açmak için parola gerekecek şekilde şifreleyin.", format: 'PDF' },
  },
  {
    slug: 'unlock-pdf',
    category: 'security-inspect',
    accepts: ['pdf'],
    keywords: ['decrypt', 'remove password', 'sifre kaldir', 'parola'],
    en: { name: "Remove PDF Password", summary: "Remove the opening password from a PDF you can access.", format: 'PDF' },
    tr: { name: "PDF Şifresini Kaldır", summary: "Mevcut parolayı girerek PDF'in şifresini kaldırın.", format: 'PDF' },
  },
  {
    slug: 'redact-pdf',
    category: 'security-inspect',
    accepts: ['pdf'],
    keywords: ['blackout', 'censor', 'privacy', 'karart', 'sansur'],
    en: { name: "Redact PDF Areas", summary: "Permanently redact the areas you mark on PDF pages.", format: 'PDF' },
    tr: { name: "PDF'te Alan Karart", summary: "PDF'te işaretlediğiniz alanları kalıcı olarak karartın.", format: 'PDF' },
  },
  {
    slug: 'auto-redact',
    category: 'security-inspect',
    accepts: ['pdf'],
    keywords: ['pii', 'email', 'phone', 'ssn', 'otomatik sansur'],
    en: { name: "Auto-Redact PDF Text", summary: "Automatically redact matching text in a PDF file.", format: 'PDF' },
    tr: { name: "PDF Metnini Otomatik Karart", summary: "PDF'te eşleşen metinleri otomatik olarak karartın.", format: 'PDF' },
  },
  {
    slug: 'sanitize-pdf',
    category: 'security-inspect',
    accepts: ['pdf'],
    keywords: ['strip metadata', 'scrub', 'clean', 'temizle'],
    en: { name: "Clear PDF Metadata", summary: "Clear PDF metadata and remove some attachment references.", format: 'PDF' },
    tr: { name: "PDF Belge Bilgilerini Temizle", summary: "PDF'in belge bilgilerini ve bazı ek bağlantılarını temizleyin.", format: 'PDF' },
  },
  {
    slug: 'viewer-prefs',
    category: 'security-inspect',
    accepts: ['pdf'],
    keywords: ['fullscreen', 'display', 'layout', 'acilis ayarlari'],
    en: { name: "Set PDF Opening View", summary: "Set the preferred layout and panels for opening a PDF.", format: 'PDF' },
    tr: { name: "PDF Açılış Görünümünü Ayarla", summary: "PDF açıldığında gösterilecek düzeni ve panelleri seçin.", format: 'PDF' },
  },
  {
    slug: 'wipe-bookmarks',
    category: 'security-inspect',
    accepts: ['pdf'],
    keywords: ['delete toc', 'outline', 'icindekiler sil'],
    en: { name: "Delete PDF Bookmarks", summary: "Delete bookmarks from the PDF navigation panel.", format: 'PDF' },
    tr: { name: "PDF Yer İmlerini Sil", summary: "PDF'in gezinme panelindeki yer imlerini silin.", format: 'PDF' },
  },
  {
    slug: 'extract-hidden-text',
    category: 'security-inspect',
    accepts: ['pdf'],
    keywords: ['forensics', 'invisible', 'audit', 'gizli metin'],
    en: { name: "Extract PDF Text by Page", summary: "Extract text from each PDF page into a TXT report.", format: 'TXT' },
    tr: { name: "PDF'ten Sayfa Sayfa Metin Çıkar", summary: "PDF'ten sayfa sayfa metin çıkarıp TXT raporu alın.", format: 'TXT' },
  },
  {
    slug: 'extract-javascript',
    category: 'security-inspect',
    accepts: ['pdf'],
    keywords: ['malware', 'audit', 'script', 'js', 'javascript'],
    en: { name: "Extract JavaScript from PDF", summary: "Extract embedded JavaScript from a PDF for inspection.", format: 'JS' },
    tr: { name: "PDF'ten JavaScript Çıkar", summary: "PDF'e gömülü JavaScript kodlarını incelemek için çıkarın.", format: 'JS' },
  },
];

export const BLOG_GUIDES: BlogGuide[] = [
  {
    slugEn: 'how-to-merge-bank-statements',
    slugTr: 'banka-dekontu-pdf-birlestirme',
    titleEn: 'Merge bank statements into one PDF locally',
    titleTr: 'Banka dekontlarını cihazınızdan çıkarmadan birleştirin',
    summaryEn: 'Combine multi-month statements for mortgage or tax filing with zero server uploads.',
    summaryTr: 'Vize, kredi veya muhasebe için hesap dökümlerini sunucuya yüklemeden tek PDF yapın.',
    relatedTools: ['merge-pdf', 'organize-pdf', 'mix-pdf', 'split-pdf', 'extract-pages'],
  },
  {
    slugEn: 'how-to-compress-pdf-for-email-free',
    slugTr: 'e-posta-icin-pdf-boyutu-kucultme',
    titleEn: 'Compress a PDF for email attachment limits',
    titleTr: 'E-posta sınırı için PDF boyutu küçültme',
    summaryEn: 'Bring scanned documents under 20 MB while keeping text sharp and readable.',
    summaryTr: 'Taranmış belgeleri okunabilirliği bozmadan 20 MB altına indirin.',
    relatedTools: ['compress-pdf', 'resize-pdf', 'grayscale-pdf', 'remove-images', 'split-by-size'],
  },
  {
    slugEn: 'convert-jpg-images-to-pdf-offline-safe',
    slugTr: 'fotograflari-ve-resimleri-pdf-yapma',
    titleEn: 'Convert JPG and PNG photos into one PDF',
    titleTr: 'Fotoğraf ve resimleri tek PDF belgesine dönüştürün',
    summaryEn: 'Order receipts, ID scans, or portfolios into one clean PDF inside your browser.',
    summaryTr: 'Kimlik fotokopisi, fiş veya ekran görüntülerini tarayıcıda tek PDF yapın.',
    relatedTools: ['jpg-to-pdf', 'img-to-pdf', 'png-to-pdf', 'scan-to-pdf', 'pdf-to-jpg', 'pdf-to-png', 'pdf-to-webp'],
  },
  {
    slugEn: 'how-to-remove-password-from-pdf-mac-windows',
    slugTr: 'pdf-sifre-kaldirma-parola-kirma',
    titleEn: 'Remove a PDF password permanently on Mac and Windows',
    titleTr: 'PDF parolasını kalıcı olarak kaldırma',
    summaryEn: 'Strip repeated password prompts from payslips and statements you already own.',
    summaryTr: 'Maaş bordrosu ve ekstrelerdeki parola kilidini cihazınızda kalıcı olarak kaldırın.',
    relatedTools: ['unlock-pdf', 'protect-pdf', 'sanitize-pdf', 'redact-pdf', 'auto-redact', 'viewer-prefs'],
  },
  {
    slugEn: 'extract-text-from-scanned-pdf-free',
    slugTr: 'taranmis-pdf-metin-kopyalama',
    titleEn: 'Extract text from scanned PDFs with local OCR',
    titleTr: 'Taranmış PDF belgelerinden yerel OCR ile metin kopyalama',
    summaryEn: 'Pull selectable text from image-only scans without sending pages to external APIs.',
    summaryTr: 'Görsel tabanlı taramalardan harici sunucu kullanmadan temiz metin çıkarın.',
    relatedTools: ['extract-text', 'ocr-pdf', 'smart-markdown', 'extract-tables', 'extract-hidden-text', 'contrast-enhancer', 'audio-reader'],
  },
];

export function getToolHref(slug: string, lang: Lang): string {
  return lang === 'tr' ? `/tr/${slug}` : `/${slug}`;
}

export function getGuideHref(guide: BlogGuide, lang: Lang): string {
  return lang === 'tr' ? `/tr/blog/${guide.slugTr}` : `/blog/${guide.slugEn}`;
}

export function getCoreTools(): ToolEntry[] {
  return TOOLS.filter((t) => t.core);
}

export function getToolsByCategory(category: ToolCategoryId): ToolEntry[] {
  return TOOLS.filter((t) => t.category === category);
}

export function getToolBySlug(slug: string): ToolEntry | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getRelatedTools(currentSlug: string, limit = 6): ToolEntry[] {
  const current = getToolBySlug(currentSlug);
  const picked: ToolEntry[] = [];
  const seen = new Set<string>([currentSlug]);

  if (current) {
    for (const tool of TOOLS) {
      if (tool.category === current.category && !seen.has(tool.slug)) {
        picked.push(tool);
        seen.add(tool.slug);
        if (picked.length >= limit) return picked;
      }
    }
  }

  for (const tool of getCoreTools()) {
    if (!seen.has(tool.slug)) {
      picked.push(tool);
      seen.add(tool.slug);
      if (picked.length >= limit) return picked;
    }
  }

  return picked;
}

const CATEGORY_GUIDE_FALLBACK: Record<ToolCategoryId, string> = {
  'convert-to-pdf': 'convert-jpg-images-to-pdf-offline-safe',
  'convert-from-pdf': 'extract-text-from-scanned-pdf-free',
  'organize-pages': 'how-to-merge-bank-statements',
  'edit-annotate': 'how-to-merge-bank-statements',
  'compress-optimize': 'how-to-compress-pdf-for-email-free',
  'security-inspect': 'how-to-remove-password-from-pdf-mac-windows',
};

export function getRelatedGuide(slug: string): BlogGuide {
  const exact = BLOG_GUIDES.find((g) => g.relatedTools.includes(slug));
  if (exact) return exact;
  const tool = getToolBySlug(slug);
  const fallbackSlug = tool ? CATEGORY_GUIDE_FALLBACK[tool.category] : undefined;
  return BLOG_GUIDES.find((g) => g.slugEn === fallbackSlug) ?? BLOG_GUIDES[0];
}
