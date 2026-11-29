# DOCUMENTO DE BRIEFING - SITE DE DIVULGAÇÃO GRANJA DE BOLSO 3.1

> **Versão**: 1.0 | **Data**: 21/08/2026 | **Destinatário**: Web Designer  
> **Finalidade**: Subsidiar a criação de um site profissional de divulgação e captação de clientes para o sistema Granja de Bolso 3.1

---

## SUMÁRIO EXECUTIVO

1. Resumo Executivo do Sistema
2. Descrição Detalhada das Seções e Módulos
3. Funcionalidades Core e Diferenciais (Ordenadas por Importância)
4. Perfis de Usuários e Casos de Uso
5. Fluxos de Uso Principais (para Storytelling/Demonstrações)
6. Identidade Visual Atual do Sistema
7. Requisitos de Conteúdo para o Site
8. Critérios de Sucesso do Site
9. Referências de Sites Concorrentes e de Referência

---

---

## 1. RESUMO EXECUTIVO DO SISTEMA

### 1.1 Proposta de Valor Principal

O **Granja de Bolso 3.1** é o primeiro sistema de gestão completo, profissional e acessível para pequenos e médios produtores de ovos caipiras no Brasil. É um aplicativo web progressivo (PWA) que cabe no bolso do produtor — funciona em celulares, tablets e computadores — e centraliza **todas as operações da granja em um só lugar**: do manejo diário das aves à formulação de ração, passando por saúde animal, financeiro, vendas e uma base de conhecimento técnico com mais de 160 módulos.

A proposta central é: **"Transforme o controle da sua granja em lucro real, sem complicações e sem precisar de planilhas"**.

### 1.2 Problemas que o Sistema Resolve no Mercado

| Problema no Mercado Avícola Caipira | Como o Granja de Bolso Resolve |
|---|---|
| Produtores gerenciam tudo em planilhas soltas ou cadernos, gerando perda de dados e informações inconsistentes | Plataforma centralizada em nuvem (Supabase) com backups automáticos e estrutura profissional de dados |
| Controle de produção (ovos, ração, mortalidade) feito manualmente, sem indicadores claros | Dashboard em tempo real com KPIs: taxa de postura, conversão alimentar, mortalidade, custo por ovo |
| Formulação de ração empírica, sem balanceamento nutricional, causando desperdício e baixa produtividade | Módulo de formulação com análise nutricional automática, metas por fase e verificação de adequação em tempo real |
| Perda de animais por falta de calendário de vacinação e monitoramento sanitário | Módulo de saúde com calendário vacinal oficial (MAPA/Embrapa), alertas de próxima dose, vermifugação e testes |
| Sem visão financeira clara: "sei que vendo ovos, mas não sei se tenho lucro" | Gestão financeira integrada: compras, vendas, fluxo de caixa, DRE simplificada e gráficos mensais |
| Pequenos produtores não têm acesso a consultoria técnica especializada | Base de conhecimento técnico offline com 20 categorias e 160+ módulos (Embrapa, MAPA, universidades) |
| Produtores não sabem quanto investem para começar ou expandir | Calculadora de investimentos oficial com dimensionamento de estrutura, equipamentos e custos |
| Dificuldade de acesso a sistema em áreas rurais com internet instável | PWA instalável no celular, funciona como app nativo, com cache e sincronização |

### 1.3 Público-Alvo Principal

**Público Primário (Principal foco do site):**
- **Pequenos produtores de ovos caipiras**: 50 a 5.000 aves, donos de granjas familiares, idade entre 25-65 anos, com conhecimento básico de smartphone. Buscam profissionalizar a gestão sem custos elevados.
- **Médios produtores**: 5.000 a 50.000 aves, com funcionários, precisam de controle mais rigoroso e indicadores zootécnicos.

**Público Secundário:**
- **Iniciantes/Empreendedores**: Pessoas querendo montar uma granja do zero, buscando planejamento e cálculo de investimento.
- **Técnicos e veterinários**: Profissionais que atendem múltiplos produtores e podem indicar a ferramenta.
- **Cooperativas e associações**: Grupos de produtores buscando padronização de gestão.

**Geografia**: Todo o Brasil, com foco inicial em Minas Gerais (região de maturação inicial do produto).

---

## 2. DESCRIÇÃO DETALHADA DAS SEÇÕES E MÓDULOS DO SISTEMA

O sistema está organizado em **6 grandes grupos** com 21 seções funcionais. Abaixo, a descrição de cada módulo em linguagem acessível:

---

### 2.1 GRUPO 1: OPERAÇÕES (Coração do Sistema)

#### 📋 Módulo de Manejo
O módulo mais usado pelo produtor. É onde ele registra **tudo o que acontece no dia a dia** da granja.

**Seções internas:**
- **Registro Diário**: Lançamento por turno (manhã/tarde) de ovos coletados, ovos danificados, ração consumida, peso médio dos ovos e tamanho. O sistema calcula automaticamente a taxa de postura do dia.
- **Saúde Animal**: Registro de consultas veterinárias, tratamentos, vacinas e medicamentos. Alertas automáticos para próxima dose, retorno veterinário e vermifugação. Integração com programa oficial de vacinação para aves caipiras (MG).
- **Mortalidade**: Registro de mortes com causa suspeita/confirmada, local (galpão), quantidade e possibilidade de anexar fotos (laudos, necropsias).
- **Disponibilidade de Venda**: Controle do que está pronto para vender: ovos, galinhas vivas, galinhas limpas e cama de aviário.
- **Recomendações Inteligentes**: Sistema analisa dados do lote + clima e sugere ações personalizadas (ex: "temperatura alta hoje, aumente disponibilidade de água em 20%").

#### 🛒 Módulo de Vendas
Controle completo da comercialização dos produtos da granja.

- Registro de vendas de ovos, galinhas vivas, galinhas limpas e cama de aviário.
- Associação a cliente, forma de pagamento (dinheiro, cartão, pix), número do lote.
- Cálculo automático de valor total por item e da venda.
- Histórico completo de vendas com filtros por período, cliente e produto.

#### 🧪 Módulo de Formulação de Ração
Ferramenta profissional para criar rações balanceadas, **um grande diferencial competitivo**.

- **Criação de Formulação**: Composição da ração por ingrediente com percentual. O sistema calcula automaticamente valores nutricionais totais.
- **Verificação Nutricional**: Compara a formulação com metas oficiais por fase (inicial, crescimento 1, crescimento 2, pré-postura, postura). Mostra "Adequado", "Baixo" ou "Alto" para proteína, energia, cálcio, fósforo, lisina, metionina, fibra e extrato etéreo.
- **Banco de Ingredientes**: Base pré-carregada com valores nutricionais oficiais (milho, farelo de soja, cálcio, fosfato, etc.), permitindo customização.
- **Controle de Estoque**: Ingredientes em estoque, ração formulada produzida e lote.

---

### 2.2 GRUPO 2: CADASTRO (Base de Dados da Granja)

#### 🐔 Módulo de Animais (Lotes)
Cadastro dos lotes de aves da granja.

