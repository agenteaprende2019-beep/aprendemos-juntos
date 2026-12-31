#!/usr/bin/env node
/**
 * Atualização diária automática dos preços vigentes em src/data/produtos.json
 * (Mercado Livre & Amazon — preserva preços existentes caso alguma loja dê timeout temporário)
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/produtos.json');
const GUIA_PATH = path.resolve(process.cwd(), 'src/data/guia-produtos.json');
const CHANNEL_STATS_PATH = path.resolve(process.cwd(), 'src/data/channel-stats.json');
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export function parseBRL(str) {
  if (!str) return null;
  const cleaned = String(str).replace(/[^0-9.,]/g, '');
  if (!cleaned) return null;
  const normalized = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned.replace(/\./g, '');
  const n = parseFloat(normalized);
  return Number.isFinite(n) ? n : null;
}

function formatBRL(num) {
  if (!Number.isFinite(num) || num <= 10 || num > 50000) return '';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  })
    .format(num)
    .replace(/\u00a0/g, ' ');
}

export async function fetchProductMeta(url) {
  let image = '';
  let price = '';
  let availability = 'unknown';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': UA,
        'Accept-Language': 'pt-BR,pt;q=0.9',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    clearTimeout(timer);
    if (res.status === 404 || res.status === 410) {
      return { image, price, availability: 'unavailable' };
    }
    if (!res.ok) return { image, price, availability: 'unknown' };

    const finalUrl = res.url;
    const html = await res.text();
    const lowHtml = html.toLowerCase();

    if (finalUrl.includes('amazon.com.br')) {
      if (
        lowHtml.includes('validatecaptcha') ||
        lowHtml.includes('robot check') ||
        lowHtml.includes('api-services-support@amazon.com')
      ) {
        return { image, price, availability: 'unknown' };
      }

      image =
        html.match(/"hiRes":"(https:\/\/m\.media-amazon\.com\/images\/I\/[^"]+)"/)?.[1] ||
        html.match(/data-old-hires="(https:\/\/m\.media-amazon\.com\/images\/I\/[^"]+)"/)?.[1] ||
        html.match(/id="landingImage"[^>]+src="(https:\/\/m\.media-amazon\.com\/images\/I\/[^"]+)"/)?.[1] ||
        '';
      const pAmt =
        html.match(/"priceAmount":\s*([0-9]+(?:\.[0-9]+)?)/)?.[1] ||
        html.match(/class="a-offscreen">R\$&nbsp;([0-9.]+,[0-9]{2})</)?.[1] ||
        '';
      if (pAmt) {
        const num = pAmt.includes(',')
          ? parseFloat(pAmt.replace(/\./g, '').replace(',', '.'))
          : parseFloat(pAmt);
        price = formatBRL(num);
      }

      const availBlock = (html.match(/id="availability"[\s\S]{0,600}/i)?.[0] || '').toLowerCase();
      if (price) {
        availability = 'available';
      } else if (
        availBlock.includes('não disponível') ||
        availBlock.includes('atualmente indisponível') ||
        availBlock.includes('temporariamente fora de estoque') ||
        availBlock.includes('currently unavailable')
      ) {
        availability = 'unavailable';
      } else if (availBlock.includes('em estoque') || availBlock.includes('somente ')) {
        availability = 'available';
      }
    } else if (finalUrl.includes('mercadolivre.com.br') || finalUrl.includes('mercadolibre.com')) {
      const parsedFinal = new URL(finalUrl);
      const pathname = parsedFinal.pathname || '/';

      if (
        finalUrl.includes('accounts.mercadolivre') ||
        pathname.includes('/login') ||
        lowHtml.includes('suspicious-traffic')
      ) {
        return { image, price, availability: 'unknown' };
      }

      if (pathname === '/') {
        return { image, price, availability: 'unavailable' };
      }

      const ogImg =
        html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
        html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1] ||
        '';
      if (ogImg && ogImg.includes('mlstatic.com') && !ogImg.includes('{sanitized_title}')) {
        image = ogImg;
      }
      const curBlock =
        html.match(
          /class="poly-price__current"[\s\S]{0,600}?andes-money-amount__fraction[^>]*>([0-9.]+)<(?:[\s\S]{0,200}?andes-money-amount__cents[^>]*>([0-9]{2})<)?/
        ) ||
        html.match(/"price":\{"value":([0-9]+(?:\.[0-9]+)?),"currency":"BRL"/) ||
        html.match(/"current_price":\{"value":([0-9]+(?:\.[0-9]+)?)/);

      if (curBlock) {
        const whole = curBlock[1].replace(/\./g, '');
        const cents = curBlock[2] ? `.${curBlock[2]}` : '';
        const num =
          curBlock[1].includes('.') && !curBlock[2] && curBlock[1].split('.')[1]?.length !== 3
            ? parseFloat(curBlock[1])
            : parseFloat(whole + cents);
        price = formatBRL(num);
      }

      if (price) {
        availability = 'available';
      } else if (
        lowHtml.includes('anúncio pausado') ||
        lowHtml.includes('publicação pausada') ||
        lowHtml.includes('anúncio finalizado') ||
        lowHtml.includes('este produto não está mais disponível') ||
        lowHtml.includes('sem estoque disponível')
      ) {
        availability = 'unavailable';
      }
    }
  } catch {
    // Mantém dados existentes em caso de falha temporária de rede
  }
  return { image, price, availability };
}

async function main() {
  const raw = await fs.readFile(PRODUCTS_PATH, 'utf8');
  const catalog = JSON.parse(raw);
  const metaCache = new Map();
  let updatedPrices = 0;

  async function getCachedMeta(url) {
    if (metaCache.has(url)) return metaCache.get(url);
    const meta = await fetchProductMeta(url);
    metaCache.set(url, meta);
    return meta;
  }

  for (let i = 0; i < catalog.items.length; i += 6) {
    const slice = catalog.items.slice(i, i + 6);
    await Promise.all(
      slice.map(async (item) => {
        if (item.store !== 'mercadolivre' && item.store !== 'amazon') return;
        const { image, price } = await getCachedMeta(item.url);
        if (price && price !== item.price) {
          item.price = price;
          updatedPrices++;
        }
        if (image && (!item.image || item.imageFit === 'cover')) {
          item.image = image;
          item.imageFit = 'contain';
        }
      })
    );
  }

  const todayBR = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date());

  catalog.updatedAt = todayBR;

  await fs.writeFile(PRODUCTS_PATH, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
  console.log(`Preços verificados em ${catalog.items.length} produtos. Alterações detectadas: ${updatedPrices}.`);

  // Atualiza também os preços e estoque (regra de 2 dias) do Recomendador Interativo (/guia)
  try {
    const guiaRaw = await fs.readFile(GUIA_PATH, 'utf8');
    const guiaCatalog = JSON.parse(guiaRaw);
    let updatedGuia = 0;
    let pausedGuia = 0;
    let restoredGuia = 0;

    for (let i = 0; i < guiaCatalog.items.length; i += 6) {
      const slice = guiaCatalog.items.slice(i, i + 6);
      await Promise.all(
        slice.map(async (item) => {
          if (item.store !== 'mercadolivre' && item.store !== 'amazon') return;
          const { image, price, availability } = await getCachedMeta(item.url);

          if (price && price !== item.price) {
            item.price = price;
            item.priceNum = parseBRL(price);
            updatedGuia++;
          }
          if (image && (!item.image || item.imageFit === 'cover')) {
            item.image = image;
            item.imageFit = 'contain';
          }

          if (availability === 'available' || price) {
            if (item.inStock === false) restoredGuia++;
            item.missStreak = 0;
            item.inStock = true;
          } else if (availability === 'unavailable') {
            item.missStreak = (item.missStreak || 0) + 1;
            if (item.missStreak >= 2 && item.inStock !== false) {
              item.inStock = false;
              pausedGuia++;
            }
          }
          // Se availability === 'unknown' (CAPTCHA/timeout/erro temporário), preserva estado atual!
        })
      );
    }

      // Proteção contra bloqueio em massa de IP de nuvem: nunca pausar se afetar >30% do catálogo
      if (pausedGuia > Math.ceil(guiaCatalog.items.length * 0.3)) {
        for (const item of guiaCatalog.items) {
          item.inStock = true;
          item.missStreak = 0;
        }
        pausedGuia = 0;
        console.warn('Aviso: muitos itens indisponíveis de uma vez (provável bloqueio temporário de IP). Status preservado.');
      }

      guiaCatalog.updatedAt = todayBR;
    await fs.writeFile(GUIA_PATH, JSON.stringify(guiaCatalog, null, 2) + '\n', 'utf8');
    console.log(
      `Guia de Compra: ${guiaCatalog.items.length} itens verificados. Preços: ${updatedGuia} | Pausados (2 dias sem estoque): ${pausedGuia} | Reativados: ${restoredGuia}.`
    );
  } catch {
    // guia-produtos.json opcional
  }

  // Atualiza automaticamente inscritos e views totais do canal @Aprendemos.Juntos
  try {
    const res = await fetch('https://www.youtube.com/@Aprendemos.Juntos/about', {
      headers: { 'User-Agent': UA, 'Accept-Language': 'pt-BR,pt;q=0.9' },
    });
    if (res.ok) {
      const html = await res.text();
      const subsRaw =
        html.match(/"subscriberCountText":\{"simpleText":"([^"]+)"/)?.[1] ||
        html.match(/"subscriberCountText":"([^"]+)"/)?.[1] ||
        '';
      const viewsRawStr =
        html.match(/"viewCountText":"([^"]+)"/)?.[1] ||
        html.match(/"viewCountText":\{"simpleText":"([^"]+)"/)?.[1] ||
        '';

      const subscribersText = subsRaw.replace(/\u00a0/g, ' ').trim();
      const viewsDigits = viewsRawStr.replace(/\D/g, '');
      const viewsNum = viewsDigits ? parseInt(viewsDigits, 10) : 0;

      if (subscribersText && viewsNum > 1000000) {
        const viewsMillions = (viewsNum / 1_000_000).toFixed(1).replace('.', ',');
        const stats = {
          subscribersText,
          viewsText: `${viewsMillions}M views totais`,
          viewsRaw: viewsNum,
          updatedAt: todayBR,
        };
        await fs.writeFile(CHANNEL_STATS_PATH, JSON.stringify(stats, null, 2) + '\n', 'utf8');
        console.log(`Stats do canal atualizados: ${stats.subscribersText} • ${stats.viewsText}`);
      }
    }
  } catch {
    // preserva stats atuais em caso de falha temporária
  }
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('update-prices.mjs')) {
  main().catch((err) => {
    console.error('Erro ao atualizar preços:', err);
    process.exit(1);
  });
}
