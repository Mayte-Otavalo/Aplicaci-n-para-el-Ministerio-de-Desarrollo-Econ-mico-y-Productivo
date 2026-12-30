// Generador 100% gratuito ($0 USD) de tarjetas promocionales con Código QR
// mediante HTML5 Canvas API (Semana 5 — Paso 5.2)

function drawRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawWrappedText(ctx, text, centerX, startY, maxWidth, lineHeight, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return startY;

  const lines = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const testLine = `${currentLine} ${words[i]}`;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      lines.push(currentLine);
      currentLine = words[i];
      if (lines.length === maxLines - 1) {
        const remaining = words.slice(i).join(' ');
        currentLine = remaining;
        break;
      }
    }
  }
  lines.push(currentLine);

  const clamped = lines.slice(0, maxLines).map((line, idx) => {
    if (idx === maxLines - 1 && ctx.measureText(line).width > maxWidth) {
      let trimmed = line;
      while (trimmed.length > 4 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
        trimmed = trimmed.slice(0, -1);
      }
      return `${trimmed}...`;
    }
    return line;
  });

  clamped.forEach((line, idx) => {
    ctx.fillText(line, centerX, startY + idx * lineHeight);
  });

  return startY + clamped.length * lineHeight;
}

function drawArtisanEmblem(ctx, cx, cy, radius) {
  ctx.save();
  drawRoundedRect(ctx, cx - radius, cy - radius, radius * 2, radius * 2, radius * 0.45);
  ctx.fillStyle = 'rgba(250, 246, 240, 0.14)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(250, 246, 240, 0.28)';
  ctx.stroke();

  // Tallo central
  ctx.beginPath();
  ctx.moveTo(cx, cy + radius * 0.42);
  ctx.lineTo(cx, cy - radius * 0.24);
  ctx.strokeStyle = '#FAF6F0';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Hoja derecha dorada
  ctx.beginPath();
  ctx.moveTo(cx, cy - radius * 0.14);
  ctx.quadraticCurveTo(cx + radius * 0.12, cy - radius * 0.54, cx + radius * 0.46, cy - radius * 0.46);
  ctx.quadraticCurveTo(cx + radius * 0.4, cy - radius * 0.12, cx, cy - radius * 0.14);
  ctx.fillStyle = '#D49424';
  ctx.fill();

  // Hoja izquierda lino
  ctx.beginPath();
  ctx.moveTo(cx, cy + radius * 0.08);
  ctx.quadraticCurveTo(cx - radius * 0.12, cy - radius * 0.3, cx - radius * 0.46, cy - radius * 0.24);
  ctx.quadraticCurveTo(cx - radius * 0.4, cy + radius * 0.1, cx, cy + radius * 0.08);
  ctx.fillStyle = '#FAF6F0';
  ctx.fill();

  // Punto terracota inferior
  ctx.beginPath();
  ctx.arc(cx, cy + radius * 0.45, radius * 0.11, 0, Math.PI * 2);
  ctx.fillStyle = '#C2592B';
  ctx.fill();
  ctx.restore();
}

/**
 * Renderiza una tarjeta visual lista para compartir por WhatsApp o imprimir
 * en mostrador utilizando HTML5 Canvas nativo.
 *
 * @param {HTMLCanvasElement} qrSourceCanvas - Canvas generado por qrcode.react (alta resolución)
 * @param {Object} options
 * @param {Object} options.organization - Perfil de la organización
 * @param {string} options.publicUrl - URL pública del catálogo
 * @param {'whatsapp'|'mostrador'} options.format - Formato visual de la tarjeta
 * @returns {string} Data URL PNG de alta calidad
 */