- Cada lote tem identificação, linhagem genética (Embrapa 051, ISA Brown, Lohmann, Hy-Line, etc.), quantidade inicial, fase de criação, data de nascimento, fornecedor, peso médio e valor de compra.
- O sistema calcula automaticamente a idade em dias e a fase nutricional de cada lote.
- Quantidade atual atualizada por registros de mortalidade.

#### 🏠 Módulo de Galpões
Gestão das instalações físicas.

- Cadastro de galpões com código, capacidade máxima, quantidade atual, limiar de mortalidade (alerta) e localização.
- Ajuda no controle de densidade de alojamento.

#### 💖 Módulo de Profissionais
Cadastro de veterinários e técnicos de saúde animal com nível de acesso (visualização, registro, gestão completa).

#### 👥 Módulo de Clientes
Cadastro completo de clientes: nome, documento, contato, cidade/estado, status e observações. Base para fidelização.

#### 🚚 Módulo de Fornecedores
Cadastro de fornecedores: ração, ingredientes, aves, medicamentos, equipamentos. Categorizados por tipo de fornecedor.

---

### 2.3 GRUPO 3: GESTÃO (Tomada de Decisão)

#### 🛍️ Módulo de Compras
Registro de **todos os gastos** da granja.

- Categorias: ração, ingredientes para ração, insumos veterinários, mão de obra, material operacional, compra de aves, outros.
- Controle de status de pagamento (pendente, pago, parcial).
- Vencimento e data da compra.
- Associável a fornecedor e lote específico.

#### 💰 Módulo Financeiro
Visão consolidada das finanças da granja.

- Receitas vs Despesas por período.
- Margem de lucro.
- Principais categorias de gasto (gráfico de pizza).
- Histórico mensal (gráfico de barras comparando receitas e despesas).
- Filtros por data, categoria e lote.

#### 📊 Módulo de Relatórios
Geração de relatórios exportáveis.

- KPIs zootécnicos consolidados.
- Financeiro detalhado.
- Exportação em **3 formatos**: PDF (impressão/arquivo), Excel (edição) e CSV.
- Gráficos de desempenho.

#### 💵 Módulo de Investimentos (Calculadora)
Ferramenta exclusiva para **planejamento de abertura ou expansão** de granja.

- Entrada de parâmetros: quantidade de aves, sistema (caipira ou intensivo), fase (postura ou corte), tipo de piquete, inclusão de mão de obra e legalização.
- Cálculo automático:
  - Dimensionamento do galpão (área, largura, comprimento)
  - Quantidade de equipamentos (comedouros, bebedouros, ninhos, poleiros)
  - Lista completa de materiais com quantidades e preços
  - Infraestrutura, cercas de piquete, hidráulica, elétrica
  - Valor total estimado do investimento
- Salvar e gerenciar múltiplos projetos de investimento.

---

### 2.4 GRUPO 4: MONITORAMENTO E CONHECIMENTO

#### 🌤️ Módulo de Clima
Informações meteorológicas integradas diretamente na granja.

- Dados de temperatura atual, sensação térmica, umidade, vento, pressão, precipitação, índice UV.
- Previsão de 12 horas e 5 dias.
- Integrado com dados do Open-Meteo (padrão) ou OpenWeather.
- Alertas climáticos automáticos integrados às recomendações inteligentes.

#### 📚 Módulo de Conhecimento Técnico
**Uma universidade dentro do aplicativo**, disponível offline. Conteúdo de fontes oficiais (Embrapa, MAPA, universidades brasileiras).

**20 Categorias com 160+ Módulos:**

| Categoria | Principais Temas |
|---|---|
| 1. Fundamentos | Conceitos básicos, história da avicultura, sistemas de produção, glossário, planejamento inicial, legislação básica |
| 2. Planejamento da Granja | Escolha de terreno, dimensionamento, capacidade de alojamento, fluxograma, licenciamento ambiental, planejamento financeiro |
| 3. Instalações | Construção, orientação solar, ventilação, ambiência, iluminação, aquecimento, cama aviária, poleiros, ninhos, cercas, depósitos, silos |
| 4. Equipamentos | Bebedouros, comedouros, aquecedores, incubadoras, ovoscópio, balanças, pulverizadores, EPIs, geradores |
| 5. Genética e Linhagens | Embrapa 051, ISA Brown, Lohmann, Hy-Line, Novogen, Dekalb, GLK, GL6, ovos coloridos, cruzamentos, melhoramento genético |
| 6. Manejo | Bem-estar animal, manejo de piquetes, manejo da água, debicagem, pesagem, uniformidade, densidade, transporte, descarte |
| 7. Fases da Produção | Cria (pintinhos), recria, pré-postura, postura |
| 8. Nutrição | Nutrientes, ingredientes, vitaminas, minerais, aminoácidos, enzimas, micotoxinas, deficiências nutricionais, alimentação por fase |
| 9. Formulação de Ração | Princípios, balanceamento, energia, proteína, cálcio, fósforo, lisina, metionina, formulação por fase, custo mínimo |
| 10. Sanidade | Doenças (Newcastle, Marek, bronquite, coriza, bouba, salmonela, micoplasmose), parasitas, verminoses, piolhos, ácaros, coccidiose, diagnóstico |
| 11. Reprodução e Incubação | Manejo de matrizes, galos, fertilidade, armazenamento de ovos férteis, ovoscopia, incubação, eclosão |
| 12. Produção de Ovos | Maximização de produção, classificação, curva de produção, pico de postura, persistência, qualidade de casca/gema/albúmen |
| 13. Comercialização | Precificação, embalagens, rotulagem, delivery, venda direta, supermercados, marketing, fidelização de clientes |
| 14. Gestão | Custos, gestão da propriedade, indicadores zootécnicos, fluxo de caixa, estoque, compras, vendas, inventário, funcionários |
| 15. Sustentabilidade | Compostagem, uso do esterco, energia solar, água da chuva, arborização, aproveitamento de resíduos |
| 16. Legislação | Normas MAPA, vigilância sanitária, transporte, comercialização, rotulagem, selo de inspeção, normas ambientais |
| 17. Solução de Problemas | Baixa postura, canibalismo, alta mortalidade, ovos sem casca, casca fina, ovos pequenos, gema clara, diarreia, desidratação, prolapso |
| 18. Biblioteca Técnica | Artigos científicos, manuais, publicações Embrapa, boletins técnicos, estudos de caso, materiais universitários |
| 19. FAQ | Perguntas frequentes respondidas por especialistas |
| 20. Ferramentas Técnicas | Calculadoras: consumo de ração, consumo de água, mortalidade, produção, lucro, densidade, incubação |

**Cada módulo contém**: Introdução, objetivos, conceitos fundamentais, conteúdo técnico, boas práticas, passo a passo, erros comuns, checklist prático, tabelas técnicas, dicas de especialista, FAQ e fontes bibliográficas.

---

### 2.5 GRUPO 5: CONFIGURAÇÕES E INFRAESTRUTURA

