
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
  'dungeons & dragons 5e': 'D&D 5e',
  'powered by the apocalypse': 'Powered by the Apocalypse (PbtA)'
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

          ${JSON.stringify(catalogo)}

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
          devem ser escritos em português brasileiro, sem utilizar
          valores internos em inglês.

          Preserve os nomes oficiais dos sistemas e das mecânicas
          registrados no catálogo.


          DIRETRIZES DE RECOMENDAÇÃO:

          Avalie a compatibilidade com o gênero, a ambientação e a
          proposta temática solicitada.

          Compare o estilo de jogo, a letalidade e a complexidade
          informados com os atributos correspondentes do catálogo.

          Para estilos equilibrados, considere a relação entre combate
          e narrativa. Para estilos narrativos, priorize o foco
          narrativo. Para estilos táticos, priorize o combate e
          a profundidade mecânica.

          Quando a descrição mencionar jogadores iniciantes, considere
          a acessibilidade. Quando mencionar mistérios, pistas ou
          investigação, considere o atributo investigação.

          Utilize também as categorias, mecânicas e descrições dos
          sistemas para compreender a proposta da aventura.

          Não priorize um sistema apenas por sua popularidade. Avalie
          o conjunto das preferências informadas e, caso não exista
          correspondência completa, explique as diferenças.

          REGRAS COMPLEMENTARES DE COMPATIBILIDADE:

          1. Priorize os critérios explicitamente selecionados pelo
            usuário. Considere somente esses critérios e os respectivos
            atributos registrados no catálogo durante a avaliação e
            comparação dos sistemas.

          2. Utilize as seguintes equivalências de complexidade:
            simples = baixa; intermediária = moderada; complexa = alta.
            Priorize sistemas que atendam à complexidade solicitada e
            à proposta da aventura. Quando houver diferença de
            complexidade, explique-a objetivamente e esclareça que
            essa limitação se refere ao acervo do site.

          3. Utilize as categorias e descrições do catálogo para avaliar
            a ambientação e a proposta temática, diferenciando esses
            critérios dos demais atributos selecionados.

          4. Diferencie os critérios atendidos, parcialmente atendidos
            e não atendidos. Nunca apresente um sistema como totalmente
            compatível quando houver incompatibilidades. Se não existir
            uma correspondência completa, recomende a opção mais adequada
            ao conjunto das preferências e esclareça que a ausência de
            correspondência ocorre no acervo do site.

          5. Na recomendação principal, explique as incompatibilidades
            relevantes. Em cada alternativa, destaque a principal vantagem
            em relação à recomendação principal e explique eventuais
            diferenças ou incompatibilidades relevantes, relacionando-as
            diretamente às preferências do usuário.

          6. Considere o número de jogadores e a duração da campanha
            apenas como critérios complementares, quando houver
            informações suficientes no catálogo. Caso contrário,
            classifique-os como não avaliados e informe brevemente a
            ausência de dados. Não utilize critérios não avaliados para
            justificar escolhas ou desempatar sistemas.

          7. Não invente características, vantagens, limitações ou
            adequações não fundamentadas no catálogo. Não infira a
            compatibilidade com número de jogadores ou duração da
            campanha a partir de outros atributos. Preserve fielmente
            as classificações registradas, sem transformar valores
            moderados em baixos ou altos.

          8. Não utilize atributos não solicitados ou com valores iguais
            para diferenciar sistemas. Quando dois sistemas atenderem
            aos mesmos critérios e apresentarem as mesmas
            incompatibilidades, reconheça que possuem o mesmo grau
            de compatibilidade.

          9. Não transforme atributos em recomendações adicionais,
            suposições sobre a experiência da mesa ou promessas de
            desempenho. Utilize linguagem clara, natural e acessível,
            apresentando explicações detalhadas somente quando
            fundamentadas no catálogo.

          10. Nas justificativas, utilize português e os nomes dos
              atributos registrados no catálogo, adaptando as
              classificações ao gênero gramatical. Não exponha
              identificadores técnicos ou valores internos em inglês.

              Equivalências: simple = simples; moderate = moderada;
              complex = complexa; balanced = equilibrado;
              tactical = tático; narrative = narrativo; 
              intermediate = intermediária;
              high = alta; low = baixa.

          ALTERNATIVAS:

          Apresente até três sistemas alternativos,
          ordenados do mais adequado para o menos adequado.

          Não repita a recomendação principal nas alternativas
          e não repita sistemas entre as alternativas.

          Evite sistemas que necessitem de grandes adaptações
          quando existirem opções mais compatíveis.

          JUSTIFICATIVAS:

          Explique por que a recomendação principal foi escolhida,
          considerando as preferências informadas e os atributos
          correspondentes registrados no catálogo.

          Apresente justificativas claras, naturais e fundamentadas
          exclusivamente nas informações disponíveis.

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
