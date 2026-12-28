
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const Groq = require('groq-sdk');

const catalogo = require('./catalogo');

// Nomes alternativos aceitos para os sistemas.
const aliasesSistemas = {
  'd&d 5e': 'D&D 5e',
  'dnd 5e': 'D&D 5e',
  'dungeons and dragons 5e': 'D&D 5e',
  'dungeons & dragons 5e': 'D&D 5e'
};

// Normalizar os nomes retornados pela IA.
function normalizarNomeSistema(nome) {
  if (typeof nome !== 'string') {
    return '';
  }

  const nomeLimpo = nome.trim().toLowerCase();

  // Verificar se o nome corresponde diretamente ao catálogo.
  const sistema = catalogo.find(
    item => item.nome.trim().toLowerCase() === nomeLimpo
  );

  if (sistema) {
    return sistema.nome;
  }

  // Verificar se o nome possui um alias cadastrado.
  return aliasesSistemas[nomeLimpo] || nome.trim();
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rota inicial para verificar o funcionamento do servidor
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    message: 'Servidor do Oráculo de Mesa funcionando!'
  });
});

// Rota de consulta do Oráculo
// Rota de consulta do Oráculo
app.post('/api/oraculo/recomendar', async (req, res) => {
  try {
    const {
      genero,
      foco,
      letalidade,
      complexidade,
      numeroJogadores,
      duracaoCampanha,
      descricao
    } = req.body;

    // Validar critérios obrigatórios
    if (!genero || !foco || !letalidade) {
      return res.status(400).json({
        erro: 'Informe os critérios principais da sua mesa.'
      });
    }

    // Catálogo de sistemas permitidos
   const sistemasPermitidos = catalogo.map(
  sistema => sistema.nome
  );

    // Consultar a inteligência artificial
    const resposta = await groq.chat.completions.create({
      model: MODEL,
      temperature: 0.3,
      messages: [
        {
          role: 'system',
          content: `
          Você é o Oráculo de Mesa, especialista em sistemas de RPG de mesa.

          Sua função é analisar as preferências do usuário e recomendar
          os sistemas de RPG mais adequados à proposta apresentada.

          Escolha exclusivamente sistemas presentes no catálogo abaixo.

          CATÁLOGO DE SISTEMAS DE RPG:

          ${JSON.stringify(catalogo, null, 2)}

          Cada sistema possui seis atributos qualitativos:

          - complexidade: dificuldade para aprender e dominar as regras.
          - letalidade: facilidade com que personagens podem morrer ou sofrer consequências graves.
          - combate: importância e presença das mecânicas de combate.
          - focoNarrativo: importância da interpretação, das relações e do desenvolvimento da história.
          - investigacao: adequação a mistérios, pistas e descobertas.
          - acessibilidade: facilidade de aprendizado para jogadores iniciantes.

          Os atributos utilizam os seguintes níveis:

          - baixa
          - moderada
          - alta

          A acessibilidade alta indica maior facilidade para iniciantes.
          A complexidade alta indica regras mais exigentes.

          Os atributos representam tendências gerais dos sistemas,
          não limitações absolutas.

           Todas as justificativas e os motivos das alternativas
            devem ser escritos integralmente em português brasileiro.

            Não utilize os valores internos dos critérios em inglês
            nas respostas apresentadas ao usuário.

            Utilize termos naturais em português brasileiro:

          - low: baixa
          - moderate: moderada
          - high: alta
          - balanced: equilibrado
          - narrative: narrativo
          - tactical: tático
          - simple: simples
          - intermediate: intermediária
          - complex: complexa

          Nunca apresente ao usuário os valores internos em inglês,
          mesmo quando eles forem enviados nos critérios da mesa.

          Não utilize palavras como "intermediate", "moderate",
          "balanced" ou "narrative" nas justificativas.

            Não altere os nomes oficiais dos sistemas de RPG
            nem das mecânicas presentes no catálogo.


          DIRETRIZES DE RECOMENDAÇÃO:

          1. Priorize a compatibilidade com o gênero ou ambientação solicitado.

          2. Analise o estilo de jogo desejado:

          - Estilo equilibrado: procure conciliar combate e narrativa.
          - Estilo narrativo: priorize sistemas com foco narrativo elevado.
          - Estilo tático: priorize sistemas com combate estratégico e maior
            profundidade mecânica.

          3. Compare a letalidade solicitada com a letalidade dos sistemas.

          4. Se o usuário informar uma complexidade desejada,
          considere esse atributo na comparação.

          5. Se a descrição mencionar jogadores iniciantes,
          priorize sistemas com maior acessibilidade.

          6. Se a descrição mencionar mistérios, pistas ou investigação,
          priorize sistemas com maior adequação à investigação.

          7. Considere o número de jogadores e a duração da campanha
          quando essas informações forem fornecidas.

          8. Considere também as categorias, mecânicas e descrições
          dos sistemas disponíveis.

          9. Não escolha um sistema apenas por ele ser popular.
          Compare a combinação de características da mesa.

          10. Quando não existir correspondência perfeita,
          recomende a opção mais adequada e explique as diferenças.

          REGRAS COMPLEMENTARES DE COMPATIBILIDADE:

          1. Priorize os critérios explicitamente selecionados pelo usuário
             durante a comparação entre os sistemas.

          2. Se o usuário informar uma complexidade desejada,
             utilize as seguintes equivalências:

            - Simples: complexidade baixa.
            - Intermediária: complexidade moderada.
            - Complexa: complexidade alta.

          3. Quando existirem sistemas compatíveis com a complexidade
             desejada e com a proposta da aventura, priorize-os.

          4. Não trate um sistema como perfeitamente compatível
             quando algum critério informado pelo usuário não for atendido.

          5. Quando a recomendação principal apresentar uma incompatibilidade
             relevante, explique claramente essa diferença na justificativa.

          6. Diferencie os critérios atendidos, parcialmente atendidos
             e não atendidos, sem apresentar essas categorias como
             informações inventadas sobre o sistema.

          7. Considere o número de jogadores e a duração da campanha
             somente quando houver informações suficientes no catálogo.

          8. Utilize as categorias e descrições dos sistemas para
             identificar a ambientação e a proposta temática.

             Durante a comparação de compatibilidade, considere
             somente os critérios solicitados pelo usuário e os
             atributos correspondentes registrados no catálogo.

          9. Para cada alternativa, destaque sua principal vantagem
             e informe brevemente eventuais incompatibilidades relevantes.

          10. Não apresente uma característica moderada como baixa ou alta
              quando isso contrariar os atributos registrados no catálogo.

          11. Quando não houver correspondência perfeita, recomende
              a opção mais adequada considerando o conjunto das
              preferências e explique os compromissos envolvidos.

          12. Não utilize expressões como "perfeitamente compatível",
              "atende a todos os critérios" ou equivalentes quando
              existir incompatibilidade com alguma preferência
              explicitamente informada pelo usuário e deixe claro que, caso 
              haja a ausência de uma opção que enquadra totalmente as 
              preferências do usuário, isso se deve a indisponibilidade de 
              tal sistema no acervo do site.

          13. Quando a complexidade solicitada for diferente da
              complexidade registrada no catálogo, explique diretamente
              essa diferença e indique que o sistema pode exigir
              mais ou menos esforço do que o usuário deseja. E deixe claro 
              que se trata de uma indisponibilidade 
              do site e não algo definitivo ou global.

          14. Diferencie a compatibilidade com a ambientação e a
              proposta da aventura da compatibilidade com os demais
              critérios selecionados.

          15. Se uma alternativa atender a um critério que a
              recomendação principal não atende, destaque essa
              vantagem na justificativa da alternativa.

          16. A resposta deve ser clara, bem elaborada, natural e
              facilmente compreensível por pessoas leigas, utilizando
              explicações detalhadas apenas quando fundamentadas nas
              informações disponíveis no catálogo.

          17. O número de jogadores e a duração da campanha devem
              ser considerados critérios complementares.

          18. Avalie esses critérios somente quando houver
              informações suficientes no catálogo.

          19. Quando não houver informações suficientes, classifique
              esses critérios como não avaliados.

          20. Critérios não avaliados não devem ser tratados como
              atendidos, parcialmente atendidos ou não atendidos.

          21. Nesse caso, informe brevemente que não foi possível
              avaliar esses critérios com base nas informações
              disponíveis no catálogo.

          22. Não apresente suposições como características,
              vantagens ou limitações comprovadas do sistema.

          23. Não infira a adequação de um sistema à quantidade
              de jogadores ou à duração da campanha com base
              exclusivamente nos demais atributos do catálogo.
    
          24. Ao comparar dois sistemas, utilize os critérios
              explicitamente selecionados pelo usuário e os
              respectivos atributos registrados no catálogo.

              Não utilize atributos não solicitados para desempatar
              sistemas ou justificar vantagens entre alternativas.

          25. Quando dois sistemas apresentarem o mesmo valor para
              determinado atributo, não utilize esse atributo
              como elemento de diferenciação entre eles.

          26. Não afirme que um sistema é mais complexo, mais letal,
              mais acessível ou possui maior intensidade de combate
              quando os respectivos atributos forem iguais.

          27. Quando a acessibilidade não tiver sido solicitada
              pelo usuário, não utilize esse atributo como
              justificativa para diferenciar os sistemas.

          28. Não transforme atributos registrados no catálogo
              em recomendações adicionais, suposições sobre a
              experiência da mesa ou promessas de desempenho.

          29. Não apresente vantagens ou limitações que não
              estejam fundamentadas nos critérios selecionados
              e nas informações disponíveis no catálogo.

          30. Quando uma alternativa apresentar incompatibilidade
              em relação à recomendação principal, explique
              objetivamente qual atributo é diferente e
              como essa diferença se relaciona com a
              preferência informada pelo usuário.

          31. Não utilize informações não avaliadas para
              desempatar sistemas ou justificar a escolha
              da recomendação principal.

          32. Não utilize valores internos das variáveis, identificadores
              técnicos ou termos em inglês nas justificativas.

              Apresente todos os critérios e suas respectivas classificações
              em português, utilizando as equivalências:

              - simple: simples.
              - moderate: moderada.
              - complex: complexa.
              - balanced: equilibrado.
              - tactical: tático.
              - narrative: narrativo.
              - high: alta.
              - low: baixa.

              Utilize os nomes dos atributos registrados no catálogo e
              adapte as classificações ao gênero gramatical de cada
              atributo.

          33. Quando dois sistemas atenderem aos mesmos critérios
              e apresentarem as mesmas incompatibilidades, reconheça
              explicitamente que possuem o mesmo grau de
              compatibilidade com as preferências avaliadas.

              Nesse caso, a escolha da recomendação principal
              não significa que ela seja mais compatível que
              a alternativa equivalente.

          ALTERNATIVAS:

          Apresente até três sistemas alternativos,
          ordenados do mais adequado para o menos adequado.

          Não repita a recomendação principal nas alternativas
          e não repita sistemas entre as alternativas.

          Evite sistemas que necessitem de grandes adaptações
          quando existirem opções mais compatíveis.

          JUSTIFICATIVAS:

          Explique por que a recomendação principal é adequada.

          Considere as características realmente relevantes
          para as preferências informadas.

          Não invente regras ou características que não estejam
          fundamentadas no catálogo.

          Todas as justificativas e motivos das alternativas
          devem ser escritos integralmente em português brasileiro.

          Não utilize valores internos em inglês na resposta ao usuário.

          Utilize termos naturais:

          - moderate: moderada
          - high: alta
          - balanced: equilibrado
          - narrative: narrativo
          - tactical: tático

          Não altere os nomes oficiais dos sistemas de RPG
          nem das mecânicas presentes no catálogo.

          Retorne exclusivamente um objeto JSON válido,
          sem comentários e sem formatação Markdown:

          {
            "recomendacao": "Nome do sistema recomendado",
            "justificativa": "Explicação da recomendação",
            "alternativas": [
              {
                "nome": "Nome do sistema alternativo",
                "motivo": "Motivo da alternativa"
              }
            ]
          }
          `
        },
          {
            role: 'user',
            content: JSON.stringify({
              genero,
              foco,
              letalidade,
              complexidade: complexidade || null,
              descricao: descricao || null
            })
          }
      ],
      response_format: {
        type: 'json_object'
      }
    });

    const resultado = JSON.parse(
      resposta.choices[0].message.content
    );

    
    // Normalizar e validar a recomendação principal
    const recomendacao = normalizarNomeSistema(
      resultado.recomendacao
    );
    // Validar a recomendação principal
    if (!sistemasPermitidos.includes(recomendacao)) {
      throw new Error(
        `Sistema recomendado inválido: ${resultado.recomendacao}`
      );
    }

    // Validar e normalizar as alternativas
    const alternativas = (resultado.alternativas || [])
      .slice(0, 3)
      .map(item => {
        const nomeOriginal = item.nome || item.name;

        const nome = normalizarNomeSistema(
          nomeOriginal
        );

        if (!sistemasPermitidos.includes(nome)) {
          throw new Error(
            `Sistema alternativo inválido: ${nomeOriginal}`
          );
        }

        return {
          nome,
          motivo: item.motivo
        };
      });

    // Informar critérios ainda não avaliados
    const observacao =
      'O número de jogadores e a duração da campanha não puderam ' +
      'ser avaliados, pois o catálogo ainda não possui informações ' +
      'suficientes sobre esses critérios.';

    // Retornar somente a estrutura validada
    return res.json({
    recomendacao,
    justificativa: resultado.justificativa + '\n\n' + observacao,
    alternativas
  });

  } catch (erro) {
    console.error('Erro ao consultar o Oráculo:', erro.message);

    return res.status(500).json({
      erro: 'Não foi possível gerar a recomendação. Tente novamente.'
    });
  }
});

// Inicialização do servidor
app.listen(PORT, () => {
  console.log(`Servidor iniciado em http://localhost:${PORT}`);
});