#### 👤 Módulo de Perfil
Dados pessoais do usuário (nome, e-mail, telefone), alteração de senha, autenticação de dois fatores (MFA).

#### 🎨 Módulo de Personalização
Personalização visual completa do sistema:
- **6 paletas de cores** + cor personalizada (marca do usuário):
  - Azul Corporate, Verde Tech Agro, Terracotta (Laranja), Amarelo Ouro, Obsidian (Escuro)
- **5 famílias de fontes**: Inter, Roboto, Outfit, Poppins, Nunito
- **4 estilos de cantos**: Quadrado, Suave, Arredondado, Pílula
- Modo claro/escuro

#### ⚙️ Módulo de Sistema
Preços de venda padrão (ovo, ave, cama), configurações de clima (cidade padrão e dados a exibir).

#### 💾 Módulo de Backups
Segurança dos dados do produtor.
- Backup manual completo (exporta todos os dados: animais, clientes, vendas, manejo, etc.).
- Automação programável: diário, semanal ou mensal.
- Histórico de backups.
- Restauração completa de snapshot anterior.

#### 💳 Módulo de Assinatura
Gestão do plano contratado.
- Visão detalhada do plano atual e status.
- Planos disponíveis com características e preços.
- Gerenciamento de pagamento via Stripe (portal autoatendimento).

---

### 2.6 GRUPO 6: PAINEL ADMINISTRATIVO (Interno)

#### 👑 Módulo de Administração
Gestão interna da plataforma:
- Visão geral de todos os usuários cadastrados.
- Métricas de assinaturas ativas, teste grátis, bloqueados.
- Liberação de acesso gratuito para divulgadores.
- Busca e filtro de usuários por nome, e-mail, granja.

---

## 3. FUNCIONALIDADES CORE E DIFERENCIAIS (POR ORDEM DE IMPORTÂNCIA)

> **Prioridade de destaque no site**: Do topo para baixo, as features que mais atraem e convertem clientes.

### 🔝 NÍVEL 1 — HOOK PRINCIPAL (Above the fold, Hero Section)

| # | Funcionalidade | Por que é importante | Benefício para Cliente |
|---|---|---|---|
| 1 | **Dashboard com KPIs em Tempo Real** | Resumo visual imediato da "saúde" da granja | "Veja exatamente como está sua produção, lucro e mortalidade em 10 segundos" |
| 2 | **Formulação de Ração Balanceada com Verificação Nutricional Automática** | Diferencial exclusivo, nenhum concorrente de mesmo preço oferece | "Pare de perder dinheiro com ração mal balanceada — o sistema aprova ou corrige sua fórmula" |
| 3 | **Taxa de Postura e Conversão Alimentar Calculadas Automaticamente** | Indicadores que definem o lucro ou prejuízo | "Sabe quanto cada real em ração te devolve em ovos? Nós calculamos para você" |

### 🔥 NÍVEL 2 — DIFERENCIAIS COMPETITIVOS

| # | Funcionalidade | Por que é importante | Benefício para Cliente |
|---|---|---|---|
| 4 | **Recomendações Inteligentes Personalizadas (Clima + Lote)** | IA prática que realmente ajuda no dia a dia | "Alertas do tipo: 'Hoje fará 34°C — aumente a água em 20% e ajuste a ração'" |
| 5 | **Calendário Vacinal Oficial MAPA/Embrapa com Alertas** | Evita perdas enormes por doenças preveníveis | "Nunca mais esqueça uma vacina ou dose de reforço — o sistema lembra por você" |
| 6 | **Calculadora de Investimento Completa (Abertura/Expansão)** | Captura iniciantes que ainda não têm granja | "Quer montar uma granja de 500 aves? Descubra exatamente quanto vai gastar antes de investir" |
| 7 | **Base de Conhecimento Técnica Offline (160+ Módulos)** | Conteúdo premium que justifica a assinatura | "Consultor técnico 24h no seu bolso — mesmo sem internet" |

### ✅ NÍVEL 3 — FEATURES ESSENCIAIS

| # | Funcionalidade | Por que é importante | Benefício para Cliente |
|---|---|---|---|
| 8 | **Gestão Financeira Integrada (Compras + Vendas)** | Clareza de lucro é o que todo produtor quer | "Saiba exatamente quanto custa cada ovo e qual seu lucro real mensal" |
| 9 | **Controle Completo de Saúde + Mortalidade com Anexos** | Segurança e histórico sanitário | "Tenha prontuário completo de cada lote — incluindo fotos de necropsias e laudos" |
| 10 | **PWA Instalável no Celular (Funciona como App Nativo)** | Produtor usa celular na granja, não computador | "Baixe na tela inicial do seu celular, não precisa de Play Store ou App Store" |
| 11 | **Módulo de Vendas com Gestão de Clientes** | Fechamento de receita e fidelização | "Controle de clientes, histórico de compras, formas de pagamento e tudo relacionado à venda" |

### 🔧 NÍVEL 4 — SUPORTE E CONFIABILIDADE

| # | Funcionalidade | Por que é importante | Benefício para Cliente |
|---|---|---|---|
| 12 | **Backups Automáticos + Restauração** | Segurança é fundamental para dados de anos de trabalho | "Seu banco de dados com backup automático — você nunca perde o histórico da sua granja" |
| 13 | **Tema Personalizável (Cores, Fonte, Modo Escuro)** | Cada produtor tem sua marca e preferência | "Deixe o sistema com a cara da SUA granja" |
| 14 | **Múltiplos Perfis de Acesso (Veterinário/Técnico)** | Profissionais podem colaborar sem mexer em finanças | "Conceda acesso ao seu veterinário apenas para a área de saúde — segurança total" |
| 15 | **Relatórios Exportáveis em PDF/Excel/CSV** | Declaração de imposto, contabilidade, bancos | "Exporte relatórios completos para seu contador ou banco, em qualquer formato" |
| 16 | **Monitoramento de Clima Integrado** | Clima impacta diretamente produção e saúde | "Saiba a previsão do tempo na sua cidade sem sair do app — e o que fazer a respeito" |
| 17 | **Autenticação com Dois Fatores (MFA)** | Segurança extra de dados | "Mais uma camada de proteção para suas informações" |
| 18 | **Solução de Problemas (Problemas Comuns + Causas + Soluções)** | Ajuda prática quando o produtor está desesperado | "Postura caiu? Encontre a causa e a solução em menos de 1 minuto" |

---

## 4. PERFIS DE USUÁRIOS E CASOS DE USO

### 4.1 Perfis de Usuários Principais

