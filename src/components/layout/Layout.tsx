import { useState, type ReactNode } from 'react'
import { Menu } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useInstance } from '@/context/InstanceContext'
import Sidebar from './Sidebar'
import InstanceSwitcher from './InstanceSwitcher'
import AlertaPedidos from '@/components/pedidos/AlertaPedidos'
import BoasVindasModal from '@/components/onboarding/BoasVindasModal'

export default function Layout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { role, tutorialVistoEm } = useAuth()
  const { instances, instanceId } = useInstance()
  const tipoNegocio = instances.find((i) => i.instance_id === instanceId)?.tipo_negocio
  const mostrarBoasVindas = role === 'cliente' && tutorialVistoEm === null && !!tipoNegocio

  return (
    <div className="flex min-h-screen bg-brand-light">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Aqui (e não no fim) pra faixa "ativar som" ocupar o topo da coluna e
            empurrar o header, em vez de cobrir o botão de menu no celular.
            O modal de pedido novo usa portal e não depende da posição. */}
        <AlertaPedidos />

        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-gray-100 bg-brand-light/80 px-4 py-3 backdrop-blur lg:justify-end">
          <button
            className="rounded-md p-2 text-gray-700 hover:bg-white lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          {role === 'admin' && <InstanceSwitcher />}
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>

      {mostrarBoasVindas && <BoasVindasModal tipoNegocio={tipoNegocio} />}
    </div>
  )
}
