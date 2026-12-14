import { supabase } from '@/lib/supabase'

/**
 * Importação da tabela de serviços e preços (foto ou CSV).
 *
 * Foto: o painel reduz a imagem no navegador e manda para o n8n
 * (webhook importar-tabela-servicos), que chama o Gemini e devolve a lista.
 * CSV: lido aqui mesmo, sem passar pelo n8n.
 * Nos dois casos nada é gravado até o usuário revisar e clicar em Salvar.
 */

const IMPORTAR_FOTO_URL = 'https://n8n.wsantos.online/webhook/importar-tabela-servicos'

/** Lado maior da foto enviada. Suficiente para ler a tabela e deixa o envio leve. */
const LADO_MAXIMO_PX = 1600

export interface ServicoImportado {
  nome: string
  preco: number | null
  duracao_minutos: number | null
  descricao: string | null
  categoria?: string | null
  a_partir_de?: boolean
  confianca?: 'alta' | 'baixa'
}

export interface ResultadoFoto {
  servicos: ServicoImportado[]
  aviso: string | null
}

async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function lerComoDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

function carregarImagem(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('imagem'))
    img.src = src
  })
}

/**
 * Reduz a foto para no máximo LADO_MAXIMO_PX e converte para JPEG.
 * Se o navegador não conseguir abrir o formato (ex.: HEIC no Windows),
 * manda o arquivo original e deixa o Gemini ler.
 */
export async function prepararFoto(file: File): Promise<{ base64: string; mime: string }> {
  const original = await lerComoDataUrl(file)
  try {
    const img = await carregarImagem(original)
    const escala = Math.min(1, LADO_MAXIMO_PX / Math.max(img.naturalWidth, img.naturalHeight))
    const w = Math.round(img.naturalWidth * escala)
    const h = Math.round(img.naturalHeight * escala)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('canvas')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(img, 0, 0, w, h)
    const jpeg = canvas.toDataURL('image/jpeg', 0.85)
    return { base64: jpeg.split(',')[1], mime: 'image/jpeg' }
  } catch {
    const [cabecalho, dados] = original.split(',')
    const mime = /data:([^;]+)/.exec(cabecalho)?.[1] || file.type || 'image/jpeg'
    return { base64: dados, mime }
  }
}

export async function lerTabelaPorFoto(file: File, instanceId: string): Promise<ResultadoFoto> {
  const { base64, mime } = await prepararFoto(file)
  let res: Response
  try {
    res = await fetch(IMPORTAR_FOTO_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
      body: JSON.stringify({ instance_id: instanceId, imagem_base64: base64, mime_type: mime }),
    })
  } catch {
    throw new Error('Não foi possível enviar a foto. Confira sua internet e tente de novo.')
  }
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.ok) {
    throw new Error(data?.erro || 'Não consegui ler a tabela nessa foto. Tente de novo em instantes.')
  }
  return { servicos: data.servicos ?? [], aviso: data.aviso ?? null }
}

/* ----------------------------- CSV ----------------------------- */

/** "R$ 1.200,50" → 1200.5 · "45.9" → 45.9 · "" → null */
export function parsePreco(valor: string | number | null | undefined): number | null {
  if (valor == null) return null
  if (typeof valor === 'number') return isFinite(valor) ? valor : null
  let s = valor.replace(/[^\d,.-]/g, '')
  if (!s) return null
  if (s.includes(',')) {
    // formato brasileiro: ponto é milhar, vírgula é decimal
    s = s.replace(/\./g, '').replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    // "1.200" sem centavos
    s = s.replace(/\./g, '')
  }
  const n = Number(s)
  return isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null
}

/** "90" · "90 min" · "1h30" · "1:30" · "2h" → minutos */
export function parseDuracao(valor: string | number | null | undefined): number | null {
  if (valor == null) return null
  if (typeof valor === 'number') return valor > 0 ? Math.round(valor) : null
  const s = valor.trim().toLowerCase()
  if (!s) return null
  const hm = /^(\d+)\s*(?:h|:)\s*(\d{1,2})?/.exec(s)
  if (hm) return Number(hm[1]) * 60 + Number(hm[2] ?? 0) || null
  const n = parseInt(s, 10)
  return n > 0 ? n : null
}

/** Divide uma linha CSV respeitando aspas. */
function dividirLinha(linha: string, sep: string): string[] {
  const campos: string[] = []
  let atual = ''
  let aspas = false
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i]
    if (aspas) {
      if (c === '"' && linha[i + 1] === '"') {
        atual += '"'
        i++
      } else if (c === '"') aspas = false
      else atual += c
    } else if (c === '"') aspas = true
    else if (c === sep) {
      campos.push(atual)
      atual = ''
    } else atual += c
  }
  campos.push(atual)
  return campos.map((x) => x.trim())
}

function normalizarCabecalho(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z]/g, '')
}

const COLUNAS: Record<string, keyof ServicoImportado> = {
  nome: 'nome',
  servico: 'nome',
  servicos: 'nome',
  preco: 'preco',
  valor: 'preco',
  precors: 'preco',
  valorrs: 'preco',
  duracao: 'duracao_minutos',
  duracaomin: 'duracao_minutos',
  duracaominutos: 'duracao_minutos',
  tempo: 'duracao_minutos',
  minutos: 'duracao_minutos',
  descricao: 'descricao',
  observacao: 'descricao',
}

export function lerCsv(texto: string): ServicoImportado[] {
  const linhas = texto
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim())
  if (linhas.length < 2) throw new Error('O arquivo está vazio ou só tem o cabeçalho.')

  // Excel em português salva com ";" — detecta pelo cabeçalho
  const sep = (linhas[0].match(/;/g)?.length ?? 0) >= (linhas[0].match(/,/g)?.length ?? 0) ? ';' : ','
  const cabecalho = dividirLinha(linhas[0], sep).map((c) => COLUNAS[normalizarCabecalho(c)])
  if (!cabecalho.includes('nome')) {
    throw new Error('Não achei a coluna "servico" no arquivo. Use o modelo para conferir o formato.')
  }

  const servicos: ServicoImportado[] = []
  for (const linha of linhas.slice(1)) {
    const campos = dividirLinha(linha, sep)
    const bruto: Partial<Record<keyof ServicoImportado, string>> = {}
    cabecalho.forEach((col, i) => {
      if (col) bruto[col] = campos[i] ?? ''
    })
    const nome = (bruto.nome ?? '').trim()
    if (!nome) continue
    const preco = parsePreco(bruto.preco)
    servicos.push({
      nome,
      preco,
      duracao_minutos: parseDuracao(bruto.duracao_minutos),
      descricao: bruto.descricao?.trim() || null,
      confianca: preco === null ? 'baixa' : 'alta',
    })
  }
  if (!servicos.length) throw new Error('Nenhum serviço encontrado no arquivo.')
  return servicos
}

/** Nome comparável para achar serviços já cadastrados ("Corte Feminino" = "corte  feminino"). */
export function chaveNome(nome: string): string {
  return nome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
