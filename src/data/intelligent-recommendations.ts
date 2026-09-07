import {
  RecommendationFlow,
  HeaterType,
  IntelligentRecommendationContext,
  PersonalizedTip,
  Question,
} from '@/types';
import { getPhaseByAge } from '@/lib/manejo';

export const heaterTypeQuestion: Question = {
  id: 'heaterType',
  text: 'Qual tipo de aquecedor você está usando para este lote?',
  type: 'single_choice',
  options: [
    { value: 'campainha_eletrica', label: 'Campainha Elétrica' },
    { value: 'campainha_gas', label: 'Campainha a Gás' },
    { value: 'aquecedor_infravermelho', label: 'Aquecedor Infravermelho' },
    { value: 'radiador_oleo', label: 'Radiador a Óleo' },
    { value: 'nenhum', label: 'Nenhum (ainda não instalado)' },
    { value: 'outro', label: 'Outro' },
  ],
};

export const waterSystemQuestion: Question = {
  id: 'waterSystem',
  text: 'Qual sistema de bebedouro você está utilizando?',
  type: 'single_choice',
  options: [
    { value: 'nipple', label: 'Bebedouro Nipple' },
    { value: 'calha', label: 'Calha Comum' },
    { value: 'balde', label: 'Balde/Cocho' },
    { value: 'misto', label: 'Sistema Misto' },
  ],
};

export const spaceQuestion: Question = {
  id: 'spaceType',
  text: 'Qual tipo de sistema de criação você utiliza?',
  type: 'single_choice',
  options: [
    { value: 'confinado', label: 'Confinado (Galpão fechado)' },
    { value: 'pasto', label: 'Pasto/Área externa' },
    { value: 'misto', label: 'Sistema Misto' },
  ],
};

export const lightingQuestion: Question = {
  id: 'lighting',
  text: 'Qual sistema de iluminação você utiliza?',
  type: 'single_choice',
  options: [
    { value: 'natural', label: 'Apenas luz natural' },
    { value: 'artificial', label: 'Iluminação artificial complementar' },
    { value: 'misto', label: 'Sistema misto' },
  ],
};

export const collectionQuestion: Question = {
  id: 'collectionFrequency',
  text: 'Com que frequência você coleta os ovos?',
  type: 'single_choice',
  options: [
    { value: '1x', label: '1 vez ao dia' },
    { value: '2x', label: '2 vezes ao dia' },
    { value: '3x', label: '3 vezes ao dia' },
  ],
};