| Perfil | Descrição | Dores/Motivações | Tipo de Conteúdo que Resgata no Site |
|---|---|---|---|
| **👨‍🌾 Produtor Caipira Pequeno** | 50-1.000 aves, granja familiar, vende ovos direto ao consumidor em feiras/clientes de bairro. Usa celular como ferramenta principal. | Planilhas que não funcionam, não sabe se tem lucro real, tem dúvidas técnicas de manejo. | Hero simple, depoimento de mesmo perfil, funcionalidades de KPI e formulação. |
| **👩‍🌾 Produtor Médio Profissional** | 1.000-20.000 aves, tem funcionários, vende para mercados e distribuidores. Faz controle parcial em planilha. | Perda de controle de lotes, mortalidade alta sem explicação, necessidade de indicadores, formulação de ração própria. | Estudos de caso produtividade, módulo formulação, financeiro, relatórios. |
| **🚜 Empreendedor Iniciante** | Ainda não tem granja, quer investir, pesquisando custos e viabilidade. | Não sabe por onde começar, medo de investir errado, precisa de planejamento. | Calculadora investimento (demonstração!), base conhecimento, plano inicial. |
| **🏭 Produtor Escala Grande** | >20.000 aves, sistema semi-intensivo ou caipira premium. | Precisa de controle por galpão/lote, rastreabilidade sanitária, relatórios gerenciais. | Módulos Saúde+Mortalidade+Galpões, backups, múltiplos acessos. |
| **👨‍⚕️ Veterinário/Técnico Divulgador** | Profissional autônomo que atende múltiplas granjas. | Ferramenta de trabalho padronizada, pode ganhar acesso gratuito por indicação. | Seção "Para Profissionais", programa divulgador. |

### 4.2 Casos de Uso Mais Comuns (Cenários do Dia a Dia)

#### **Caso 1: O "Dia a Dia" no Manejo**
**Cenário**: Maria tem 300 galinhas caipiras. Toda manhã, ela coleta os ovos. Ao invés de anotar em um caderno, ela abre o Granja de Bolso, toca em "Registro de Manejo - Manhã", coloca: 230 ovos coletados, 6 danificados, 150kg ração, peso médio 58g, tamanho M.
**Resultado**: O sistema calcula: taxa de postura de 76.6% no dia, conversão alimentar, e compara com os últimos 7 dias. Maria sabe imediatamente se a produção está OK ou não.

#### **Caso 2: Formulação de Ração Econômica**
**Cenário**: João quer fazer ração própria para reduzir custos. Ele entra no módulo de formulação, seleciona "Fase de Postura", adiciona: 60% milho, 25% farelo de soja, 8% calcário, 5% fosfato, 2% pré-mistura.
**Resultado**: Sistema calcula automaticamente: Proteína=16.8% (Meta: 16-18% → ✅ Adequado), Energia=2850 kcal/kg (✅), Cálcio=3.9% (Meta:3.5-4.2% → ✅), Fósforo Disponível=0.42% (✅). João tem confiança que a ração está balanceada.

#### **Caso 3: Alerta de Vacinação que Evitou Perda**
**Cenário**: Carlos cadastrou um lote de pintinhos há 14 dias. O sistema, com base no calendário vacinal oficial para caipira em MG, cria alerta: "⚠️ Hoje é dia de vacina contra Bouba (aplicação punção asa) — URGENTE".
**Resultado**: Carlos aplica a vacina no dia certo. Sem esse lembrete, ele poderia esquecer e ter um surto de bouba 2 meses depois, com mortalidade de até 20% do lote.

#### **Caso 4: Descobrindo que tinha Lucro**
**Cenário**: Ana vendia 2.000 dúzias de ovos por mês e "achava" que tinha lucro, mas nunca sabia quanto. Ela cadastrou todas as compras (ração, aves, vacinas, funcionário) e todas as vendas no sistema por 3 meses.
**Resultado**: Financeiro mostrou: Receita R$ 18.400, Despesas R$ 12.600 → Lucro Líquido de R$ 5.800/mês (31.5%). Além disso, o sistema mostrou que a categoria "ração" era 57% dos gastos — e Ana passou a formular ração própria, aumentando a margem para 42%.

#### **Caso 5: Planejamento de Nova Granja**
**Cenário**: Pedro quer abrir uma granja de 1.000 galinhas caipiras poedeiras, mas não tem ideia de custo. Ele usa a Calculadora de Investimentos: 1.000 aves, sistema caipira, piquete recomendado, inclui mão de obra e legalização.
**Resultado**: Sistema gerou lista completa com 47 itens, valor total de investimento: R$ 68.450. Dimensionamento do galpão: 167m² (10x17m), 29 comedouros, 20 bebedouros, 143 ninhos, 150 poleiros. Pedro sabe exatamente o que comprar e quanto investir.

---

## 5. FLUXOS DE USO PRINCIPAIS (PARA DEMONSTRAÇÕES VISUAIS / STORYTELLING)

### 5.1 Fluxo 1: Jornada do Iniciante — "Do Sonho ao Primeiro Ovo"
**Público-alvo do storytelling**: Empreendedores e pequenos produtores iniciantes.  
**Arco emocional**: Incerteza → Clareza → Ação → Resultado.

```
Cena 1: PROBLEMA
    → Visual: Pessoa olhando para um terreno vazio, com caderno em branco, expressão confusa.
    → Voz: "Você quer ter uma granja de ovos caipiras, mas não faz ideia POR ONDE COMEÇAR e QUANTO VAI GASTAR?"

Cena 2: DESCOBERTA DA CALCULADORA
    → Visual: Tela da Calculadora de Investimentos com dados sendo preenchidos (1000 aves, caipira).
    → Voz: "Digite quantas aves, sistema de produção, se vai ter piquete... e PRONTO."

Cena 3: PLANO DE INVESTIMENTO GERADO
    → Visual: Relatório aparecendo com valores: Galpão, equipamentos, aves, ração inicial.
    → Gráfico de pizza mostrando composição do investimento total R$ XX.XXX.
    → Voz: "Lista completa de tudo que você precisa comprar, quantidades e valor estimado. Sem surpresas."

Cena 4: GUIANDO PELO CONHECIMENTO
    → Visual: Usuário navegando na base de conhecimento. "Módulo: Cria de Pintinhos - Primeiros 21 dias".
    → Mostrando checklist prático sendo marcado.
    → Voz: "E enquanto a granja vai sendo construída, você estuda pelo MÓDULO DE CONHECIMENTO — 160 guias técnicos, passo a passo, sem internet."

Cena 5: PRIMEIRO LOTE CADASTRADO
    → Visual: Tela de cadastro de animais, data de nascimento do lote.
    → Calendário vacinal aparecendo automaticamente com alertas coloridos.
    → Voz: "Assim que chegam os pintinhos, o sistema monta o calendário vacinal OFICIAL e te avisa cada dose."

Cena 6: RESULTADO — PRIMEIROS OVOS + LUCRO
    → Visual: Dashboard comemorativo: "Primeiro ovo registrado! 🎉"
    → Gráfico de postura subindo, KPI de margem de lucro aparecendo em verde.
    → Voz: "4 meses depois: os primeiros ovos são vendidos, e você vê NO DASHBOARD exatamente o seu LUCRO REAL. De sonho a granja profissional — com Granja de Bolso."
```

### 5.2 Fluxo 2: Jornada do Produtor que Perdia Dinheiro com Ração
**Público**: Produtores que compram ração pronta ou formula no "achismo".  
**Apelo**: Economia real.

