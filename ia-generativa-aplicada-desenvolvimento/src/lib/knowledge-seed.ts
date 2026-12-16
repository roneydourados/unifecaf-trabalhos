/**
 * Base de conhecimento inicial (fictícia) da empresa NovaTech Soluções.
 * Estes documentos simulam políticas, procedimentos e manuais internos que
 * normalmente ficam espalhados em PDFs, planilhas e intranets.
 * Eles são gravados no SQLite na primeira execução da aplicação.
 */
export type SeedDocument = {
  title: string;
  category: "RH" | "TI" | "Financeiro" | "Compliance" | "Geral";
  source: string;
  content: string;
};

export const seedDocuments: SeedDocument[] = [
  {
    title: "Política de Férias",
    category: "RH",
    source: "Manual do Colaborador v4.2 – Cap. 3",
    content: `# Política de Férias

Todo colaborador CLT tem direito a 30 dias corridos de férias após cada período aquisitivo de 12 meses de trabalho.

## Como solicitar
- A solicitação deve ser feita no portal **NovaRH** (menu "Minhas Férias") com no mínimo **45 dias de antecedência**.
- O gestor direto tem até 5 dias úteis para aprovar ou sugerir outra data.
- Após a aprovação, o RH envia o aviso de férias com 30 dias de antecedência, como exige a CLT.

## Fracionamento
- As férias podem ser divididas em até **3 períodos**, desde que um deles tenha no mínimo 14 dias corridos e os demais no mínimo 5 dias corridos cada.
- Não é permitido iniciar férias nos 2 dias que antecedem feriado ou o descanso semanal remunerado.

## Abono pecuniário
- O colaborador pode "vender" até 1/3 das férias (10 dias). O pedido deve ser feito junto com a solicitação no NovaRH.

## Pagamento
- O pagamento das férias, acrescido do terço constitucional, é feito até 2 dias antes do início do período.

## Dúvidas
Contato: rh@novatech.com.br ou ramal 2100.`,
  },
  {
    title: "Política de Trabalho Híbrido e Home Office",
    category: "RH",
    source: "Política Corporativa POL-RH-007",
    content: `# Política de Trabalho Híbrido

A NovaTech adota o modelo híbrido para as áreas administrativas e de tecnologia.

## Regras gerais
- O modelo padrão é de **3 dias presenciais e 2 dias remotos** por semana.
- Os dias presenciais de cada equipe são definidos pelo gestor e publicados no calendário da área. Terças e quintas são dias presenciais obrigatórios para todas as áreas ("dias de colaboração").
- Colaboradores das áreas de Operações e Atendimento presencial seguem escala própria.

## Auxílio home office
- A empresa paga um **auxílio home office de R$ 150,00 por mês**, creditado junto com o salário, para custear internet e energia.
- No primeiro ano, o colaborador pode solicitar uma cadeira ergonômica e um monitor adicional pelo portal de chamados (categoria "Equipamentos").

## Regras de conduta remota
- Manter a câmera ligada em reuniões de equipe sempre que possível.
- Estar disponível no Teams durante o horário núcleo, das **10h às 16h**.
- Não é permitido trabalhar remotamente a partir de redes Wi‑Fi públicas sem a VPN corporativa.

## Trabalho remoto do exterior
- Permitido por até 20 dias por ano, mediante aprovação do gestor e do RH, com pedido feito com 30 dias de antecedência.`,
  },
  {
    title: "Benefícios do Colaborador",
    category: "RH",
    source: "Guia de Benefícios 2026",
    content: `# Guia de Benefícios 2026

## Saúde
- **Plano de saúde** Bradesco Saúde (nacional, enfermaria), sem custo para o titular. Dependentes: coparticipação de 20%.
- **Plano odontológico** OdontoPrev, 100% pago pela empresa para titular e dependentes.
- **Gympass/Wellhub**: plano Basic subsidiado pela empresa; planos superiores com desconto em folha.
- Programa de apoio psicológico gratuito (Zenklub): 4 sessões por mês.

## Alimentação
- **Vale-refeição ou vale-alimentação**: R$ 45,00 por dia útil, com possibilidade de dividir o saldo entre os dois cartões (Flash).

## Outros benefícios
- Seguro de vida em grupo (24 salários).
- Auxílio creche de R$ 600,00/mês para filhos até 5 anos.
- Day off no aniversário (pode ser usado no mês do aniversário).
- Participação nos Lucros e Resultados (PLR) paga em março, conforme metas.
- Auxílio educação: reembolso de até 50% de graduação, pós ou idiomas, limitado a R$ 800,00 por mês, após 6 meses de empresa.

## Inclusão de dependentes
Pelo NovaRH em "Benefícios > Dependentes", anexando certidão ou documento de comprovação. Prazo de 30 dias após o evento (nascimento, casamento).`,
  },
  {
    title: "Controle de Ponto e Jornada de Trabalho",
    category: "RH",
    source: "Manual do Colaborador v4.2 – Cap. 2",
    content: `# Controle de Ponto e Jornada

- A jornada padrão é de **40 horas semanais** (8h por dia, de segunda a sexta), com 1 hora de intervalo para almoço.
- O ponto é registrado pelo aplicativo **NovaPonto** (celular ou computador), inclusive nos dias de home office.
- Há tolerância de 10 minutos por dia na entrada e na saída.

## Banco de horas
- Horas extras são compensadas via banco de horas, com prazo de 6 meses para compensação.
- Horas extras precisam de aprovação prévia do gestor no NovaPonto.
- Saldos não compensados no prazo são pagos com adicional de 50%.

## Esquecimento de marcação
- O ajuste deve ser solicitado no NovaPonto em até 2 dias úteis, com justificativa. O gestor aprova o ajuste.

## Atestados médicos
- Devem ser enviados pelo NovaRH em até 48 horas após a emissão.`,
  },
  {
    title: "Acesso Remoto e VPN Corporativa",
    category: "TI",
    source: "Base de Conhecimento TI – KB-0112",
    content: `# Acesso Remoto e VPN

A VPN corporativa (**GlobalProtect**) é obrigatória para acessar sistemas internos (ERP, NovaRH, servidores de arquivos) fora da rede do escritório.

## Instalação
1. Acesse o **Portal de Software** (software.novatech.local) ou abra o "Central de Software" no seu notebook corporativo.
2. Instale o GlobalProtect.
3. No campo portal, informe **vpn.novatech.com.br**.
4. Faça login com seu e-mail corporativo e confirme no Microsoft Authenticator (MFA).

## Problemas comuns
- **"Gateway não encontrado"**: verifique sua conexão de internet e se a data/hora do notebook está correta.
- **MFA não chega**: abra o Microsoft Authenticator e verifique notificações pendentes; se trocou de celular, abra um chamado para redefinir o MFA.
- **VPN conecta, mas sistemas não abrem**: desconecte, limpe o cache DNS (\`ipconfig /flushdns\` no Windows) e reconecte.

## Suporte
Se o problema persistir, abra um chamado no portal **NovaDesk** (categoria "Acesso Remoto") ou ligue para o Service Desk no ramal 4000 (24x7).`,
  },
  {
    title: "Política de Senhas e Segurança da Informação",
    category: "TI",
    source: "Política de Segurança da Informação PSI-002",
    content: `# Política de Senhas e Segurança da Informação

## Regras de senha
- Mínimo de **12 caracteres**, com letras maiúsculas, minúsculas, números e símbolos.
- A senha expira a cada **90 dias**; não é permitido reutilizar as últimas 5 senhas.
- A conta é bloqueada após 5 tentativas incorretas; o desbloqueio é automático após 15 minutos ou via autoatendimento em senha.novatech.com.br.
- O uso do gerenciador de senhas corporativo (**Bitwarden**) é recomendado.

## Autenticação multifator (MFA)
- Obrigatória para e-mail, VPN e todos os sistemas em nuvem.

## Phishing
- Nunca clique em links ou anexos suspeitos. Use o botão **"Reportar Phishing"** no Outlook.
- A TI nunca solicita sua senha por e-mail, telefone ou Teams.

## Uso de ferramentas de IA
- É permitido usar apenas ferramentas de IA homologadas (Copiloto NovaTech e Microsoft Copilot corporativo).
- É **proibido** inserir dados de clientes, dados pessoais, código-fonte proprietário ou informações confidenciais em ferramentas de IA públicas não homologadas.

## Incidentes
Qualquer suspeita de incidente (perda de notebook, vazamento, clique em phishing) deve ser comunicada imediatamente a seguranca@novatech.com.br ou ao ramal 4000.`,
  },
  {
    title: "Abertura de Chamados de TI (NovaDesk)",
    category: "TI",
    source: "Base de Conhecimento TI – KB-0001",
    content: `# Como abrir chamados de TI

Todos os pedidos de TI são registrados no portal **NovaDesk** (desk.novatech.com.br).

## Categorias e prazos (SLA)
| Prioridade | Exemplo | Prazo de atendimento |
|---|---|---|
| P1 – Crítica | Sistema parado para toda a área | 1 hora |
| P2 – Alta | Usuário sem acesso ao e-mail ou VPN | 4 horas |
| P3 – Média | Instalação de software homologado | 2 dias úteis |
| P4 – Baixa | Solicitação de novo equipamento | 5 dias úteis |

## Dicas para um bom chamado
- Descreva o problema, quando começou e a mensagem de erro (anexe um print).
- Informe o número de patrimônio do equipamento (etiqueta embaixo do notebook).

## Software não homologado
Pedidos de software fora do catálogo passam por análise de segurança (até 10 dias úteis).

## Troca de equipamento
Notebooks são renovados a cada 4 anos. Danos acidentais devem ser reportados com boletim/relato em até 48 horas.`,
  },
  {
    title: "Reembolso de Despesas",
    category: "Financeiro",
    source: "Política Financeira POL-FIN-003",
    content: `# Política de Reembolso de Despesas

## Como solicitar
- O reembolso é feito pelo aplicativo **NovaDespesas**, anexando a nota fiscal ou cupom fiscal legível (com CNPJ da NovaTech quando possível: 12.345.678/0001-90).
- O prazo para lançar a despesa é de até **30 dias** após a data do gasto.
- O gestor aprova em até 5 dias úteis; o pagamento é feito por crédito em conta na **sexta-feira seguinte** à aprovação do Financeiro.

## Limites
- Refeição em viagem: até **R$ 90,00** por refeição (almoço ou jantar).
- Quilometragem com carro próprio: **R$ 1,20 por km**, com print do trajeto.
- Táxi/aplicativo: permitido em deslocamentos a trabalho; categorias premium não são reembolsadas.
- Bebidas alcoólicas não são reembolsáveis.

## Despesas que não são reembolsadas
- Multas de trânsito, gorjetas acima de 10%, despesas pessoais e de acompanhantes.

## Dúvidas
financeiro@novatech.com.br ou ramal 3100.`,
  },
  {
    title: "Viagens Corporativas",
    category: "Financeiro",
    source: "Política Financeira POL-FIN-005",
    content: `# Política de Viagens Corporativas

## Solicitação
- Toda viagem deve ser solicitada no portal de viagens **NovaTrip** com no mínimo **15 dias de antecedência** (voos nacionais) e **30 dias** (internacionais).
- A aprovação é feita pelo gestor e, acima de R$ 5.000,00, também pelo diretor da área.

## Passagens e hospedagem
- Voos nacionais em classe econômica. Voos internacionais acima de 8 horas podem ser em classe premium economy com aprovação do diretor.
- Hospedagem em hotéis conveniados, com diária de até R$ 450,00 em capitais e R$ 320,00 nas demais cidades.

## Adiantamento
- É possível solicitar adiantamento de até R$ 1.000,00 por viagem. A prestação de contas deve ser feita no NovaDespesas em até 5 dias úteis após o retorno.

## Seguro viagem
- Viagens internacionais têm seguro viagem incluso, emitido automaticamente pelo NovaTrip.`,
  },
  {
    title: "Processo de Compras e Contratação de Fornecedores",
    category: "Financeiro",
    source: "Procedimento Operacional POP-SUP-010",
    content: `# Processo de Compras

## Alçadas de aprovação
- Até R$ 2.000,00: aprovação do gestor.
- De R$ 2.000,01 a R$ 20.000,00: gestor + diretor da área, com **3 orçamentos**.
- Acima de R$ 20.000,00: gestor + diretor + CFO, com concorrência formal conduzida por Suprimentos.

## Passo a passo
1. Abrir uma requisição de compra no ERP (módulo Suprimentos) com descrição, quantidade e centro de custo.
2. Suprimentos realiza a cotação e valida o cadastro do fornecedor.
3. Após as aprovações, é emitido o pedido de compra.
4. O recebimento é confirmado pelo solicitante no ERP para liberar o pagamento.

## Cadastro de fornecedores
- Exige CNPJ ativo, certidões negativas (federal, FGTS, trabalhista) e aceite do Código de Conduta de Fornecedores.
- Prazo padrão de pagamento a fornecedores: **30 dias** após o recebimento da nota fiscal.`,
  },
  {
    title: "Código de Conduta e Ética",
    category: "Compliance",
    source: "Código de Conduta NovaTech – Edição 2025",
    content: `# Código de Conduta e Ética

## Princípios
Integridade, respeito, transparência, responsabilidade com clientes e cuidado com as pessoas.

## Presentes e brindes
- É permitido receber brindes institucionais de até **R$ 200,00**. Valores superiores devem ser recusados ou comunicados a Compliance.
- Convites para eventos e viagens pagos por fornecedores devem ser aprovados previamente por Compliance.

## Conflito de interesses
- Relações familiares ou societárias com fornecedores, clientes ou concorrentes devem ser declaradas no formulário anual de conflito de interesses.

## Assédio e discriminação
- A NovaTech tem tolerância zero para assédio moral, sexual e qualquer forma de discriminação.

## Canal de Ética
- Denúncias podem ser feitas de forma **anônima** pelo Canal de Ética (etica.novatech.com.br ou 0800 777 1234), operado por empresa independente.
- É proibida qualquer retaliação contra quem fizer um relato de boa-fé.`,
  },
  {
    title: "LGPD e Proteção de Dados Pessoais",
    category: "Compliance",
    source: "Política de Privacidade Interna POL-DPO-001",
    content: `# LGPD e Proteção de Dados

A NovaTech cumpre a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).

## Responsabilidades do colaborador
- Acessar apenas os dados pessoais necessários para sua função (princípio da necessidade).
- Não compartilhar dados de clientes ou colaboradores por WhatsApp, e-mail pessoal ou ferramentas não homologadas.
- Armazenar documentos com dados pessoais somente no SharePoint corporativo, com as permissões corretas.

## Solicitações de titulares
- Pedidos de clientes sobre seus dados (acesso, correção, exclusão) devem ser encaminhados ao **Encarregado de Dados (DPO)** pelo e-mail dpo@novatech.com.br em até 24 horas.

## Incidentes com dados pessoais
- Qualquer vazamento ou suspeita deve ser comunicado imediatamente ao DPO e à Segurança da Informação. A empresa tem até 3 dias úteis para avaliar a comunicação à ANPD.

## Treinamento
- O treinamento de LGPD na plataforma NovaAcademy é obrigatório e anual.`,
  },
  {
    title: "Onboarding de Novos Colaboradores",
    category: "Geral",
    source: "Guia de Integração NovaTech",
    content: `# Onboarding – Primeiros 30 dias

## Primeiro dia
- Recepção às 9h no escritório da Av. Paulista, 1000 – 12º andar (São Paulo), com o time de RH.
- Retirada do notebook e do crachá com a equipe de TI (levar documento com foto).
- Configuração de e-mail, MFA e VPN com apoio do Service Desk.

## Primeira semana
- Treinamentos obrigatórios na **NovaAcademy**: Código de Conduta, Segurança da Informação e LGPD (prazo: 7 dias).
- Reunião de alinhamento com o gestor para definir metas do período de experiência.
- Cada novo colaborador recebe um **"buddy"** (padrinho) para tirar dúvidas do dia a dia.

## Período de experiência
- 90 dias, com avaliações aos 45 e aos 90 dias.

## Sistemas principais
- NovaRH (férias, holerite, benefícios), NovaPonto (ponto), NovaDesk (chamados de TI), NovaDespesas (reembolsos), NovaTrip (viagens), NovaAcademy (treinamentos).`,
  },
  {
    title: "Programa de Treinamento e Desenvolvimento",
    category: "Geral",
    source: "Política de Desenvolvimento POL-RH-012",
    content: `# Treinamento e Desenvolvimento

## NovaAcademy
- Plataforma interna com trilhas de liderança, tecnologia, vendas e soft skills.
- Cada colaborador deve cumprir no mínimo **40 horas de treinamento por ano**.

## Avaliação de desempenho
- Ciclo anual com autoavaliação, avaliação do gestor e feedback 360° (setembro a outubro).
- O resultado é usado no Plano de Desenvolvimento Individual (PDI) e nas promoções de janeiro.

## Certificações
- A empresa paga certificações técnicas relacionadas à função (ex.: AWS, Azure, PMP, Scrum) mediante aprovação do gestor. Em caso de reprovação, a segunda tentativa é paga pelo colaborador.

## Mobilidade interna
- Vagas internas são publicadas no NovaRH antes da divulgação externa. É necessário ter pelo menos 12 meses na posição atual para se candidatar.`,
  },
  {
    title: "Sobre a NovaTech Soluções",
    category: "Geral",
    source: "Apresentação Institucional 2026",
    content: `# Sobre a NovaTech Soluções

A NovaTech Soluções é uma empresa brasileira de tecnologia fundada em 2012, especializada em software de gestão (ERP) e serviços em nuvem para empresas de médio porte.

- **Sede:** Av. Paulista, 1000 – São Paulo/SP. Filiais em Curitiba e Recife.
- **Colaboradores:** cerca de 850.
- **Missão:** simplificar a gestão das empresas brasileiras com tecnologia acessível.
- **Valores:** foco no cliente, colaboração, inovação responsável, integridade e aprendizado contínuo.

## Principais áreas
- Produto e Engenharia, Customer Success, Comercial, Operações, Pessoas (RH), Financeiro, Jurídico e Compliance, TI Corporativa.

## Contatos úteis
| Área | Contato |
|---|---|
| RH | rh@novatech.com.br – ramal 2100 |
| Service Desk (TI) | ramal 4000 – desk.novatech.com.br |
| Financeiro | financeiro@novatech.com.br – ramal 3100 |
| Compliance / Ética | etica.novatech.com.br – 0800 777 1234 |
| DPO | dpo@novatech.com.br |`,
  },
];
