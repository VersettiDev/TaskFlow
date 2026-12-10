"use client";

import {
  WorkspaceDialog,
  secondaryButton,
} from "@/components/workspace/WorkspaceDialog";

const shortcuts = [
  ["Ctrl + K / Cmd + K", "Abrir ou fechar a pesquisa global do projeto ativo."],
  [
    "↑ / ↓ e Enter",
    "Navegar pelos resultados e abrir uma tarefa na pesquisa global.",
  ],
  [
    "Espaço → setas → Espaço",
    "Iniciar, mover e confirmar o arraste de um cartão focado no Kanban.",
  ],
  [
    "Esc",
    "Cancelar o arraste ou fechar menus e modais, sem confirmar exclusões ou substituições.",
  ],
  [
    "Tab / Shift + Tab",
    "Percorrer os controles; o foco permanece no modal aberto.",
  ],
  [
    "← / → nas abas de projetos",
    "Alternar entre os projetos abertos na topbar.",
  ],
];

export function HelpDialog({ onClose }: { onClose: () => void }) {
  return (
    <WorkspaceDialog title="Ajuda do TaskFlow" onClose={onClose}>
      <div className="space-y-5 overflow-y-auto px-5 py-4 text-[12px] leading-relaxed text-[#a2a5b2]">
        <section>
          <h3 className="mb-2 text-[13px] font-medium text-[#eceef4]">
            Organize seu workspace
          </h3>
          <p>
            Crie projetos e equipes pelos botões + da sidebar. Use os menus de
            ações para editar ou excluir; projetos com tarefas exigem um destino
            para transferência. Gerencie os membros pelo cabeçalho do projeto ou
            em Configurações → Gerenciar membros.
          </p>
        </section>
        <section>
          <h3 className="mb-2 text-[13px] font-medium text-[#eceef4]">
            Trabalhe com suas tarefas
          </h3>
          <p>
            Visão geral resume todas as tarefas do projeto. Lista, Quadro e
            Calendário compartilham pesquisa e filtros. Edite pelo título,
            cartão ou evento; use o menu de ações para duplicar, alterar
            status/prioridade ou excluir com confirmação. No calendário,
            selecione um dia para criar uma tarefa com o prazo preenchido.
          </p>
        </section>
        <section>
          <h3 className="mb-2 text-[13px] font-medium text-[#eceef4]">
            Dados e notificações
          </h3>
          <p>
            Os dados ficam neste navegador. Use Configurações → Dados para
            exportar, importar ou restaurar a demonstração. Compartilhar exporta
            somente o projeto ativo e seus dados relacionados em JSON. O sino
            reúne avisos de tarefas em aberto de todos os projetos; clique em um
            aviso para editar a tarefa.
          </p>
        </section>
        <section>
          <h3 className="mb-2 text-[13px] font-medium text-[#eceef4]">
            Atalhos disponíveis
          </h3>
          <dl className="divide-y divide-[#23252d]">
            {shortcuts.map(([keys, description]) => (
              <div key={keys} className="space-y-1 py-2.5">
                <dt>
                  <kbd className="rounded-[5px] border border-[#2c2e38] bg-[#20222a] px-1.5 py-0.5 text-[11px] text-[#cfd2dc]">
                    {keys}
                  </kbd>
                </dt>
                <dd className="pt-1">{description}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <div className="flex justify-end border-t border-[#23252d] px-5 py-3">
        <button type="button" onClick={onClose} className={secondaryButton}>
          Entendi
        </button>
      </div>
    </WorkspaceDialog>
  );
}
