import type { EditionPlan } from "./edition";

/**
 * Textos e fotos do desenho de dezembro de 2026, em pares [valor antigo, valor novo].
 * O valor antigo é o que estava publicado em 25/12/2026. Ver docs/CONTENT-MODEL.md.
 */
export const edition: EditionPlan = {
  id: "2026-12",
  settings: {
    logo_url: ["https://euvwkkmkkunuimbrfpds.supabase.co/storage/v1/object/public/cq-media/24a33d24-568f-44c1-a08d-81ad6413d230/identity-originals/6870eac1-cd2e-4189-8960-ff2a29eab55a.svg", "/assets/marca-nude.svg"],
    favicon_url: ["https://euvwkkmkkunuimbrfpds.supabase.co/storage/v1/object/public/cq-media/24a33d24-568f-44c1-a08d-81ad6413d230/identity-variants/aa1fda98-a6b9-47a3-91df-5514edf84864.png", "/favicon.svg"],
    address_line: ["Rua Ribeiro de Brito, 554 — Boa Viagem", "Rua Ribeiro de Brito, 554, Boa Viagem"],
    footer_text: ["Resultados variam conforme avaliação individual e resposta de cada pessoa.", "Os resultados variam de pessoa para pessoa."],
  },
  hero: {
    title: ["Realce sua beleza com tratamentos estéticos personalizados.", "Sua pele\nvista\nde perto"],
    subtitle: ["Tecnologia avançada, protocolos exclusivos e atendimento humanizado para ajudar você a conquistar mais autoestima, confiança e bem-estar.", "Estética facial e corporal em Boa Viagem, com hora marcada."],
    primary_cta: ["Agendar pelo WhatsApp", "Marcar uma avaliação"],
    image_url: ["https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=2200&q=88", "/assets/fotos/abertura.jpg"],
    cutout_url: ["", "/assets/fotos/abertura-recorte.webp"],
    mobile_image_url: ["", "/assets/fotos/abertura-celular.jpg"],
    share_image_url: ["", "/og.jpg"],
    footer_title: ["", "Marque a sua avaliação"],
    footer_note: ["", "A clínica responde pelo WhatsApp com os horários livres."],
  },
  sections: {
    needs: {
      fields: {
        is_enabled: [true, false],
      },
    },
    process: {
      fields: {
        is_enabled: [true, false],
      },
    },
    procedures: {
      fields: {
        title: ["Tratamentos escolhidos de acordo com a sua necessidade.", "Tratamentos para o rosto"],
        subtitle: ["A indicação final é definida somente após uma avaliação individual.", ""],
      },
      content: {
        body_title: ["", "Tratamentos para o corpo"],
      },
    },
    about: {
      fields: {
        title: ["Catarina Queiroz", "Quem atende é a Catarina"],
        subtitle: ["Graduada em Estética e Cosmetologia, Catarina Queiroz é especialista em tratamentos faciais e corporais, dedicando sua carreira ao desenvolvimento da autoestima e do bem-estar de seus pacientes.\n\nCom experiência em estética avançada, desenvolveu seu próprio método de Drenagem HD, hoje um dos procedimentos de maior destaque da clínica. Atua com protocolos personalizados, unindo tecnologia, técnicas modernas e um atendimento humanizado para oferecer resultados seguros e naturais.\n\n\nSeu compromisso é proporcionar tratamentos de alta qualidade que valorizem a beleza de cada paciente, promovendo mais confiança, saúde e qualidade de vida por meio da estética.", "Catarina Queiroz é graduada em Estética e Cosmetologia e faz tratamentos de rosto e de corpo na clínica de Boa Viagem."],
      },
      content: {
        body: ["Seu atendimento é conduzido com escuta, transparência e indicação responsável, respeitando as características, os objetivos e o ritmo de cada pessoa.", "Na primeira conversa você conta o que incomoda, como é a sua rotina e o que já fez na pele. A Catarina explica as opções, diz o que esperar de cada uma e monta o plano com você. Depois do atendimento, passa os cuidados para fazer em casa."],
        image_url: ["https://euvwkkmkkunuimbrfpds.supabase.co/storage/v1/object/public/cq-media/24a33d24-568f-44c1-a08d-81ad6413d230/sections-variants/36242939-6e86-47d5-9ec4-6746bda784cf.webp", "/assets/fotos/catarina.jpg"],
      },
    },
    results: {
      fields: {
        title: ["Evoluções que podem ser acompanhadas com clareza.", "Antes e depois"],
        subtitle: ["Cada resultado depende da avaliação, do protocolo indicado e da resposta individual.", "Fotos publicadas com autorização. O resultado varia de pessoa para pessoa."],
      },
    },
    testimonials: {
      fields: {
        title: ["Relatos de atendimento", "Quem já foi atendida"],
        subtitle: ["Depoimentos reais e autorizados ajudam novas pacientes a conhecer a experiência da clínica.", ""],
      },
    },
    faq: {
      fields: {
        title: ["Informações importantes antes do seu atendimento.", "Antes de marcar"],
        subtitle: ["Tire suas principais dúvidas antes de conversar com a clínica.", ""],
        sort_order: [60, 65],
      },
    },
    location: {
      fields: {
        title: ["Atendimento em Boa Viagem.", "Rua Ribeiro de Brito, 554"],
        subtitle: ["Consulte a disponibilidade e agende pelo WhatsApp.", "Boa Viagem, Recife. O atendimento é com hora marcada, então combine o horário antes de vir."],
      },
    },
  },
  procedures: {
    "limpeza-de-pele": {
      short_description: ["Procedimento indicado para remover impurezas, reduzir cravos e melhorar o aspecto geral da pele.", "Ajuda a tirar impurezas e cravos. Indicada para pele oleosa ou com textura irregular."],
      image_url: ["https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1100&q=85", "/assets/fotos/limpeza.jpg"],
    },
    "drenagem-facial": {
      short_description: ["Técnica manual voltada à redução do inchaço e à melhora da sensação de leveza no rosto.", "Feita com as mãos, para rosto inchado ou com aparência de cansaço."],
      image_url: ["https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1100&q=85", "/assets/fotos/drenagem-facial.jpg"],
    },
    "peeling-quimico": {
      short_description: ["Renovação cutânea indicada para melhorar textura, viço e uniformidade da pele.", "Para pele com textura irregular, sem brilho ou com diferença de tom."],
      image_url: ["https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=1100&q=85", "/assets/fotos/peeling.jpg"],
    },
    "drenagem-hd": {
      short_description: ["Técnica corporal voltada à retenção de líquidos, ao inchaço e à melhora do contorno visual.", "Método criado pela Catarina para retenção de líquidos e inchaço."],
      image_url: ["https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1100&q=85", "/assets/fotos/drenagem.jpg"],
    },
    "endolaser": {
      short_description: ["Tecnologia utilizada em protocolos específicos para contorno, flacidez e gordura localizada.", "Laser para flacidez e gordura localizada. Só é marcado depois da avaliação."],
      image_url: ["https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1100&q=85", "/assets/fotos/endolaser.jpg"],
      category: ["Tecnologia", "Corporal"],
    },
    "botox": {
      short_description: ["Tratamento voltado à suavização de linhas de expressão, sempre mediante avaliação profissional.", "Para linhas de expressão. Só é marcado depois da avaliação."],
      image_url: ["https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1100&q=85", "/assets/fotos/botox.jpg"],
      category: ["Rejuvenescimento", "Facial"],
    },
  },
  faq: {
    "Como funciona a avaliação?": {
      question: ["Como funciona a avaliação?", "Como é a avaliação?"],
      answer: ["A avaliação considera sua principal queixa, seu histórico, sua rotina e seus objetivos. A partir disso, é definido o protocolo mais adequado.", "A Catarina pergunta o que você já fez, como é a sua rotina e o que espera do tratamento. Aí indica o procedimento e a frequência."],
      sort_order: [10, 20],
    },
    "Preciso saber qual procedimento quero?": {
      question: ["Preciso saber qual procedimento quero?", "Preciso saber qual procedimento eu quero?"],
      answer: ["Não. A avaliação existe justamente para identificar sua necessidade e explicar quais opções fazem sentido para o seu caso.", "Não. Você conta o que incomoda e a Catarina explica quais opções fazem sentido para o seu caso."],
      sort_order: [20, 10],
    },
    "O procedimento pode ser realizado no mesmo dia?": {
      question: ["O procedimento pode ser realizado no mesmo dia?", "Dá para fazer no mesmo dia?"],
      answer: ["Isso depende do procedimento, da avaliação e da disponibilidade da agenda. A clínica confirma essa possibilidade durante o contato pelo WhatsApp.", "Depende do procedimento, da avaliação e da agenda. A clínica confirma pelo WhatsApp."],
    },
    "Quantas sessões são necessárias?": {
      question: ["Quantas sessões são necessárias?", "Quantas sessões são?"],
      answer: ["A quantidade de sessões varia conforme o objetivo, o protocolo escolhido e a resposta individual.", "Depende do tratamento e de como você responde a ele."],
    },
    "Existem contraindicações?": {
      question: ["Existem contraindicações?", "Tem contraindicação?"],
      answer: ["Alguns procedimentos possuem contraindicações específicas. Por isso, informações sobre saúde, medicamentos e histórico devem ser avaliadas antes do atendimento.", "Alguns procedimentos têm. Antes do atendimento, conte sobre a sua saúde e os remédios que você toma."],
    },
    "Como faço para agendar?": {
      is_published: [true, false],
    },
  },
};