```
Cena 1: DOR
    → Produtor olha saco de ração R$ 180. Olha para o bolso.
    → "Todo mês gasto R$ 3.000 com ração. Será que esse preço é justo? Será que minhas galinhas estão comendo o que precisam?"

Cena 2: DESCOBERTA FORMULAÇÃO
    → Abre módulo Formulação. Seleciona "Postura".
    → Adiciona ingredientes: milho, farelo soja, calcário, fosfato, premix.

Cena 3: MÁGICA DA VERIFICAÇÃO NUTRICIONAL
    → Sistema mostra barras coloridas: Proteína ✅, Energia ✅, Cálcio ⚠️ (baixo).
    → Usuário ajusta calcário de 6% para 8%. Agora tudo ✅ Adequado.

Cena 4: COMPARAÇÃO DE CUSTOS
    → KPI: "Custo ração formulada: R$ 142/saco vs Ração comprada: R$ 180/saco"
    → "Economia por saco: R$ 38 → Economia mensal: R$ 760 (20 sacos) → Economia anual: R$ 9.120"

Cena 5: RESULTADO A 3 MESES
    → Gráfico: "Meses anteriores vs hoje" — taxa de postura subiu de 72% para 78%.
    → Custo por ovo caiu R$ 0,07.
    → "A Granja de Bolso pagou a assinatura 25x com a economia de ração SÓ."
```

### 5.3 Fluxo 3: Jornada do Dia Perfeito no Manejo (Mobile First)
**Público**: Qualquer produtor. Mostra usabilidade prática.

```
Visual: Toda sequência como gravação de tela de CELULAR.

07:00h — CHEGADA NO GALPÃO
    → Desbloqueia celular. Aperta ícone do app.
    → Tela Início mostra bom dia, temperatura do dia (31°C) e um alerta inteligente:
       💡 "Dia quente! Aumente disponibilidade de água em 20% e reduza ração em 5% à tarde."

07:30h — COLETA DE OVOS CONCLUÍDA
    → 2 toques: Manejo → Registrar Turno Manhã.
    → Ovos: 245 / Danificados: 8 / Ração: 148kg. Salvar.
    → Sistema imediatamente mostra "Postura hoje: 78.3% (Meta ≥75% → 🎉 Acima da meta!)"

08:15h — VERIFICAÇÃO RÁPIDA
    → Dashboard mostra:
        • 3020 ovos últimos 7 dias (↑ 3.2% vs semana anterior)
        • Mortalidade esse mês: 1.1% (excelente)
        • R$ 4.250 receitas / R$ 2.780 despesas esse mês (Lucro R$ 1.470)

13:00h — ALERTA DE VACINA
    → Notificação no celular: "⏰ Hoje: Vacina de Bronquite Infecciosa no Lote B (via água de bebida). Não esqueça de retirar a água 1h antes!"

16:00h — VENDA FECHADA
    → Cliente "Mercado São Paulo" comprou 80 dúzias.
    → Vendas → Nova Venda. Selecionar cliente, produto, quantidade: 80 dúzias × R$ 14,90 = R$ 1.192.
    → Pix recebido. Salvar.

FINAL DO DIA — PAZ MENTAL
    → Olha tela: todas atividades registradas.
    → Nada anotado em caderno, nenhuma planilha aberta.
    → "Hoje está tudo certo. Amanhã o Granja de Bolso me guia de novo."
```

---

## 6. IDENTIDADE VISUAL ATUAL DO SISTEMA

### 6.1 Logotipo
- **Arquivos disponíveis**:
  - `public/logo.png` — versão principal em fundo transparente
  - `public/logo.jpeg` — versão secundária
  - `public/icone_app_instagram_style.png` — ícone em estilo Instagram (usar como favicon/app icon)
  - `public/hero_background.png` — fundo hero com tema agrícola
- **Estilo visual do logo**: Logotipo com elementos que remetem a granja, aves e natureza.

### 6.2 Paleta de Cores Oficial do Sistema

O sistema oferece 5 paletas pré-definidas + personalização. **Para o site de divulgação, recomenda-se usar a paleta principal "Verde Tech Agro"** como padrão (remete à agropecuária, sustentabilidade, tecnologia).

#### 🟢 Paleta Primária Recomendada: Verde Tech Agro (Esmeralda)
| Elemento | Cor HEX | RGB | Uso no Site |
|---|---|---|---|
| **Primária (Principal)** | `#10B981` | `rgb(16, 185, 129)` | Botões CTA, links, ícones principais, acentos |
| **Primária Hover** | `#059669` | `rgb(5, 150, 105)` | Hover de botões, links ativos |
| **Primária Ativa** | `#047857` | `rgb(4, 120, 87)` | Clique de botão |
| **Container Suave** | `rgba(16, 185, 129, 0.08)` | `rgba(16,185,129,8%)` | Cards secundários, fundo de seções |
| **Background Principal** | `#F4FAF6` | `rgb(244, 250, 246)` | Fundo geral da página (claro) |

Paletas alternativas disponíveis (para uso em seções específicas ou testes):

#### 🔵 Paleta Azul Corporate (Azul Indigo) — Mais "SaaS / Tecnológico"
- Primária: `#3B82F6` | Hover: `#2563EB` | BG: `#F8FAFC`
- Ideal: Seções de segurança, backup, dados técnicos.

#### 🟤 Paleta Terracotta (Laranja Quente) — Mais "Rústico / Raiz"
- Primária: `#EA580C` | Hover: `#C2410C` | BG: `#FFFBF8`
- Ideal: Seções de história, produtor rural, storytelling com pegada mais "terra".

#### 🟡 Paleta Sunset (Amarelo Ouro) — Mais "Alegre / Ovos"
- Primária: `#EAB308` | Hover: `#CA8A04` | BG: `#FEFCE8`
- Ideal: Ícones de ovo, seções de resultados, comemoração de metas.

#### ⚫ Paleta Obsidian (Escuro)
- Primária: `#334155` | Hover: `#1E293B` | BG: `#0B1220`
- Ideal: Modo escuro do site, dashboard demo screenshot overlay.

### 6.3 Cores Neutras (Sempre Usar)
| Elemento | Cor | Uso |
|---|---|---|
| Texto principal | `#0F1C2B` | Títulos, corpo de texto principal |
| Texto secundário | `#64748B` | Subtítulos, descrições, legenda |
| Texto terciário | `#94A3B8` | Datas, metadados, labels leves |
| Borda / Divisor | `rgba(226, 232, 240, 0.8)` | Linhas divisórias, bordas de card |
| Branco puro | `#FFFFFF` | Cards, fundo de caixas |
| Sucesso | `#22C55E` | Indicadores positivos, lucro, "adequado" |
| Alerta | `#F59E0B` | Avisos médios, "baixo" |
| Perigo | `#EF4444` | Erros, mortalidade, "alto" |
| Informação | `#3B82F6` | Links secundários, dicas |

