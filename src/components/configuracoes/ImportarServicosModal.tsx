import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Camera, Download, FileSpreadsheet, Loader2, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import Modal from '@/components/ui/Modal'
import {
  chaveNome,
  lerCsv,
  lerTabelaPorFoto,
  parsePreco,
  type ServicoImportado,
} from '@/lib/importarServicos'
import type { Servico } from '@/types/database'

const DURACAO_PADRAO = 30

interface Linha {
  id: number
  incluir: boolean
  nome: string
  preco: string
  duracao: string
  descricao: string
  aPartirDe: boolean
  duvida: boolean
}

interface ImportarServicosModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  instanceId: string
  servicosExistentes: Servico[]
}

type Etapa = 'escolher' | 'lendo' | 'revisar'

function paraLinhas(servicos: ServicoImportado[]): Linha[] {
  return servicos.map((s, i) => ({
    id: i,
    incluir: true,
    nome: s.nome,
    preco: s.preco != null ? String(s.preco).replace('.', ',') : '',
    duracao: s.duracao_minutos != null ? String(s.duracao_minutos) : '',
    descricao: s.descricao ?? '',
    aPartirDe: !!s.a_partir_de,
    duvida: s.confianca === 'baixa' || s.preco == null,
  }))
}

export default function ImportarServicosModal({
  open,
  onClose,
  onSaved,
  instanceId,
  servicosExistentes,
}: ImportarServicosModalProps) {
  const [etapa, setEtapa] = useState<Etapa>('escolher')
  const [linhas, setLinhas] = useState<Linha[]>([])
  const [aviso, setAviso] = useState<string | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)
  const fotoRef = useRef<HTMLInputElement>(null)
  const csvRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setEtapa('escolher')
    setLinhas([])
    setAviso(null)
    setErro(null)
  }, [open])

  const existentesPorNome = useMemo(() => {
    const mapa = new Map<string, Servico>()
    servicosExistentes.forEach((s) => mapa.set(chaveNome(s.nome), s))
    return mapa
  }, [servicosExistentes])

  async function handleFoto(file: File | undefined) {
    if (!file) return
    setErro(null)
    setEtapa('lendo')
    try {
      const { servicos, aviso: avisoIa } = await lerTabelaPorFoto(file, instanceId)
      if (!servicos.length) {
        setErro(avisoIa || 'Não encontrei serviços nessa foto. Tente uma foto mais nítida, de frente e com boa luz.')
        setEtapa('escolher')
        return
      }
      setLinhas(paraLinhas(servicos))
      setAviso(avisoIa)
      setEtapa('revisar')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao ler a foto.')
      setEtapa('escolher')
    }
  }

  async function handleCsv(file: File | undefined) {
    if (!file) return
    setErro(null)
    try {
      const texto = await file.text()
      setLinhas(paraLinhas(lerCsv(texto)))
      setAviso(null)
      setEtapa('revisar')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não consegui ler o arquivo.')
    }
  }

  function atualizar(id: number, campos: Partial<Linha>) {
    setLinhas((atual) => atual.map((l) => (l.id === id ? { ...l, ...campos } : l)))
  }

  const selecionadas = linhas.filter((l) => l.incluir)
  const invalidas = selecionadas.filter((l) => !l.nome.trim() || parsePreco(l.preco) === null)
  const vaoAtualizar = selecionadas.filter((l) => existentesPorNome.has(chaveNome(l.nome))).length

  async function handleSalvar() {
    if (!selecionadas.length || invalidas.length) return
    setSalvando(true)
    setErro(null)

    const novos: Omit<Servico, 'id'>[] = []
    const atualizacoes: { id: string; valor: number; duracao_minutos?: number; descricao?: string }[] = []
    const vistos = new Set<string>()

    for (const l of selecionadas) {
      const chave = chaveNome(l.nome)
      if (vistos.has(chave)) continue // mesmo nome duas vezes na tabela: fica o primeiro
      vistos.add(chave)
      const valor = parsePreco(l.preco) as number
      const duracao = parseInt(l.duracao, 10)
      const descricao = [l.aPartirDe ? 'Preço a partir de' : '', l.descricao.trim()].filter(Boolean).join('. ')
      const existente = existentesPorNome.get(chave)
      if (existente) {
        atualizacoes.push({
          id: existente.id,
          valor,
          ...(duracao > 0 ? { duracao_minutos: duracao } : {}),
          ...(descricao ? { descricao } : {}),
        })
      } else {
        novos.push({
          instance_id: instanceId,
          nome: l.nome.trim(),
          descricao: descricao || null,
          duracao_minutos: duracao > 0 ? duracao : DURACAO_PADRAO,
          valor,
          ativo: true,
        })
      }
    }

    if (novos.length) {
      const { error } = await supabase.from('servicos').insert(novos)
      if (error) {
        setErro(error.message)
        setSalvando(false)
        return
      }
    }
    for (const { id, ...campos } of atualizacoes) {
      const { error } = await supabase.from('servicos').update(campos).eq('id', id)
      if (error) {
        setErro(error.message)
        setSalvando(false)
        return
      }
    }

    setSalvando(false)
    onSaved()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={salvando ? () => {} : onClose}
      title="Importar tabela de serviços"
      maxWidth={etapa === 'revisar' ? 'max-w-4xl' : 'max-w-lg'}
    >
      {etapa === 'escolher' && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Tire uma foto da sua tabela de preços (ou envie uma planilha) e a gente cadastra os serviços para
            você. Antes de salvar, você confere tudo.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-gray-200 p-5 text-center hover:border-brand-primary hover:bg-gray-50"
              onClick={() => fotoRef.current?.click()}
            >
              <Camera className="h-7 w-7 text-brand-primary" />
              <span className="text-sm font-semibold text-gray-900">Foto da tabela</span>
              <span className="text-xs text-gray-400">JPG, PNG ou print da tela</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-gray-200 p-5 text-center hover:border-brand-primary hover:bg-gray-50"
              onClick={() => csvRef.current?.click()}
            >
              <FileSpreadsheet className="h-7 w-7 text-brand-primary" />
              <span className="text-sm font-semibold text-gray-900">Planilha CSV</span>
              <span className="text-xs text-gray-400">Colunas: servico, preco, duracao</span>
            </button>
          </div>

          <a
            href="/modelo-servicos.csv"
            download
            className="inline-flex items-center gap-1.5 text-sm text-brand-primary hover:underline"
          >
            <Download className="h-4 w-4" />
            Baixar planilha modelo
          </a>

          <input
            ref={fotoRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleFoto(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <input
            ref={csvRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              handleCsv(e.target.files?.[0])
              e.target.value = ''
            }}
          />

          {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{erro}</p>}
        </div>
      )}

      {etapa === 'lendo' && (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
          <p className="text-sm font-medium text-gray-900">Lendo sua tabela...</p>
          <p className="text-xs text-gray-400">Pode levar até 30 segundos em tabelas grandes.</p>
        </div>
      )}

      {etapa === 'revisar' && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Confira os serviços encontrados. Corrija o que precisar e desmarque o que não quer cadastrar.
            Linhas em amarelo merecem atenção.
          </p>
          {aviso && (
            <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {aviso}
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-400">
                  <th className="px-2 py-2 font-medium">
                    <input
                      type="checkbox"
                      aria-label="Marcar todos"
                      checked={linhas.every((l) => l.incluir)}
                      onChange={(e) => setLinhas((a) => a.map((l) => ({ ...l, incluir: e.target.checked })))}
                      className="h-4 w-4 rounded border-gray-200"
                    />
                  </th>
                  <th className="px-2 py-2 font-medium">Serviço</th>
                  <th className="px-2 py-2 font-medium">Valor (R$)</th>
                  <th className="px-2 py-2 font-medium">Duração (min)</th>
                  <th className="px-2 py-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {linhas.map((l) => {
                  const existe = existentesPorNome.has(chaveNome(l.nome))
                  const precoInvalido = l.incluir && parsePreco(l.preco) === null
                  return (
                    <tr
                      key={l.id}
                      className={`border-b border-gray-100 align-top ${!l.incluir ? 'opacity-40' : l.duvida ? 'bg-amber-50/60' : ''}`}
                    >
                      <td className="px-2 py-2">
                        <input
                          type="checkbox"
                          aria-label={`Incluir ${l.nome}`}
                          checked={l.incluir}
                          onChange={(e) => atualizar(l.id, { incluir: e.target.checked })}
                          className="mt-2 h-4 w-4 rounded border-gray-200"
                        />
                      </td>
                      <td className="min-w-[14rem] px-2 py-2">
                        <input
                          className="input"
                          value={l.nome}
                          onChange={(e) => atualizar(l.id, { nome: e.target.value })}
                        />
                        <div className="mt-1 flex flex-wrap gap-1.5 text-xs">
                          {existe && (
                            <span className="badge bg-blue-50 text-blue-700">Já cadastrado: atualiza o preço</span>
                          )}
                          {l.aPartirDe && <span className="badge bg-gray-100 text-gray-600">A partir de</span>}
                          {l.descricao && <span className="text-gray-400">{l.descricao}</span>}
                        </div>
                      </td>
                      <td className="w-32 px-2 py-2">
                        <input
                          className={`input ${precoInvalido ? 'border-red-400' : ''}`}
                          inputMode="decimal"
                          placeholder="0,00"
                          value={l.preco}
                          onChange={(e) => atualizar(l.id, { preco: e.target.value })}
                        />
                      </td>
                      <td className="w-28 px-2 py-2">
                        <input
                          className="input"
                          inputMode="numeric"
                          placeholder={existe ? 'manter' : String(DURACAO_PADRAO)}
                          value={l.duracao}
                          onChange={(e) => atualizar(l.id, { duracao: e.target.value.replace(/\D/g, '') })}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <button
                          type="button"
                          className="mt-1 rounded-md p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600"
                          aria-label="Remover linha"
                          onClick={() => setLinhas((a) => a.filter((x) => x.id !== l.id))}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-gray-400">
            Sem duração na tabela? Usamos {DURACAO_PADRAO} min; você pode ajustar aqui ou depois.
          </p>

          {invalidas.length > 0 && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {invalidas.length === 1 ? '1 serviço marcado está' : `${invalidas.length} serviços marcados estão`} sem
              nome ou valor. Preencha ou desmarque para salvar.
            </p>
          )}
          {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{erro}</p>}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setEtapa('escolher')} disabled={salvando}>
              Voltar
            </button>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">
                {selecionadas.length - vaoAtualizar} novos
                {vaoAtualizar > 0 && `, ${vaoAtualizar} atualizados`}
              </span>
              <button
                type="button"
                className="btn-primary"
                onClick={handleSalvar}
                disabled={salvando || !selecionadas.length || invalidas.length > 0}
              >
                {salvando && <Loader2 className="h-4 w-4 animate-spin" />}
                Salvar {selecionadas.length} {selecionadas.length === 1 ? 'serviço' : 'serviços'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  )
}
