#!/usr/bin/env node
/**
 * Atualização diária automática dos preços vigentes em src/data/produtos.json
 * (Mercado Livre & Amazon — preserva preços existentes caso alguma loja dê timeout temporário)
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/produtos.json');
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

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
    if (!res.ok) return { image, price };

    const finalUrl = res.url;
    const html = await res.text();

    if (finalUrl.includes('amazon.com.br')) {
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
    } else if (finalUrl.includes('mercadolivre.com.br') && !finalUrl.includes('/lists')) {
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
    }
  } catch {
    // Mantém dados existentes em caso de falha temporária de rede
  }
  return { image, price };
}

async function main() {
  const raw = await fs.readFile(PRODUCTS_PATH, 'utf8');
  const catalog = JSON.parse(raw);
  let updatedPrices = 0;

  for (let i = 0; i < catalog.items.length; i += 6) {
    const slice = catalog.items.slice(i, i + 6);
    await Promise.all(
      slice.map(async (item) => {
        if (item.store !== 'mercadolivre' && item.store !== 'amazon') return;
        const { image, price } = await fetchProductMeta(item.url);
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

  catalog.updatedAt = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date());

  await fs.writeFile(PRODUCTS_PATH, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
  console.log(`Preços verificados em ${catalog.items.length} produtos. Alterações detectadas: ${updatedPrices}.`);
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('update-prices.mjs')) {
  main().catch((err) => {
    console.error('Erro ao atualizar preços:', err);
    process.exit(1);
  });
}