### 6.4 Tipografia
**Família Principal Padrão**: **Inter** — limpa, moderna, excelente leitura em telas.  
**Famílias Alternativas do Sistema**: Roboto, Outfit, Poppins, Nunito.  
**Para o site, manter Inter como principal**, com fallback para system-ui.

**Hierarquia tipográfica recomendada**:
| Elemento | Tamanho (clamp) | Peso | Exemplo |
|---|---|---|---|
| H1 — Hero | `clamp(2rem, 5vw, 3.75rem)` | 800-900 (Black/ExtraBold) | "Gerencie sua granja do bolso. Lucro real." |
| H2 — Seções | `clamp(1.5rem, 3vw, 2.5rem)` | 700-800 (Bold/ExtraBold) | "Funcionalidades que fazem diferença" |
| H3 — Subseções | `clamp(1.15rem, 2vw, 1.5rem)` | 600-700 (SemiBold/Bold) | "Formulação de Ração Balanceada" |
| Parágrafo | `clamp(0.95rem, 1.5vw, 1.125rem)` | 400-500 (Regular/Medium) | Corpo de texto |
| Label/Badge | `0.68rem` (10.88px) | 700-800, uppercase + letter-spacing | Tags, "Novo", "Gratuito 15 dias" |

### 6.5 Sistema de Design / Estilo Visual
- **Abordagem geral**: "Agro Tech Moderno" — Confiança rural + tecnologia. Não muito rústico (perde o ar profissional), não muito "frio tech" (perde a conexão com o produtor rural).
- **Border Radius**: 12px (suave) para cards, 24px+ para CTAs grandes.
- **Sombras**: Leves e naturais: `0 4px 20px rgba(15, 23, 42, 0.05)` — nada muito pesado.
- **Grid Pattern**: Sutil background grid em azul claro em seções hero (exemplo: `linear-gradient(to right, rgba(0, 93, 166, 0.03) 1px, transparent 1px)` com 20px de espaçamento).
- **Gradientes**: Em botões e cards de destaque, use tons da paleta principal. Exemplo hero bg: `linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(59, 130, 246, 0.05) 100%)`.
- **Animações**: Suaves (250ms ease). Fade-in-up para elementos na rolagem. Efeito de "glow" leve no CTA principal.
- **Ícones**: Usar biblioteca `lucide-react` (estilo do app) ou similar — linha fina, moderna.

### 6.6 Elementos Gráficos que Devem Ser Alinhados
- Screenshots do sistema demonstrando a tela REAL (Inicio/Dashboard, Manejo, Formulação, Financeiro, Conhecimento).
- Ícones do menu (aves, dinheiro, gráfico, livro, nuvem) mantidos em SVG no mesmo estilo.
- "Cores de ovo": tons amarelos que aparecem em gráficos de postura podem decorar elementos.
- Elementos rurais discretos: textura de madeira leve, folhas, galinhas estilizadas (sem caricatura).

---

## 7. REQUISITOS DE CONTEÚDO PARA O SITE DE DIVULGAÇÃO

### 7.1 Seções Obrigatórias do Site (Estrutura de Informação - Sitemap)

```
🌐 PÁGINA INICIAL (Landing Principal)
├─ Navbar fixa (com logo, menu, login, CTA "Teste Grátis")
├─ Hero Section: Hook + CTA principal + mockup do dashboard
├─ Barra de Logos/Prova Social: "Usado por produtores em XX estados brasileiros"
├─ Seção "Problemas que Resolvemos": 4 dores com ícones + descrição
├─ Seção "Funcionalidades Core": 6 features principais com cards + ícones
├─ Seção "Como Funciona": 3 passos simples (Cadastrar → Usar → Lucrar)
├─ Seção "Módulo Destaque - Formulação de Ração": Demonstrativo visual do diferencial
├─ Seção "Base de Conhecimento": Prévia das 20 categorias
├─ Seção de Depoimentos: 3-4 histórias reais com foto
├─ Seção "Para Quem É": 4 personas com ícones
├─ FAQ: 8-10 perguntas frequentes
├─ CTA Final: "Comece grátis — 15 dias, sem cartão de crédito"
└─ Footer: Links, contato, redes sociais, WhatsApp, política de privacidade

📖 SOBRE O SISTEMA (Página Secundária)
├─ Missão, Visão e Valores
├─ História do produto (por que foi criado)
├─ Equipe/Diferencial humano (suporte humano, WhatsApp)
├─ Compromissos: Segurança de dados, privacidade, atualizações

⚙️ FUNCIONALIDADES (Página Secundária — Detalhada)
├─ Todas as funcionalidades agrupadas pelos 6 grupos (Operações, Cadastro, Gestão, Monitoramento, Configurações, Admin)
├─ Screenshot por grupo funcional
├─ Tabela comparativa: "Granja de Bolso vs Planilhas vs Concorrentes caros"

💸 PLANOS E PREÇOS (Página Secundária)
├─ Comparação lado a lado dos 5 planos disponíveis:
│  • Avicultor Mensal
│  • Avicultor Trimestral (X% desconto)
│  • Avicultor Semestral (Y% desconto)
│  • Avicultor Anual (Z% desconto + destaque "MAIS VENDIDO")
│  • Avicultor Priority Mensal (suporte prioritário)
├─ Lista de inclusões em cada plano
├─ Badge "15 dias grátis em qualquer plano"
├─ FAQ de planos (reembolso, cancelamento, troca de plano)
├─ CTA para início do teste gratuito

💬 DEPOIMENTOS (Página Secundária / Ou seção integrada)
├─ 6-8 histórias completas com:
│  • Foto do produtor + nome + cidade/estado
│  • Quantidade de aves
│  • Tempo usando o sistema
│  • "Antes do Granja de Bolso vs Depois"
│  • Resultado quantificado (economia, produtividade, lucro)

📝 BLOG / CONTEÚDO (Página Secundária)
├─ Categorias: Manejo, Nutrição, Sanidade, Gestão, Investimento
├─ Lista de posts (inicialmente popular com base nos módulos de conhecimento)
├─ Estrutura de post com: imagem destaque, tempo de leitura, autor técnico
├─ CTA final "Leia mais no Granja de Bolso Pro"

📞 PÁGINA DE CONTATO
├─ Formulário: Nome, e-mail, telefone, tipo (Dúvida / Vendas / Suporte / Parceria), mensagem
├─ Informações diretas de contato:
│  • WhatsApp Suporte: (33) 99854-2100 (link direto)
│  • E-mail: granjadebolso@gmail.com
│  • Horário atendimento: Seg-Sex 8h-18h
├─ Links para redes sociais
├─ FAQ rápida de contato

🔐 PÁGINAS COMPLEMENTARES (Rodapé)
├─ Termos de Uso
├─ Política de Privacidade
├─ Política de Reembolso
├─ Página de Login / Área do Cliente (link direto para o app)
```

### 7.2 Materiais Disponíveis Já Existentes