export const criaRecommendationFlow: RecommendationFlow = {
  id: 'cria',
  name: 'Manejo de Pintinhos Recém-chegados',
  triggers: (ctx) => {
    const phase = getPhaseByAge(ctx.ageDays);
    return phase === 'inicial_1_21';
  },
  questions: [heaterTypeQuestion],
  getRecommendations: (ctx, answers): PersonalizedTip[] => {
    const tips: PersonalizedTip[] = [];
    const heaterType = answers.heaterType as HeaterType | undefined;
    const temp = ctx.weatherData?.temperature;
    const age = ctx.ageDays;

    // Base tip: temperature guidelines based on age
    const getTargetTemp = (days: number) => {
      if (days <= 3) return 32;
      if (days <= 7) return 30;
      if (days <= 14) return 28;
      if (days <= 21) return 26;
      return 24;
    };
    const targetTemp = getTargetTemp(age);

    tips.push({
      id: 'temp-alvo',
      title: `Temperatura Alvo: ${targetTemp}°C`,
      content: `Para pintinhos com ${age} dias de idade, mantenha a temperatura de conforto térmico em aproximadamente ${targetTemp}°C. Verifique o comportamento das aves: se estiverem amontoadas, está frio; se estiverem distantes da fonte de calor, está quente.`,
      priority: 'alta',
      category: 'aquecimento',
      sourceModule: 'cria',
    });

    // Heater-specific tips
    if (heaterType === 'campainha_eletrica') {
      tips.push({
        id: 'campainha-eletrica',
        title: 'Dicas para Campainha Elétrica',
        content:
          '1. Verifique regularmente se todas as lâmpadas estão acesas.\n2. Mantenha a campainha a uma altura de 40-50cm do nível da cama.\n3. Instale termostato para controle automático.\n4. Sempre tenha campainhas reserva ou sistema alternativo.',
        priority: 'alta',
        category: 'aquecimento',
        sourceModule: 'instalacoes',
      });
    } else if (heaterType === 'campainha_gas') {
      tips.push({
        id: 'campainha-gas',
        title: 'Dicas para Campainha a Gás',
        content:
          '1. Garanta ventilação adequada para evitar acumulação de CO2 e umidade excessiva.\n2. Verifique conexões de gás regularmente para evitar vazamentos.\n3. Instale detector de gás no galpão.\n4. Mantenha cilindros em área segura e ventilada.',
        priority: 'alta',
        category: 'aquecimento',
        sourceModule: 'instalacoes',
      });
    } else if (heaterType === 'aquecedor_infravermelho') {
      tips.push({
        id: 'infravermelho',
        title: 'Dicas para Aquecedor Infravermelho',
        content:
          '1. Distribua uniformemente os aquecedores para evitar pontos frios.\n2. Limpe regularmente os refletores para manter a eficiência.\n3. Verifique a temperatura no nível das aves, não no teto.',
        priority: 'media',
        category: 'aquecimento',
        sourceModule: 'instalacoes',
      });
    } else if (heaterType === 'nenhum') {
      tips.push({
        id: 'sem-aquecedor',
        title: 'Atenção: Sem Sistema de Aquecimento',
        content:
          'É fundamental instalar um sistema de aquecimento para pintinhos recém-chegados! Eles não regulam sua própria temperatura e morrerão rapidamente sem aquecimento adequado.',
        priority: 'alta',
        category: 'aquecimento',
        sourceModule: 'cria',
      });
    }

    // Weather-based tips
    if (temp !== undefined) {
      if (temp < 25) {
        tips.push({
          id: 'temp-baixa',
          title: 'Alerta: Temperatura Ambiente Baixa',
          content: `A temperatura ambiente é ${Math.round(temp)}°C. Aumente a potência dos aquecedores e verifique se as cortinas estão fechadas corretamente.`,
          priority: 'alta',
          category: 'aquecimento',
        });
      } else if (temp > 35) {
        tips.push({
          id: 'temp-alta',
          title: 'Atenção: Temperatura Ambiente Alta',
          content: `A temperatura ambiente é ${Math.round(temp)}°C. Reduza a potência dos aquecedores e aumente a ventilação gradual para evitar estresse térmico.`,
          priority: 'media',
          category: 'aquecimento',
        });
      }
    }

    // General cria tips
    tips.push({
      id: 'agua-pintinhos',
      title: 'Hidratação Prioritária',
      content: 'Garanta que as aves encontrem água facilmente nas primeiras 24h. Mergulhe os bicos das pintinhas na bebedouro para ensiná-las a beber.',
      priority: 'alta',
      category: 'nutricao',
      sourceModule: 'manejo-da-agua',
    });

    tips.push({
      id: 'cama-cria',
      title: 'Cama de Qualidade',
      content: 'Mantenha a cama sempre seca e fofa. Troque áreas úmidas regularmente para evitar problemas de perna e doenças.',
      priority: 'media',
      category: 'instalacoes',
    });

    return tips.sort((a, b) => {
      const priorityOrder: Record<string, number> = { alta: 0, media: 1, baixa: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  },
};

// Fase Crescimento 1 (22-42 dias)
export const crescimento1RecommendationFlow: RecommendationFlow = {
  id: 'crescimento1',
  name: 'Fase Crescimento 1 (22-42 dias)',
  triggers: (ctx) => {
    const phase = getPhaseByAge(ctx.ageDays);
    return phase === 'crescimento_1_22_42';
  },
  questions: [waterSystemQuestion],
  getRecommendations: (ctx, answers): PersonalizedTip[] => {
    const tips: PersonalizedTip[] = [];
    const waterSystem = answers.waterSystem as string | undefined;
    const temp = ctx.weatherData?.temperature;
    const humidity = ctx.weatherData?.humidity;
    const age = ctx.ageDays;

    // Phase-specific nutrition guidance
    tips.push({
      id: 'nutricao-crescimento1',
      title: 'Nutrição Fase Crescimento 1',
      content: `Nesta fase (22-42 dias), o consumo é de 60g/ave/dia. Proteína deve estar entre 19-21% e energia entre 2850-3050 kcal/kg. Aumente gradualmente o espaço disponível para evitar estresse.`,
      priority: 'alta',
      category: 'nutricao',
      sourceModule: 'nutricao',
    });

    // Water system specific tips
    if (waterSystem === 'nipple') {
      tips.push({
        id: 'bebedouro-nipple',
        title: 'Dicas para Bebedouro Nipple',
        content: '1. Verifique altura dos bicos (deve estar na altura do pescoço das aves).\n2. Limpe bicos semanalmente para evitar obstrução.\n3. Ajuste pressão de água conforme o crescimento das aves.\n4. Tenha sistema reserva em caso de falha.',
        priority: 'alta',
        category: 'nutricao',
        sourceModule: 'manejo-da-agua',
      });
    } else if (waterSystem === 'calha') {
      tips.push({
        id: 'bebedouro-calha',
        title: 'Dicas para Calha de Bebedouro',
        content: '1. Mantenha água limpa e fresca, trocando diariamente.\n2. Verifique vazamentos e nível constante.\n3. Proteja contra contaminação com fezes.\n4. Considere upgrade para nipple para maior higiene.',
        priority: 'media',
        category: 'nutricao',
        sourceModule: 'manejo-da-agua',
      });
    }

    // Weather-based tips
    if (temp !== undefined) {
      if (temp < 18) {
        tips.push({
          id: 'temp-baixa-crescimento1',
          title: 'Alerta: Temperatura Baixa',
          content: `A temperatura é ${Math.round(temp)}°C. Nesta fase, aves já regulam melhor temperatura, mas ainda precisam de proteção contra frio extremo. Feche cortinas laterais durante a noite.`,
          priority: 'alta',
          category: 'instalacoes',
        });
      } else if (temp > 32) {
        tips.push({
          id: 'temp-alta-crescimento1',
          title: 'Alerta: Estresse Térmico',
          content: `A temperatura é ${Math.round(temp)}°C. Aumente ventilação, ligue ventiladores e reduza densidade se necessário. Fornecer água fresca é essencial.`,
          priority: 'alta',
          category: 'instalacoes',
        });
      }
    }

    if (humidity !== undefined && humidity > 75) {
      tips.push({
        id: 'umidade-alta',
        title: 'Alerta: Umidade Elevada',
        content: `Umidade está em ${humidity}%. Revire a cama e adicione material seco. Alta umidade favorece doenças respiratórias e proliferação de cascudinhos.`,
        priority: 'alta',
        category: 'sanidade',
        sourceModule: 'sanidade',
      });
    }

    // Space management
    tips.push({
      id: 'espaco-crescimento1',
      title: 'Gerenciamento de Espaço',
      content: `Com ${age} dias, as aves precisam de mais espaço. Densidade ideal: 8-10 aves/m² para sistema caipira. Divida lotes grandes se necessário.`,
      priority: 'media',
      category: 'instalacoes',
      sourceModule: 'instalacoes',
    });

    tips.push({
      id: 'pesagem-crescimento1',
      title: 'Controle de Peso',
      content: 'Comece a pesar amostras semanais (5% do lote). Peso alvo aos 42 dias: aproximadamente 1.2-1.4kg para linhagens caipiras.',
      priority: 'media',
      category: 'geral',
      sourceModule: 'indicadores-zootecnicos',
    });

    return tips.sort((a, b) => {
      const priorityOrder: Record<string, number> = { alta: 0, media: 1, baixa: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  },
};

// Fase Crescimento 2 (43-105 dias)
export const crescimento2RecommendationFlow: RecommendationFlow = {
  id: 'crescimento2',
  name: 'Fase Crescimento 2 (43-105 dias)',
  triggers: (ctx) => {
    const phase = getPhaseByAge(ctx.ageDays);
    return phase === 'crescimento_2_43_105';
  },
  questions: [spaceQuestion],
  getRecommendations: (ctx, answers): PersonalizedTip[] => {
    const tips: PersonalizedTip[] = [];
    const spaceType = answers.spaceType as string | undefined;
    const temp = ctx.weatherData?.temperature;
    const age = ctx.ageDays;

    // Phase-specific nutrition guidance
    tips.push({
      id: 'nutricao-crescimento2',
      title: 'Nutrição Fase Crescimento 2',
      content: `Nesta fase (43-105 dias), o consumo aumenta para 90g/ave/dia. Proteína reduz para 17-19% e energia para 2800-3000 kcal/kg. Fibras podem ser aumentadas gradualmente.`,
      priority: 'alta',
      category: 'nutricao',
      sourceModule: 'nutricao',
    });

    // Space type specific tips
    if (spaceType === 'pasto' || spaceType === 'misto') {
      tips.push({
        id: 'pasto-crescimento2',
        title: 'Manejo em Pasto',
        content: '1. Rotação diária dos piquetes para evitar degradação excessiva.\n2. Fornecer sombra natural ou artificial.\n3. Verificar presença de plantas tóxicas.\n4. Vacinar contra doenças de pastejo.',
        priority: 'alta',
        category: 'instalacoes',
        sourceModule: 'manejo-de-piquetes',
      });
    } else if (spaceType === 'confinado') {
      tips.push({
        id: 'confinado-crescimento2',
        title: 'Manejo Confinado',
        content: '1. Densidade ideal: 6-8 aves/m².\n2. Ventilação constante é essencial.\n3. Controle rigoroso de poeira e amônia.\n4. Enriquecimento ambiental (poleiros, ninhos).',
        priority: 'alta',
        category: 'instalacoes',
        sourceModule: 'instalacoes',
      });
    }

    // Weather-based tips
    if (temp !== undefined) {
      if (temp < 15) {
        tips.push({
          id: 'temp-baixa-crescimento2',
          title: 'Alerta: Frio Extremo',
          content: `A temperatura é ${Math.round(temp)}°C. Aves nesta fase são mais resistentes, mas temperaturas abaixo de 15°C afetam o consumo. Aumente densidade no galpão temporariamente.`,
          priority: 'media',
          category: 'instalacoes',
        });
      } else if (temp > 35) {
        tips.push({
          id: 'temp-alta-crescimento2',
          title: 'Alerta: Calor Intenso',
          content: `A temperatura é ${Math.round(temp)}°C. Ventilação forçada é essencial. Reduza ração nos horários mais quentes e fornecer água gelada se possível.`,
          priority: 'alta',
          category: 'instalacoes',
        });
      }
    }

    // Uniformity management
    tips.push({
      id: 'uniformidade-crescimento2',
      title: 'Controle de Uniformidade',
      content: `Uniformidade ideal acima de 80%. Com ${age} dias, desuniformidade indica problemas de alimentação, espaço ou saúde. Separe aves menores em lote de recuperação.`,
      priority: 'media',
      category: 'geral',
      sourceModule: 'indicadores-zootecnicos',
    });

    tips.push({
      id: 'cama-crescimento2',
      title: 'Manejo de Cama',
      content: 'Cama deve ser revirada semanalmente. Se houver excesso de umidade, adicionar material seco e considerar troca parcial.',
      priority: 'media',
      category: 'instalacoes',
      sourceModule: 'instalacoes',
    });

    return tips.sort((a, b) => {
      const priorityOrder: Record<string, number> = { alta: 0, media: 1, baixa: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  },
};

// Fase Pré-postura (106-126 dias)
export const prePosturaRecommendationFlow: RecommendationFlow = {
  id: 'prePostura',
  name: 'Fase Pré-postura (106-126 dias)',
  triggers: (ctx) => {
    const phase = getPhaseByAge(ctx.ageDays);
    return phase === 'pre_postura_106_126';
  },
  questions: [lightingQuestion],
  getRecommendations: (ctx, answers): PersonalizedTip[] => {
    const tips: PersonalizedTip[] = [];
    const lighting = answers.lighting as string | undefined;
    const temp = ctx.weatherData?.temperature;
    const age = ctx.ageDays;

    // Phase-specific nutrition guidance
    tips.push({
      id: 'nutricao-prepostura',
      title: 'Nutrição Fase Pré-postura',
      content: `Nesta fase (106-126 dias), consumo é 100g/ave/dia. Aumentar cálcio para 2.0-2.5% é essencial para preparação dos ossos e casca dos ovos. Proteína reduz para 16-18%.`,
      priority: 'alta',
      category: 'nutricao',
      sourceModule: 'nutricao',
    });

    // Lighting specific tips
    if (lighting === 'natural' || lighting === 'misto') {
      tips.push({
        id: 'iluminacao-natural',
        title: 'Preparação para Iluminação',
        content: '1. Mantenha janelas limpas para máxima entrada de luz.\n2. Comece a estender fotoperíodo gradualmente para 14-16 horas.\n3. Evite sombreamento excessivo no galpão.',
        priority: 'alta',
        category: 'instalacoes',
        sourceModule: 'instalacoes',
      });
    } else if (lighting === 'artificial') {
      tips.push({
        id: 'iluminacao-artificial',
        title: 'Programa de Luz Artificial',
        content: '1. Estabeleça fotoperíodo de 14-16 horas diárias.\n2. Use LEDs de espectro adequado (2700-3000K).\n3. Timer automático para consistência.\n4. Intensidade de 10-20 lux no nível das aves.',
        priority: 'alta',
        category: 'instalacoes',
        sourceModule: 'instalacoes',
      });
    }

    // Nest preparation
    tips.push({
      id: 'ninhos-prepostura',
      title: 'Preparação de Ninhos',
      content: 'Instale ninhos individuais ou ninheiros coletivos. Use material seco e limpo (maravalha, palha, serragem). 1 ninho para cada 4-5 galinhas.',
      priority: 'alta',
      category: 'instalacoes',
      sourceModule: 'producao-de-ovos',
    });

    // Weather-based tips
    if (temp !== undefined) {
      if (temp < 18) {
        tips.push({
          id: 'temp-baixa-prepostura',
          title: 'Alerta: Temperatura Baixa',
          content: `A temperatura é ${Math.round(temp)}°C. Temperaturas baixas nesta fase podem atrasar o início da postura. Aquecedores leves podem ser necessários à noite.`,
          priority: 'media',
          category: 'instalacoes',
        });
      } else if (temp > 30) {
        tips.push({
          id: 'temp-alta-prepostura',
          title: 'Alerta: Estresse por Calor',
          content: `A temperatura é ${Math.round(temp)}°C. Calor excessivo reduz o consumo e pode afetar o desenvolvimento do trato reprodutivo. Ventilação máxima essencial.`,
          priority: 'alta',
          category: 'instalacoes',
        });
      }
    }

    tips.push({
      id: 'pesagem-prepostura',
      title: 'Controle de Peso Final',
      content: 'Peso alvo aos 126 dias: aproximadamente 1.8-2.2kg para linhagens caipiras. Galinhas abaixo do peso podem ter atraso na postura.',
      priority: 'media',
      category: 'geral',
      sourceModule: 'indicadores-zootecnicos',
    });

    return tips.sort((a, b) => {
      const priorityOrder: Record<string, number> = { alta: 0, media: 1, baixa: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  },
};

// Fase Postura (a partir de 127 dias)
export const posturaRecommendationFlow: RecommendationFlow = {
  id: 'postura',
  name: 'Fase Postura (a partir de 127 dias)',
  triggers: (ctx) => {
    const phase = getPhaseByAge(ctx.ageDays);
    return phase === 'postura';
  },
  questions: [collectionQuestion],
  getRecommendations: (ctx, answers): PersonalizedTip[] => {
    const tips: PersonalizedTip[] = [];
    const collectionFrequency = answers.collectionFrequency as string | undefined;
    const temp = ctx.weatherData?.temperature;
    const humidity = ctx.weatherData?.humidity;
    const age = ctx.ageDays;

    // Phase-specific nutrition guidance
    tips.push({
      id: 'nutricao-postura',
      title: 'Nutrição Fase Postura',
      content: `Nesta fase, consumo é 115g/ave/dia. Cálcio deve estar em 3.5-4.0% para produção de ovos com casca forte. Proteína 16.5-18.5%. Suplementação de cálcio pode ser necessária.`,
      priority: 'alta',
      category: 'nutricao',
      sourceModule: 'nutricao',
    });

    // Collection frequency tips
    if (collectionFrequency === '1x') {
      tips.push({
        id: 'coleta-1x',
        title: 'Melhoria na Frequência de Coleta',
        content: 'Coletar apenas 1 vez ao dia pode aumentar quebra de ovos e sujeira. Considere coletar pelo menos 2 vezes ao dia para melhor qualidade.',
        priority: 'media',
        category: 'producao',
        sourceModule: 'producao-de-ovos',
      });
    } else if (collectionFrequency === '2x' || collectionFrequency === '3x') {
      tips.push({
        id: 'coleta-otima',
        title: 'Excelente Frequência de Coleta',
        content: 'Coletar 2-3 vezes ao dia é ideal! Reduz quebra, sujeira e melhora a qualidade dos ovos. Mantenha horários consistentes.',
        priority: 'baixa',
        category: 'producao',
        sourceModule: 'producao-de-ovos',
      });
    }

    // Egg quality tips
    tips.push({
      id: 'qualidade-ovos',
      title: 'Controle de Qualidade de Ovos',
      content: '1. Coletar ovos diariamente, evitar acúmulo.\n2. Ovos muito sujos devem ser descartados.\n3. Armazenar em local fresco e seco.\n4. Rotacionar ninhos regularmente.',
      priority: 'alta',
      category: 'producao',
      sourceModule: 'producao-de-ovos',
    });

    // Weather-based tips
    if (temp !== undefined) {
      if (temp > 30) {
        tips.push({
          id: 'temp-alta-postura',
          title: 'Alerta: Calor na Postura',
          content: `A temperatura é ${Math.round(temp)}°C. Calor extremo reduz significativamente a produção de ovos. Ventilação máxima, água fresca e ração nos horários mais frescos são essenciais.`,
          priority: 'alta',
          category: 'instalacoes',
        });
      } else if (temp < 15) {
        tips.push({
          id: 'temp-baixa-postura',
          title: 'Alerta: Frio na Postura',
          content: `A temperatura é ${Math.round(temp)}°C. Frio pode reduzir consumo e produção. Verifique se há correntes de ar no galpão.`,
          priority: 'media',
          category: 'instalacoes',
        });
      }
    }

    if (humidity !== undefined && humidity > 80) {
      tips.push({
        id: 'umidade-alta-postura',
        title: 'Alerta: Umidade na Postura',
        content: `Umidade em ${humidity}% afeta a qualidade da casca dos ovos. Aumente ventilação e revire a cama. Umidade excessiva favorece bactérias.`,
        priority: 'alta',
        category: 'sanidade',
        sourceModule: 'sanidade',
      });
    }

    // Molting management
    if (age > 500) {
      tips.push({
        id: 'muda-postura',
        title: 'Gestão de Muda',
        content: 'Após ~500 dias, galinhas podem entrar em muda natural. Considera muda forçada sincronizada para uniformizar produção. Consulte técnico especializado.',
        priority: 'media',
        category: 'geral',
        sourceModule: 'producao-de-ovos',
      });
    }

    // Calcium supplementation
    tips.push({
      id: 'suplemento-calcio',
      title: 'Suplementação de Cálcio',
      content: 'Se houver ovos com casca fina, considere suplementar calcário ou farinha de ostras na ração. Consulte um nutricionista para dosagem correta.',
      priority: 'media',
      category: 'nutricao',
      sourceModule: 'nutricao',
    });

    return tips.sort((a, b) => {
      const priorityOrder: Record<string, number> = { alta: 0, media: 1, baixa: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  },
};

// Updated: All recommendation flows implemented
export const recommendationFlows: RecommendationFlow[] = [
  criaRecommendationFlow,
  crescimento1RecommendationFlow,
  crescimento2RecommendationFlow,
  prePosturaRecommendationFlow,
  posturaRecommendationFlow,
];

export const findApplicableFlows = (ctx: IntelligentRecommendationContext): RecommendationFlow[] => {
  return recommendationFlows.filter((flow) => flow.triggers(ctx));
};
