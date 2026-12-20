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

const ARTICLES_DIR = path.resolve(process.cwd(), 'src/content/artigos');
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
  const res = await fetch(feedUrl, {
    headers: { 'User-Agent': USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`Falha ao buscar feed RSS (${feedUrl}): HTTP ${res.status}`);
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
4. Links de produtos/ofertas: se a descrição do vídeo trouxer links de compra/afiliados de produtos citados (ex.: Mercado Livre, Amazon, Melhor Plano), inclua uma seção curta "## Onde encontrar os produtos citados" com os links exatos fornecidos na descrição (sem inventar ou alterar nenhuma URL).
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

async function main() {
  const existingIds = await getExistingYoutubeIds();
  let candidates = [];

  if (SINGLE_VIDEO_INPUT) {
    const videoId = extractVideoId(SINGLE_VIDEO_INPUT);
    if (!videoId) {
      throw new Error(`URL ou ID do YouTube inválido: ${SINGLE_VIDEO_INPUT}`);
    }
    const meta = await fetchVideoMetadataAndTranscript(videoId);
    candidates = [
      {
        videoId,
        title: meta.title || `Vídeo ${videoId}`,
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