export function renderQrShareCardDataUrl(
  qrSourceCanvas,
  { organization, publicUrl, format = 'whatsapp' }
) {
  if (!qrSourceCanvas) return '';

  const isSquare = format === 'mostrador';
  const width = isSquare ? 1200 : 1080;
  const height = isSquare ? 1200 : 1350;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const orgName = organization?.nombre || 'Finca Villa Bonita';
  const orgSubtitle =
    organization?.subtitulo || 'Productos Artesanales de Origen Local';
  const backingEntity =
    organization?.entidadRespaldo ||
    'Ministerio de Desarrollo Económico y Productivo';
  const phone = organization?.telefonoContacto || '';
  const schedule = organization?.horarioAtencion || '';

  // 1. Fondo Lino Natural (#FAF6F0) con textura sutil artesanal
  ctx.fillStyle = '#FAF6F0';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(38, 28, 21, 0.035)';
  for (let gx = 24; gx < width; gx += 28) {
    for (let gy = 24; gy < height; gy += 28) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  // Marco exterior elegante
  drawRoundedRect(ctx, 28, 28, width - 56, height - 56, 44);
  ctx.strokeStyle = '#E6DACB';
  ctx.lineWidth = 4;
  ctx.stroke();

  // 2. Cabecera Verde Bosque Artesanal (#1E4635)
  const headerHeight = isSquare ? 290 : 340;
  ctx.save();
  drawRoundedRect(ctx, 44, 44, width - 88, headerHeight, 36);
  ctx.fillStyle = '#1E4635';
  ctx.fill();
  ctx.clip();

  // Detalle decorativo sutil en la cabecera
  ctx.beginPath();
  ctx.arc(width - 110, 80, 170, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(212, 148, 36, 0.14)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(120, headerHeight + 40, 160, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(194, 89, 43, 0.16)';
  ctx.fill();
  ctx.restore();

  // Emblema artesanal
  drawArtisanEmblem(ctx, width / 2, isSquare ? 112 : 122, isSquare ? 34 : 38);

  // Nombre de la organización
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${isSquare ? 52 : 58}px Georgia, "Fraunces", serif`;
  drawWrappedText(
    ctx,
    orgName,
    width / 2,
    isSquare ? 190 : 210,
    width - 180,
    isSquare ? 58 : 64,
    1
  );

  // Subtítulo
  ctx.fillStyle = '#FDF5E3';
  ctx.font = `700 ${isSquare ? 21 : 23}px "Plus Jakarta Sans", system-ui, sans-serif`;
  drawWrappedText(
    ctx,
    orgSubtitle.toUpperCase(),
    width / 2,
    isSquare ? 245 : 272,
    width - 200,
    30,
    1
  );

  // Entidad de respaldo (pill)
  const pillY = isSquare ? 290 : 322;
  ctx.font = `600 ${isSquare ? 18 : 19}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const entityLabel = `Piloto • ${backingEntity}`;
  const pillTextWidth = Math.min(width - 200, ctx.measureText(entityLabel).width + 44);
  drawRoundedRect(ctx, width / 2 - pillTextWidth / 2, pillY - 19, pillTextWidth, 38, 19);
  ctx.fillStyle = '#C2592B';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  drawWrappedText(ctx, entityLabel, width / 2, pillY + 1, pillTextWidth - 28, 22, 1);

  // 3. Tarjeta blanca central con el Código QR en alta resolución
  const qrSize = isSquare ? 450 : 520;
  const qrPadding = 34;
  const cardSize = qrSize + qrPadding * 2;
  const cardX = (width - cardSize) / 2;
  const cardY = isSquare ? 356 : 418;

  // Sombra suave
  ctx.save();
  ctx.shadowColor = 'rgba(38, 28, 21, 0.12)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  drawRoundedRect(ctx, cardX, cardY, cardSize, cardSize, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, cardX, cardY, cardSize, cardSize, 36);
  ctx.strokeStyle = '#E6DACB';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Dibujar QR sin suavizado borroso
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    qrSourceCanvas,
    cardX + qrPadding,
    cardY + qrPadding,
    qrSize,
    qrSize
  );
  ctx.restore();

  // 4. Llamado a la acción debajo del QR
  const ctaY = cardY + cardSize + (isSquare ? 52 : 66);
  ctx.fillStyle = '#261C15';
  ctx.font = `700 ${isSquare ? 34 : 38}px Georgia, "Fraunces", serif`;
  ctx.fillText('Escanea y haz tu pedido artesanal', width / 2, ctaY);

  ctx.fillStyle = '#6B5B4E';
  ctx.font = `600 ${isSquare ? 21 : 23}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(
    'Sin instalar apps  •  Sin pagos en línea  •  Coordinación directa',
    width / 2,
    ctaY + (isSquare ? 42 : 48)
  );

  // 5. Franja inferior con enlace y contacto
  const footerHeight = isSquare ? 132 : 156;
  const footerY = height - 44 - footerHeight;
  drawRoundedRect(ctx, 64, footerY, width - 128, footerHeight, 26);
  ctx.fillStyle = '#F3ECE1';
  ctx.fill();
  ctx.strokeStyle = '#E6DACB';
  ctx.lineWidth = 2;
  ctx.stroke();

  const cleanUrl = String(publicUrl || '').replace(/^https?:\/\//, '');
  ctx.fillStyle = '#1E4635';
  ctx.font = `700 ${isSquare ? 22 : 24}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  drawWrappedText(
    ctx,
    cleanUrl,
    width / 2,
    footerY + (isSquare ? 46 : 52),
    width - 190,
    28,
    1
  );

  const contactParts = [
    phone ? `WhatsApp / Tel: ${phone}` : '',
    schedule ? schedule : '',
  ].filter(Boolean);

  if (contactParts.length > 0) {
    ctx.fillStyle = '#6B5B4E';
    ctx.font = `600 ${isSquare ? 19 : 21}px "Plus Jakarta Sans", system-ui, sans-serif`;
    drawWrappedText(
      ctx,
      contactParts.join('  •  '),
      width / 2,
      footerY + (isSquare ? 92 : 106),
      width - 190,
      26,
      1
    );
  }

  return canvas.toDataURL('image/png');
}

/**
 * Descarga un archivo a partir de una Data URL o Blob URL
 */
export function triggerBrowserDownload(href, filename) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