| Tipo de Material | Arquivo(s) | Como Usar no Site |
|---|---|---|
| **Logotipos** | `public/logo.png`, `public/logo.jpeg` | Header, footer, ícones sociais |
| **Ícone App** | `public/icone_app_instagram_style.png` | Favicon, ícone PWA, thumbnail compartilhamento |
| **Imagens Hero/Produto** | `public/hero_background.png`, fotos em `public/*.jpeg` (4 arquivos de produto Instagram) | Seção hero, blog, galeria |
| **Screenshots do Sistema** | Nenhuma screenshot pronta — **serão necessárias** (ver seção abaixo) | Mostrar telas reais em todas seções de funcionalidade |
| **Base Técnica** | Arquivos em `src/data/knowledge/` (26 módulos completos) | Fonte de conteúdo para o blog |
| **Conteúdo Estrutural** | `ANALISE_COMPLETA.md`, este briefing | Textos base de funcionalidades |
| **Vídeos Demonstrativos** | Nenhum existente | Importante para conversão (ver abaixo) |
| **Casos de Sucesso** | Nenhum formalizado ainda | Estruturar depoimentos reais |
| **Planos / Preços** | Estrutura em `src/lib/billing.ts` e `src/pages/AssinaturaPage.tsx` | Base para página de planos |

### 7.3 Materiais que Precisam Ser Criados (Ação Requerida)

> **Pendências para o site ficar completo e profissional:**

| Material | Prioridade | Especificação |
|---|---|---|
| **Screenshots de alta qualidade das telas** | 🔴 ALTA | 8-12 prints em 1920x1080 e mockup mobile 360x640: Dashboard/Manejo/Formulação/Financeiro/Investimentos/Conhecimento/Clima/Assinatura |
| **Vídeo demo curto (Hero)** | 🔴 ALTA | 30-60 segundos mostrando a jornada rápida: abrir dashboard, registrar manejo, formulação, KPIs. |
| **Tours gravados por módulo** | 🟡 MÉDIA | Vídeos de 60-90s cada: Formulação, Investimentos, Conhecimento. |
| **Depoimentos gravados** | 🟡 MÉDIA | 3-4 vídeos curtos (2-3 min) de produtores reais contando sua história, + foto e texto. |
| **3 Mockups de celular com tela do app** | 🔴 ALTA | Para seção hero: 3 celulares em perspectiva mostrando Dashboard, Formulação e Conhecimento. |
| **Conteúdo inicial do Blog (10 posts)** | 🟡 MÉDIA | Baseado na base de conhecimento: "10 erros na formulação de ração", "Taxa de postura ideal: como calcular", etc. |
| **Guia PDF Gratuito (Lead Magnet)** | 🔴 ALTA | "Guia Definitivo: 7 Passos para Montar uma Granja Caipira Lucrativa do Zero" — usado para capturar e-mail. |
| **Infográficos** | 🟢 BAIXA | "Linha do tempo de vida de uma ave poedeira", "Indicadores zootécnicos ideais", "Custos da granja em %". |
| **Badges / Selos** | 🟡 MÉDIA | "15 dias grátis", "Sem cartão", "Seguro Supabase", "Suporte humano WhatsApp". |

---

## 8. CRITÉRIOS DE SUCESSO DO SITE

### 8.1 Objetivo Principal de Conversão

🎯 **OBJETIVO PRIMÁRIO**: **Captação de Leads Qualificados + Início de Teste Gratuito de 15 dias**

Cada visitante do site deve ser guiado para uma destas micro-conversões, em ordem de prioridade:
1. **⭐ TOPO**: Clicar no CTA "Começar Teste Grátis" e se cadastrar no aplicativo (conversão direta em trial).
2. **🥈 MÉDIO**: Baixar o Guia PDF Gratuito ("7 Passos para Montar sua Granja") em troca de e-mail e telefone (lead qualificado para nutrição de marketing posterior).
3. **🥉 BAIXO**: Entrar em contato por WhatsApp / Formulário de contato para tirar dúvidas antes de assinar.
4. **BASE**: Agendar demonstração personalizada com o time de vendas (para planos Priority ou grandes granjas).

### 8.2 Público-Alvo que o Site Deve Atingir

| Segmento | % Foco na Estratégia | Como atingir |
|---|---|---|
| **Produtores de aves caipiras ativos (pequeno/médio)** | 55% | Hero + funcionalidades manejo e formulação + depoimentos de iguais |
| **Empreendedores querendo abrir granja** | 25% | Calculadora investimento, blog guia inicial, lead magnet PDF |
| **Produtores de sistema intensivo buscando alternativa** | 10% | Página funcionalidades comparativas, módulo formulação |
| **Veterinários/Técnicos (potenciais divulgadores)** | 7% | Página "Para Profissionais", link programa divulgador no footer |
| **Investidores/Cooperativas analisando ferramenta** | 3% | Estudos de caso, relatórios, segurança dos dados |

### 8.3 Métricas de Desempenho Esperadas (KPIs do Site)

| Indicador | Meta Realista 3 meses | Meta Desafiadora 6 meses | Como Medir |
|---|---|---|---|
| **Tráfego Total (Visitantes únicos/mês)** | 5.000 | 15.000 | Google Analytics |
| **Taxa de Conversão → Trial** | 2,5% | 4% | (Cadastros / Visitantes) × 100 |
| **Taxa de Conversão → Lead (PDF)** | 4% | 7% | (Downloads guia / Visitantes) × 100 |
| **CPL (Custo por Lead)** | R$ 8,00 | R$ 4,50 | (Gasto tráfego pago / Leads) |
| **Taxa de Abertura do Hero CTA** | > 15% | > 22% | Heatmap + clicks |
| **Tempo Médio na Página (Landing)** | > 2:30 | > 4:00 | Google Analytics |
| **Taxa de Rejeição (Bounce Rate)** | < 45% | < 30% | Google Analytics |
| **Conversão Trial → Assinatura (M1)** | 20% | 30% | App + Stripe |
| **LTV/CAC (Clientes pagantes)** | > 3:1 | > 5:1 | Financeiro |
| **Core Web Vitals (LCP)** | < 2,5s | < 1,8s | PageSpeed Insights |
| **Mobile Responsividade** | 100% das telas sem erro | Idem | Testes 360x640 / 768x1024 / 1920x1080 |
| **Acessibilidade WCAG 2.1** | Nível AA | Nível AAA | Validação |

### 8.4 Validações Obrigatórias Antes do Go-Live
- [ ] **Mobile First**: Todas páginas renderizam perfeitamente em 360x640 (Galaxy S) e 390x844 (iPhone 12/13/14).
- [ ] **Desktop**: Layout impecável em 1920x1080 e 1440x900.
- [ ] **Navegadores**: Chrome, Safari, Firefox, Edge (últimas 2 versões).
- [ ] **Performance**: Score PageSpeed ≥ 90 em mobile e desktop.
- [ ] **Acessibilidade**: Contraste mínimo 4.5:1 para texto normal. Toda imagem tem alt. Navegável por teclado.
- [ ] **SEO Técnico**: Meta tags, OG tags, Twitter cards, sitemap.xml, robots.txt, estrutura heading H1-H6 correta.
- [ ] **WhatsApp Clicável**: Botão flutuante de WhatsApp fixo em todo site.
- [ ] **Formulários**: Funcionando e enviando leads corretamente para e-mail + planilha + CRM.
- [ ] **Links App**: Todo CTA "Teste Grátis" aponta corretamente para a URL do app.

