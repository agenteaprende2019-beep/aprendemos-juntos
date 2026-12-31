#!/usr/bin/env node
/**
 * Automação YouTube -> Artigo/Notícia (Aprendemos Juntos)
 *
 * Como funciona:
 * 1. Descobre automaticamente o channel_id de @Aprendemos.Juntos (ou usa YOUTUBE_CHANNEL_ID).
 * 2. Lê o feed RSS oficial do canal (gratuito, sem cota de API do YouTube).
 * 3. Ignora vídeos já publicados em src/content/artigos/ e (opcionalmente) YouTube Shorts.
 * 4. Extrai a transcrição/legendas em português do vídeo (com espera inteligente se o vídeo acabou de sair).
 * 5. Usa a Gemini API (gemini-2.5-flash) para transformar o vídeo em uma notícia/tutorial completo com SEO.
 * 6. Salva o arquivo Markdown pronto para o Astro + Cloudflare Pages publicar automaticamente.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fetchProductMeta, parseBRL } from './update-prices.mjs';

const ARTICLES_DIR = path.resolve(process.cwd(), 'src/content/artigos');
const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/produtos.json');
const GUIA_PATH = path.resolve(process.cwd(), 'src/data/guia-produtos.json');
const GUIA_CATEGORIES = [
  'smart-tvs',
  'ar-condicionado',
  'projetores',
  'tv-box',
  'casa-inteligente',
  'automotivo',
];
const AFFILIATE_URL_RE =
  /(meli\.la|mercadolivre\.com|link\.amazon|amzn\.to|amazon\.com\.br|a\.co\/|magazineluiza\.onelink\.me|magalu\.com|melhorplano\.net|dada\.link|shope\.ee|s\.shopee\.com\.br|aliexpress\.com|s\.click\.aliexpress\.com|kabum\.com\.br)/i;
const YOUTUBE_HANDLE = process.env.YOUTUBE_HANDLE || '@Aprendemos.Juntos';
const YOUTUBE_CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID || 'UCi7uJOATAjOsoi9UlTl_3DQ';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const INCLUDE_SHORTS = (process.env.INCLUDE_SHORTS || 'false').toLowerCase() === 'true';
const MAX_NEW_VIDEOS = Number(process.env.MAX_NEW_VIDEOS || '3');
const MIN_AGE_MINUTES_WITHOUT_CAPTIONS = Number(process.env.MIN_AGE_MINUTES_WITHOUT_CAPTIONS || '45');
const SINGLE_VIDEO_INPUT = process.env.VIDEO_URL || '';

const VALID_CATEGORIES = [
  'smart-tvs',
  'windows-e-pc',
  'android-e-celulares',
  'noticias-e-seguranca',
  'reviews-e-produtos',
  'streaming-e-apps',
];

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function decodeXmlEntities(str = '') {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&apos;/g, "'");
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 78)
    .replace(/-+$/, '');
}

function extractVideoId(input) {
  if (!input) return null;
  const trimmed = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m) return m[1];
  }
  return null;
}

async function resolveChannelId() {
  if (YOUTUBE_CHANNEL_ID) return YOUTUBE_CHANNEL_ID;
  const handleClean = YOUTUBE_HANDLE.startsWith('@') ? YOUTUBE_HANDLE : `@${YOUTUBE_HANDLE}`;
  const url = `https://www.youtube.com/${handleClean}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'pt-BR,pt;q=0.9' },
  });
  if (!res.ok) {
    throw new Error(`Falha ao acessar ${url}: HTTP ${res.status}`);
  }
  const html = await res.text();
  const patterns = [
    /"externalId":"(UC[A-Za-z0-9_-]{20,})"/,
    /"channelId":"(UC[A-Za-z0-9_-]{20,})"/,
    /youtube\.com\/channel\/(UC[A-Za-z0-9_-]{20,})/,
  ];
  for (const re of patterns) {
    const match = html.match(re);
    if (match) return match[1];
  }
  throw new Error(
    `Não foi possível descobrir o Channel ID de ${handleClean}. Defina YOUTUBE_CHANNEL_ID nas variáveis do GitHub.`
  );
}

async function fetchRssVideos(channelId) {
  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
  let res;
  for (let attempt = 1; attempt <= 3; attempt++) {
    res = await fetch(feedUrl, {
      headers: { 'User-Agent': USER_AGENT },
    });
    if (res.ok) break;
    if (res.status >= 500 && attempt < 3) {
      console.warn(`YouTube RSS retornou HTTP ${res.status} (tentativa ${attempt}/3). Tentando novamente...`);
      await new Promise((r) => setTimeout(r, 4000 * attempt));
      continue;
    }
    break;
  }
  if (!res || !res.ok) {
    const status = res ? res.status : 0;
    if (status >= 500 || status === 429) {
      console.warn(
        `Aviso: feed RSS do YouTube temporariamente indisponível (HTTP ${status}). Tentaremos novamente no próximo horário agendado.`
      );
      return null;
    }
    throw new Error(`Falha ao buscar feed RSS (${feedUrl}): HTTP ${status}`);
  }
  const xml = await res.text();
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];

  return entries
    .map((m) => {
      const block = m[1];
      const videoId = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim();
      const title = decodeXmlEntities(block.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() || '');
      const published = block.match(/<published>([^<]+)<\/published>/)?.[1]?.trim() || new Date().toISOString();
      const description = decodeXmlEntities(
        block.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1]?.trim() || ''
      );
      const thumbnail = videoId
        ? `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`
        : block.match(/<media:thumbnail[^>]*url="([^"]+)"/)?.[1] || '';

      return {
        videoId,
        title,
        published,
        description,
        thumbnail,
        url: videoId ? `https://www.youtube.com/watch?v=${videoId}` : '',
      };
    })
    .filter((v) => Boolean(v.videoId));
}

async function resolveBestThumbnail(videoId) {
  const candidates = [
    `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${videoId}/sddefault.jpg`,
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  ];
  for (const url of candidates) {
    try {
      const r = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': USER_AGENT } });
      if (r.ok) return url;
    } catch {
      // tenta próxima resolução
    }
  }
  return candidates[candidates.length - 1];
}

async function isShortVideo(videoId) {
  try {
    const res = await fetch(`https://www.youtube.com/shorts/${videoId}`, {
      method: 'HEAD',
      redirect: 'manual',
      headers: { 'User-Agent': USER_AGENT },
    });
    return res.status === 200;
  } catch {
    return false;
  }
}

async function fetchVideoMetadataAndTranscript(videoId) {
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}&hl=pt-BR`;
  const res = await fetch(watchUrl, {
    headers: {
      'User-Agent': USER_AGENT,
      'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
    },
  });
  if (!res.ok) {
    return { transcript: '', title: '', description: '', publishDate: '' };
  }
  const html = await res.text();

  let playerResponse = null;
  const marker = 'var ytInitialPlayerResponse = ';
  const startIdx = html.indexOf(marker);
  if (startIdx !== -1) {
    const jsonStart = startIdx + marker.length;
    let depth = 0;
    let inStr = false;
    let escape = false;
    let endIdx = -1;
    for (let i = jsonStart; i < html.length; i++) {
      const ch = html[i];
      if (inStr) {
        if (escape) {
          escape = false;
        } else if (ch === '\\') {
          escape = true;
        } else if (ch === '"') {
          inStr = false;
        }
      } else {
        if (ch === '"') inStr = true;
        else if (ch === '{') depth++;
        else if (ch === '}') {
          depth--;
          if (depth === 0) {
            endIdx = i + 1;
            break;
          }
        }
      }
    }
    if (endIdx > jsonStart) {
      try {
        playerResponse = JSON.parse(html.slice(jsonStart, endIdx));
      } catch {
        playerResponse = null;
      }
    }
  }

  const videoDetails = playerResponse?.videoDetails || {};
  const microformat = playerResponse?.microformat?.playerMicroformatRenderer || {};
  const tracks =
    playerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];

  let transcript = '';
  if (tracks.length > 0) {
    const preferred =
      tracks.find((t) => t.languageCode === 'pt-BR' && t.kind !== 'asr') ||
      tracks.find((t) => t.languageCode === 'pt' && t.kind !== 'asr') ||
      tracks.find((t) => t.languageCode?.startsWith('pt')) ||
      tracks[0];

    if (preferred?.baseUrl) {
      try {
        const capRes = await fetch(preferred.baseUrl, {
          headers: { 'User-Agent': USER_AGENT },
        });
        if (capRes.ok) {
          const capXml = await capRes.text();
          const lines = [...capXml.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)]
            .map((m) => decodeXmlEntities(m[1]).replace(/\s+/g, ' ').trim())
            .filter(Boolean);
          transcript = lines.join(' ');
        }
      } catch {
        transcript = '';
      }
    }
  }

  return {
    transcript,
    title: videoDetails.title || '',
    description: videoDetails.shortDescription || '',
    publishDate: microformat.publishDate || microformat.uploadDate || '',
    lengthSeconds: Number(videoDetails.lengthSeconds || 0),
  };
}

async function getExistingYoutubeIds() {
  await fs.mkdir(ARTICLES_DIR, { recursive: true });
  const files = await fs.readdir(ARTICLES_DIR);
  const ids = new Set();
  for (const file of files) {
    if (!file.endsWith('.md')) continue;
    const content = await fs.readFile(path.join(ARTICLES_DIR, file), 'utf8');
    const match = content.match(/^youtubeId:\s*["']?([A-Za-z0-9_-]{11})["']?\s*$/m);
    if (match) ids.add(match[1]);
  }
  return ids;
}

async function generateArticleWithGemini(video, transcript) {
  if (!GEMINI_API_KEY) {
    throw new Error(
      'GEMINI_API_KEY não configurada. Adicione o secret GEMINI_API_KEY no GitHub (ou no arquivo .env local).'
    );
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
    GEMINI_API_KEY
  )}`;

  const systemInstruction = `Você é o editor-chefe do portal brasileiro de tecnologia "Aprendemos Juntos" (aprendemosjuntos.net), parceiro oficial do canal YouTube @Aprendemos.Juntos apresentado por Mateus Pelisser.

Sua missão: transformar os dados e a transcrição de um vídeo do canal em um artigo/notícia/tutorial jornalístico de altíssima qualidade, otimizado para SEO (Google e Google Discover), em português do Brasil natural e direto ao ponto.

REGRAS OBRIGATÓRIAS:
1. Escreva como uma matéria independente e completa do portal — NUNCA use expressões robóticas como "neste vídeo o apresentador explica", "no vídeo acima o youtuber fala", "segundo a transcrição".
2. Regra anti-alucinação: use APENAS fatos, passos, menus, atalhos, modelos e informações realmente presentes no título, descrição ou transcrição fornecidos. Não invente preços, especificações ou etapas que não existam na fonte.
3. Estruture com títulos claros em Markdown (## e ###), listas numeradas para tutoriais passo a passo, dicas em destaque usando blockquote (> **Dica:** ...), e feche com uma seção curta de perguntas frequentes ou conclusão prática quando fizer sentido.
4. Links de produtos/ofertas: se a descrição do vídeo trouxer links de compra/afiliados de produtos citados (ex.: Mercado Livre, Amazon, Magalu, Melhor Plano), faça DUAS coisas: (a) ao citar cada produto em listas ou tópicos do artigo, já deixe o nome do produto clicável com o link exato (ex.: [**Midea AI Ecomaster 9000 BTUs**](URL_EXATA)) e (b) inclua também no final uma seção "## Onde encontrar os produtos citados" com todos os links exatos fornecidos na descrição (sem inventar ou alterar nenhuma URL).
5. Escolha EXATAMENTE uma categoria entre: ${VALID_CATEGORIES.join(', ')}.
6. Retorne APENAS um objeto JSON válido seguindo o formato solicitado.`;

  const trimmedTranscript = transcript ? transcript.slice(0, 26000) : '(Legendas ainda indisponíveis — baseie-se estritamente no título e descrição sem inventar passos não mencionados.)';

  const userPrompt = `Transforme este vídeo do canal Aprendemos Juntos em um artigo completo para o portal:

TÍTULO ORIGINAL DO VÍDEO:
${video.title}

DESCRIÇÃO DO VÍDEO:
${video.description || '(Sem descrição)'}

TRANSCRIÇÃO DO VÍDEO:
${trimmedTranscript}

Retorne um JSON com exatamente estas chaves:
{
  "title": "Título jornalístico/SEO forte (máx. 72 caracteres, sem caixa alta exagerada)",
  "description": "Meta descrição atrativa de 125 a 158 caracteres para Google e cards",
  "category": "uma das categorias válidas",
  "tags": ["3 a 6 tags curtas em minúsculas sem #"],
  "highlights": ["3 a 4 tópicos curtos resumindo o que o leitor vai aprender ou descobrir"],
  "readingTime": 4,
  "markdown": "Corpo completo do artigo em Markdown (sem repetir o H1 do título no início)"
}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Erro na Gemini API (HTTP ${res.status}): ${errBody.slice(0, 400)}`);
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini API retornou resposta vazia.');
  }

  const parsed = JSON.parse(rawText);
  const category = VALID_CATEGORIES.includes(parsed.category)
    ? parsed.category
    : 'noticias-e-seguranca';

  const wordCount = (parsed.markdown || '').split(/\s+/).filter(Boolean).length;
  const readingTime = Math.max(2, Math.min(15, Number(parsed.readingTime) || Math.ceil(wordCount / 200)));

  return {
    title: String(parsed.title || video.title).trim(),
    description: String(parsed.description || video.title).trim().slice(0, 175),
    category,
    tags: Array.isArray(parsed.tags)
      ? parsed.tags.map((t) => String(t).replace(/^#/, '').trim().toLowerCase()).filter(Boolean).slice(0, 6)
      : [],
    highlights: Array.isArray(parsed.highlights)
      ? parsed.highlights.map((h) => String(h).trim()).filter(Boolean).slice(0, 5)
      : [],
    readingTime,
    markdown: String(parsed.markdown || '').trim(),
  };
}

function buildMarkdownFile(article, video) {
  const pubDate = new Date(video.published || Date.now()).toISOString();
  const lines = [
    '---',
    `title: ${JSON.stringify(article.title)}`,
    `description: ${JSON.stringify(article.description)}`,
    `pubDate: ${JSON.stringify(pubDate)}`,
    `category: ${JSON.stringify(article.category)}`,
    `author: "Mateus Pelisser"`,
    `youtubeId: ${JSON.stringify(video.videoId)}`,
    `youtubeUrl: ${JSON.stringify(video.url)}`,
    `thumbnail: ${JSON.stringify(video.thumbnail)}`,
    `readingTime: ${article.readingTime}`,
    `autoGenerated: true`,
    `featured: false`,
    `draft: false`,
    `tags:`,
    ...article.tags.map((t) => `  - ${JSON.stringify(t)}`),
    `highlights:`,
    ...article.highlights.map((h) => `  - ${JSON.stringify(h)}`),
    '---',
    '',
    article.markdown,
    '',
  ];
  return lines.join('\n');
}

function detectStore(url) {
  if (/meli\.la|mercadolivre\.com/i.test(url)) return { store: 'mercadolivre', storeLabel: 'Mercado Livre' };
  if (/link\.amazon|amzn\.to|amazon\.com|a\.co\//i.test(url)) return { store: 'amazon', storeLabel: 'Amazon' };
  if (/magazineluiza\.onelink\.me|magalu\.com/i.test(url)) return { store: 'magalu', storeLabel: 'Magazine Luiza' };
  if (/melhorplano\.net/i.test(url)) return { store: 'melhorplano', storeLabel: 'Melhor Plano' };
  if (/aliexpress\.com/i.test(url)) return { store: 'oferta', storeLabel: 'AliExpress' };
  return { store: 'oferta', storeLabel: 'Oferta Oficial' };
}

function classifyProductCategory(name, videoTitle, store) {
  const txt = `${name} ${videoTitle}`.toLowerCase();
  if (store === 'melhorplano' || /fibra|globoplay|plano de celular/i.test(txt)) return 'planos-e-servicos';
  if (/ar condicionado|ar-condicionado|btu|inverter|windfree|ecomaster|breeze|elgin|t-pro/i.test(txt)) return 'climatizacao';
  if (/tv box|tv stick|fire tv stick|roku|izy play|vivensis|century|aquário|dongle|projetor|bettdow|everycom|wanbo/i.test(txt)) return 'tv-box-e-projetores';
  if (/câmera|camera|icsee|yoosee|tapo|alexa|echo dot|fechadura/i.test(txt)) return 'casa-inteligente';
  if (/carlinkit|android auto|carplay|multimídia|automotiv/i.test(txt)) return 'automotivo';
  if (/smart tv|hisense|tcl p|tcl c|tcl s|qned|mini led|oled|m75h|s85h/i.test(txt)) return 'smart-tvs';
  return 'audio-tech-e-casa';
}

async function syncProductsFromVideo(video) {
  try {
    const raw = await fs.readFile(PRODUCTS_PATH, 'utf8');
    const catalog = JSON.parse(raw);
    const existingUrls = new Set((catalog.items || []).map((x) => x.url.trim()));

    const lines = (video.description || '').split('\n').map((l) => l.trim()).filter(Boolean);
    const extracted = [];
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      const urls = l.match(/https?:\/\/[^\s)]+/gi) || [];
      for (const rawUrl of urls) {
        const url = rawUrl.replace(/[.,;]+$/, '');
        if (!AFFILIATE_URL_RE.test(url) || existingUrls.has(url)) continue;
        let label = l
          .replace(/https?:\/\/[^\s)]+/gi, '')
          .replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s👉👇🔗📲📺❄️🚘🚀•\-:*]+/gu, '')
          .replace(/^Confira o (MENOR|MELHOR) PREÇO do\s+/i, '')
          .replace(/[:\-\s]+$/, '')
          .trim();
        if (label.length < 4 && i > 0 && !/https?:\/\//i.test(lines[i - 1])) {
          label = lines[i - 1]
            .replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s👉👇🔗📲📺❄️🚘🚀•\-:*]+/gu, '')
            .replace(/[:\-\s]+$/, '')
            .trim();
        }
        if (label.length < 4) label = video.title.slice(0, 68);
        existingUrls.add(url);
        extracted.push({ url, label: label.slice(0, 84) });
      }
    }

    if (extracted.length === 0) return 0;

    const newItems = [];
    for (const item of extracted) {
      const { store, storeLabel } = detectStore(item.url);
      const { image, price } = await fetchProductMeta(item.url);
      const category = classifyProductCategory(item.label, video.title, store);
      const cupom = item.label.match(/Cupom\s+([A-Z0-9]+)/i)?.[1];
      newItems.push({
        name: item.label,
        subtitle: `Indicado no vídeo: ${video.title.slice(0, 76)}${video.title.length > 76 ? '…' : ''}`,
        url: item.url,
        store,
        storeLabel,
        category,
        ...(cupom ? { badge: `Cupom ${cupom.toUpperCase()}` } : { badge: 'Novo' }),
        image: image || video.thumbnail || `https://i.ytimg.com/vi/${video.videoId}/maxresdefault.jpg`,
        imageFit: image ? 'contain' : 'cover',
        ...(price ? { price } : {}),
        videoId: video.videoId,
        videoTitle: video.title,
      });
    }

    catalog.items = [...newItems, ...(catalog.items || [])];
    catalog.updatedAt = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date());

    await fs.writeFile(PRODUCTS_PATH, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
    console.log(`✓ ${newItems.length} produto(s) adicionado(s) automaticamente em /produtos.`);
    await syncGuiaFromVideo(video, newItems);
    return newItems.length;
  } catch (err) {
    console.warn('Aviso ao sincronizar produtos:', err.message);
    return 0;
  }
}

function normalizeModelKey(category, name) {
  return `${category}|${String(name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\b(smart tv|tv|projetor|ar[\s-]?condicionado|inverter|camera|wi-fi|wifi|full hd|4k|uhd|btus|btu)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')}`;
}

async function syncGuiaFromVideo(video, newProductItems) {
  try {
    if (!GEMINI_API_KEY || !Array.isArray(newProductItems) || newProductItems.length === 0) return 0;

    const eligible = newProductItems.filter(
      (x) => (x.store === 'mercadolivre' || x.store === 'amazon') && x.url
    );
    if (eligible.length === 0) return 0;

    // Pré-filtro rápido para só chamar Gemini em vídeos das 6 categorias do /guia
    const joinedText = `${video.title} ${eligible.map((x) => x.name).join(' ')}`.toLowerCase();
    const looksRelevant =
      /(smart tv|tcl|hisense|qled|qned|mini ?led|oled|ar[- ]?condicionado|btu|inverter|windfree|ecomaster|projetor|bettdow|byintek|magcubic|thundeal|wanbo|epson|freestyle|tv box|tv stick|fire tv|roku|izy play|vivensis|aqu[aá]rio|c[aâ]mera|tapo|icsee|yoosee|intelbras|alexa|echo dot|carlinkit|android auto|carplay|dashcam|ddpai)/i.test(
        joinedText
      );
    if (!looksRelevant) return 0;

    const guiaRaw = await fs.readFile(GUIA_PATH, 'utf8');
    const guiaCatalog = JSON.parse(guiaRaw);
    const existingUrls = new Set((guiaCatalog.items || []).map((x) => x.url.trim().replace(/\/+$/, '')));

    const toClassify = eligible.filter((x) => !existingUrls.has(x.url.trim().replace(/\/+$/, '')));
    if (toClassify.length === 0) return 0;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
      GEMINI_API_KEY
    )}`;

    const prompt = `Classifique os links de afiliado abaixo extraídos de um vídeo do canal Aprendemos Juntos para o Guia de Compra interativo (/guia).

VÍDEO: ${video.title}
DESCRIÇÃO (trecho): ${(video.description || '').slice(0, 1800)}

PRODUTOS CANDIDATOS:
${JSON.stringify(
  toClassify.map((x) => ({ name: x.name, url: x.url, store: x.storeLabel, price: x.price || '' })),
  null,
  2
)}

REGRAS:
1. Inclua APENAS produtos claros que pertençam a uma destas 6 categorias:
   - "smart-tvs" -> specs: {"size": 55, "panel": "led"|"qled"|"qned"|"miniled"|"oled", "os": "google-tv"|"tizen"|"webos"|"vidaa", "hz": 60|120|144, "bright": "medium"|"high"|"very-high", "gaming": true|false}
   - "ar-condicionado" -> specs: {"btu": 9000|12000|18000|24000, "cycle": "frio"|"quente-frio", "economy": "good"|"high"|"max", "windfree": true|false, "wifi": true|false, "quiet": true|false}
   - "projetores" -> specs: {"tier": "entrada"|"intermediario"|"avancado", "ansi": 800, "googleTv": true|false, "portable": true|false, "ambient": "dark"|"dim"|"bright"}
   - "tv-box" -> specs: {"res": "hd"|"4k", "os": "google-tv"|"fire-tv"|"roku"|"android", "format": "stick"|"box", "apk": true|false}
   - "casa-inteligente" -> specs: {"kind": "externa"|"interna"|"solar"|"lampada"|"alexa", "noOutlet": true|false, "kit": 1|2, "reliability": "budget"|"good"|"pro"}
   - "automotivo" -> specs: {"kind": "sem-fio"|"streaming-box"|"dashcam"|"cabo", "apps": true|false}
2. Ignore cabos genéricos (exceto cabo Android Auto), telas de projeção, controles, tablets, celulares, antenas ou links genéricos sem modelo claro. Se nenhum produto se encaixar, retorne {"items": []}.
3. Mantenha a URL EXATAMENTE igual à recebida. Não invente URLs.
4. Retorne JSON puro no formato:
{"items": [{"url": "...", "category": "...", "name": "Nome limpo e completo do produto", "brand": "Marca", "highlight": "Frase curta de destaque (máx. 95 caracteres)", "specs": {...}}]}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.15, responseMimeType: 'application/json' },
      }),
    });

    if (!res.ok) return 0;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return 0;

    const parsed = JSON.parse(rawText);
    const aiItems = Array.isArray(parsed?.items) ? parsed.items : [];
    if (aiItems.length === 0) return 0;

    const byUrl = new Map(toClassify.map((x) => [x.url.trim().replace(/\/+$/, ''), x]));
    const existingByKey = new Map(
      (guiaCatalog.items || []).map((x) => [normalizeModelKey(x.category, x.name), x])
    );

    let added = 0;
    let upgraded = 0;

    for (const ai of aiItems) {
      const cleanUrl = String(ai.url || '').trim().replace(/\/+$/, '');
      const src = byUrl.get(cleanUrl);
      if (!src || !GUIA_CATEGORIES.includes(ai.category) || !ai.name || !ai.specs) continue;

      const modelKey = normalizeModelKey(ai.category, ai.name);
      const existing = existingByKey.get(modelKey);

      if (existing) {
        // Atualiza modelo já existente com o link mais recente do novo vídeo
        existing.url = src.url;
        existing.store = src.store;
        existing.storeLabel = src.storeLabel;
        if (src.price) {
          existing.price = src.price;
          existing.priceNum = parseBRL(src.price);
        }
        if (src.image && src.imageFit === 'contain') {
          existing.image = src.image;
          existing.imageFit = 'contain';
        }
        existing.videoId = video.videoId;
        existing.videoTitle = video.title;
        existing.pub = new Date(video.published || Date.now()).toISOString();
        existing.inStock = true;
        existing.missStreak = 0;
        upgraded++;
      } else {
        const entry = {
          id: `${ai.category}-${Date.now().toString(36)}-${added + 1}`,
          category: ai.category,
          name: String(ai.name).trim().slice(0, 96),
          brand: String(ai.brand || 'Destaque').trim().slice(0, 32),
          highlight: String(ai.highlight || `Recomendado no vídeo: ${video.title}`).trim().slice(0, 110),
          url: src.url,
          store: src.store,
          storeLabel: src.storeLabel,
          price: src.price || '',
          priceNum: parseBRL(src.price),
          image: src.image || video.thumbnail || `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`,
          imageFit: src.imageFit === 'contain' ? 'contain' : 'cover',
          videoId: video.videoId,
          videoTitle: video.title,
          views: 0,
          pub: new Date(video.published || Date.now()).toISOString(),
          inStock: true,
          missStreak: 0,
          specs: ai.specs,
        };
        guiaCatalog.items.push(entry);
        existingByKey.set(modelKey, entry);
        added++;
      }
    }

    if (added > 0 || upgraded > 0) {
      guiaCatalog.updatedAt = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date());
      await fs.writeFile(GUIA_PATH, JSON.stringify(guiaCatalog, null, 2) + '\n', 'utf8');
      console.log(`✓ Guia de Compra atualizado: +${added} novo(s), ${upgraded} link(s) atualizado(s).`);
    }

    return added + upgraded;
  } catch (err) {
    console.warn('Aviso ao sincronizar /guia:', err.message);
    return 0;
  }
}

async function main() {
  const existingIds = await getExistingYoutubeIds();
  let candidates = [];

  if (SINGLE_VIDEO_INPUT) {
    const videoId = extractVideoId(SINGLE_VIDEO_INPUT);
    if (!videoId) {
      throw new Error(`URL ou ID do YouTube inválido: ${SINGLE_VIDEO_INPUT}`);
    }
    const meta = await fetchVideoMetadataAndTranscript(videoId);
    let fallbackTitle = meta.title;
    if (!fallbackTitle) {
      try {
        const oe = await fetch(
          `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
        );
        if (oe.ok) {
          const oeJson = await oe.json();
          fallbackTitle = oeJson?.title || '';
        }
      } catch {
        // ignora erro de oEmbed
      }
    }
    if (!fallbackTitle && !meta.description && !meta.transcript) {
      throw new Error(
        `Não foi possível ler título/descrição do vídeo ${videoId} no YouTube (bloqueio temporário de IP do runner). Abortando para não publicar artigo genérico.`
      );
    }
    candidates = [
      {
        videoId,
        title: fallbackTitle || `Vídeo ${videoId}`,
        description: meta.description || '',
        published: meta.publishDate || new Date().toISOString(),
        thumbnail: await resolveBestThumbnail(videoId),
        url: `https://www.youtube.com/watch?v=${videoId}`,
        prefetchedMeta: meta,
      },
    ];
  } else {
    const channelId = await resolveChannelId();
    console.log(`Canal identificado: ${YOUTUBE_HANDLE} (${channelId})`);
    candidates = await fetchRssVideos(channelId);
    if (candidates === null) {
      console.log('Encerrando ciclo sem erro devido a instabilidade temporária do YouTube.');
      return;
    }
    console.log(`Vídeos encontrados no feed RSS: ${candidates.length}`);
  }

  let createdCount = 0;

  for (const video of candidates) {
    if (createdCount >= MAX_NEW_VIDEOS) break;
    if (existingIds.has(video.videoId)) {
      continue;
    }

    if (!INCLUDE_SHORTS && !SINGLE_VIDEO_INPUT) {
      const short = await isShortVideo(video.videoId);
      if (short) {
        console.log(`Ignorando Short: ${video.title} (${video.videoId})`);
        continue;
      }
    }

    const meta = video.prefetchedMeta || (await fetchVideoMetadataAndTranscript(video.videoId));
    if (!INCLUDE_SHORTS && !SINGLE_VIDEO_INPUT && meta.lengthSeconds > 0 && meta.lengthSeconds <= 62) {
      console.log(`Ignorando vídeo curto (${meta.lengthSeconds}s): ${video.title}`);
      continue;
    }

    const publishedTime = new Date(video.published).getTime();
    const ageMinutes = (Date.now() - publishedTime) / 60000;

    if (!meta.transcript && !SINGLE_VIDEO_INPUT && ageMinutes < MIN_AGE_MINUTES_WITHOUT_CAPTIONS) {
      console.log(
        `Aguardando legendas do YouTube para "${video.title}" (publicado há ${Math.round(
          ageMinutes
        )} min). Tentaremos no próximo ciclo.`
      );
      continue;
    }

    const bestThumb = await resolveBestThumbnail(video.videoId);
    const enrichedVideo = {
      ...video,
      title: meta.title || video.title,
      description: meta.description || video.description,
      thumbnail: bestThumb,
    };

    console.log(`Gerando artigo para: ${enrichedVideo.title} (${video.videoId})...`);
    const article = await generateArticleWithGemini(enrichedVideo, meta.transcript);

    const baseSlug = slugify(article.title) || `video-${video.videoId.toLowerCase()}`;
    let fileName = `${baseSlug}.md`;
    let filePath = path.join(ARTICLES_DIR, fileName);
    try {
      await fs.access(filePath);
      fileName = `${baseSlug}-${video.videoId.slice(0, 4).toLowerCase()}.md`;
      filePath = path.join(ARTICLES_DIR, fileName);
    } catch {
      // Arquivo ainda não existe, tudo certo
    }

    const content = buildMarkdownFile(article, enrichedVideo);
    await fs.writeFile(filePath, content, 'utf8');
    await syncProductsFromVideo(enrichedVideo);
    existingIds.add(video.videoId);
    createdCount++;
    console.log(`✓ Artigo publicado em src/content/artigos/${fileName}`);
  }

  console.log(`Sincronização finalizada. Novos artigos criados: ${createdCount}`);
}

main().catch((err) => {
  console.error('Erro na sincronização:', err);
  process.exit(1);
});