---

## 9. REFERÊNCIAS DE SITES CONCORRENTES E DE REFERÊNCIA

> **Objetivo**: Inspirar o web designer em layouts, UX e elementos que funcionam — SEM copiar. O resultado final deve ter identidade única alinhada ao Granja de Bolso.

### 9.1 Sites de SaaS Agrícolas / Avícolas Concorrentes ou Relacionados

| Referência | URL (Pesquisar) | Pontos Positivos a Adaptar | Elementos a Evitar / Adaptar |
|---|---|---|---|
| **Granix** | granix.com.br | • Dashboard com KPIs muito claro em hero<br>• Design agro clean, verde bem usado<br>• Prova social com números de produtores<br>• Seção "Para quem é?" bem visual | • Muito corporativo — Granja de Bolso é mais acessível, menos "enterprise"<br>• Evitar linguagem muito formal |
| **AgroExcel** | agroexcel.com.br | • Foco em pequeno produtor rural<br>• Hero com problema/solução muito bem definido<br>• Cards de funcionalidade com ícones grandes<br>• Depoimentos com foto real de produtor | • Visual um pouco datado — modernizar para cá<br>• Paleta marrom/ocre não combina |
| **Avix** | avix.com.br | • Especializado em avicultura — entender nicho<br>• Seção de diferenciais de formulário nutricional<br>• Abordagem técnica mas acessível | • Visual muito tradicional/fechado — nossa identidade é mais leve e PWA |
| **FarmChat** | farmchat.io | • Design moderno, SaaS de agro tech<br>• Mobile mockups bem feitos na hero<br>• Integração WhatsApp bem destacada | • Agro mais geral — nosso nicho é 100% aves caipiras poedeiras |
| **Growliv** | growliv.com | • Startup de pecuária, visual jovem<br>• Cards coloridos por funcionalidade<br>• Gradientes suaves + fotografias de campo genuínas | • Mais gado — menos aves/ovos — usar inspiração de layout e tom de voz |

### 9.2 Sites de Referência Geral de SaaS (Não Agrícolas — Layout/UX)

| Referência | Pontos a Incorporar |
|---|---|
| **Notion** | Hero minimalista, só texto + 1 grande screenshot bem colocado. Tipografia limpa. |
| **Ramp** | Seção de features com ícones grandes e descrição concisa em 2 linhas. Background pattern sutil. |
| **Linear** | Design dark/light contrastante, animações suaves, mockup flutuante do app. |
| **Stripe** | Página de preços EXCELENTE para inspirar a página de Planos — destaques, badges, comparação. |
| **ConvertKit** | Marketing para criadores, mas tem a pegada "acessível" que queremos — produtores rurais são como "criadores de conteúdo agro". Depoimentos em destaque. |
| **Hotmart** | Páginas de vendas com storytelling de problema → solução → resultado. |

### 9.3 Referências Brasileiras de Produtos com Mismo Perfil de Público (Pequeno Empreendedor Rural/MEI)

| Referência | Inspiração |
|---|---|
| **Conta Azul** ou **Conta Simples** | Design "para pequeno empresário que não é técnico", linguagem simples, dashboard na hero, ícones coloridos. |
| **Site fazendinha urbana / produtos naturais** | Tipografia e texturas que remetem ao "campo" sem ficar caipira de caricatura — equilíbrio que queremos. |
| **Banco do Brasil / Caixa — Linha Agro** | Prova social com números do setor avícola brasileiro — podemos usar IBGE/ABPA data: "A avicultura caipira no Brasil é responsável por XX milhões de ovos/dia e R$ X bilhões/ano". |

### 9.4 O que é ÚNICO do Granja de Bolso — Sem Referência, Criar do Zero

Esses elementos **não têm similar direto** em concorrentes de mesmo preço — são nosso cartão de visitas, destaque MUITO:
1. **Calculadora de Investimento**: Nenhum concorrente low-end oferece planejamento completo de abertura de granja integrado. Criar seção hero da página Funcionalidades em torno disso.
2. **Formulação Nutricional Automática com "Adequado/Baixo/Alto"**: O diferencial mais forte. Mostrar lado a lado screenshot da formulação sendo ajustada.
3. **Base de Conhecimento Offline 160+ Módulos**: Muito maior que concorrentes. Criar visual de "estante de livros virtual" ou nuvem de tags das 20 categorias.
4. **PWA Instalável**: Produtores usam celular. Mostrar mockup com ícone na tela inicial Android/iOS.
5. **Suporte WhatsApp Humano Direto**: Chat flutuante no site e número de WhatsApp real aparecendo em todas páginas — prova social atendimento humano.

---

---

## APÊNDICE: RESUMO DE LINKS E ARQUIVOS NO PROJETO

| Item | Caminho no Projeto |
|---|---|
| Logotipo Principal | [logo.png](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/public/logo.png) |
| Ícone App Instagram | [icone_app_instagram_style.png](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/public/icone_app_instagram_style.png) |
| Background Hero | [hero_background.png](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/public/hero_background.png) |
| Sistema de Cores / Tema | [theme.ts](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/src/lib/theme.ts) |
| Paletas Completas + Tipos | [types.ts#L606-L679](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/src/types.ts#L606-L679) |
| CSS Principal / Design System | [index.css](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/src/index.css) |
| Navegação do App (Sidebar / Menus) | [Sidebar.tsx](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/src/components/Sidebar.tsx) |
| Página Inicial / Dashboard (KPI) | [InicioPage.tsx](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/src/pages/InicioPage.tsx) |
| Módulo de Manejo Completo | [ManejoPage.tsx](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/src/pages/ManejoPage.tsx) |
| Formulação de Ração | [FormulacaoPage.tsx](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/src/pages/FormulacaoPage.tsx) |
| Calculadora Investimentos | [InvestimentosPage.tsx](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/src/pages/InvestimentosPage.tsx) |
| Planos e Assinatura | [AssinaturaPage.tsx](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/src/pages/AssinaturaPage.tsx) |
| Billing / Planos Objeto | [billing.ts](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/src/lib/billing.ts) |
| Base Conhecimento (Categorias) | [index.ts](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/src/data/knowledge/index.ts) |
| Relatórios / Gráficos | [RelatoriosPage.tsx](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/src/pages/RelatoriosPage.tsx) |
| Análise Técnica Completa | [ANALISE_COMPLETA.md](file:///d:/TRABALHOS%20DE%20PROGRAMAÇÃO/GRANJA%20DE%20BOLSO%203.1/ANALISE_COMPLETA.md) |

---

**FIM DO BRIEFING — VERSÃO 1.0**

Dúvidas sobre qualquer seção acima devem ser levantadas antes do início do desenvolvimento visual.
