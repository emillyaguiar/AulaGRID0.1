
function embaralharArray(array) {
    const copia = [...array];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
}


function initAnimacaoCards() {
    const cards = document.querySelectorAll('.card');
    if (!cards.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visivel');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    cards.forEach((card, indice) => {
        card.style.transitionDelay = `${(indice % 4) * 0.08}s`;
        observer.observe(card);
    });
}

initAnimacaoCards();


function extrairIdYoutube(url) {
    if (!url) return null;
    const padroes = [
        /(?:youtube\.com\/watch\?v=)([\w-]{11})/,
        /(?:youtu\.be\/)([\w-]{11})/,
        /(?:youtube\.com\/embed\/)([\w-]{11})/,
        /(?:youtube\.com\/shorts\/)([\w-]{11})/,
    ];
    for (const padrao of padroes) {
        const match = url.match(padrao);
        if (match) return match[1];
    }
    return null;
}

function carregarVideo(numero, url) {
    const wrapper = document.getElementById(`video-wrapper-${numero}`);
    const input = document.querySelector(`.video-url-input[data-video="${numero}"]`);
    const id = extrairIdYoutube(url);

    if (!id) {
        wrapper.innerHTML = '<p class="video-placeholder">Link inválido. Cole um link do YouTube válido.</p>';
        if (input) input.classList.add('invalido');
        return;
    }

    if (input) input.classList.remove('invalido');
    wrapper.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}" title="Vídeo ${numero}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;

    try {
        localStorage.setItem(`testlab-video-${numero}`, url);
    } catch (e) {  }
}

function initVideoCards() {
    document.querySelectorAll('.video-btn').forEach((btn) => {
        const numero = btn.getAttribute('data-video');
        btn.addEventListener('click', () => {
            const input = document.querySelector(`.video-url-input[data-video="${numero}"]`);
            carregarVideo(numero, input.value.trim());
        });
    });

    document.querySelectorAll('.video-url-input').forEach((input) => {
        const numero = input.getAttribute('data-video');
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') carregarVideo(numero, input.value.trim());
        });

      
        try {
            const salvo = localStorage.getItem(`testlab-video-${numero}`);
            if (salvo) {
                input.value = salvo;
                carregarVideo(numero, salvo);
            }
        } catch (e) {  }
    });
}

initVideoCards();


const btnFab = document.getElementById('btn-fab');
const fabMenu = document.getElementById('fab-menu');
const jogosContainer = document.getElementById('jogos-container');

btnFab.addEventListener('click', () => {
    fabMenu.classList.toggle('aberto');
});

document.querySelectorAll('.fab-item').forEach((btn) => {
    btn.addEventListener('click', () => {
        const jogo = btn.getAttribute('data-jogo');
        carregarJogo(jogo);
        fabMenu.classList.remove('aberto');

        document.querySelectorAll('.fab-item').forEach((b) => b.classList.remove('selecionado'));
        btn.classList.add('selecionado');
    });
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.fab-jogos')) {
        fabMenu.classList.remove('aberto');
    }
});

function carregarJogo(nome) {
    const template = document.getElementById(`template-${nome}`);
    if (!template) return;

    jogosContainer.innerHTML = '';
    jogosContainer.appendChild(template.content.cloneNode(true));

    if (nome === 'quiz') initQuiz();
    if (nome === 'memoria') initMemoria();
    if (nome === 'cacapalavras') initCacaPalavras();
}


function initQuiz() {
    const form = jogosContainer.querySelector('#quiz-form');
    const navegacao = jogosContainer.querySelector('.quiz-navegacao');
    let perguntas = Array.from(jogosContainer.querySelectorAll('.quiz-pergunta'));
    const progressoEl = jogosContainer.querySelector('#quiz-progresso');
    const btnAnterior = jogosContainer.querySelector('#btn-anterior');
    const btnProxima = jogosContainer.querySelector('#btn-proxima');
    const btnVerificar = jogosContainer.querySelector('#btn-verificar');
    const btnTentarNovamente = jogosContainer.querySelector('#btn-tentar-novamente');
    const resultadoDiv = jogosContainer.querySelector('#quiz-resultado');

    let indiceAtual = 0;
    const total = perguntas.length;

    function embaralharPerguntas() {
        perguntas = embaralharArray(perguntas);
        perguntas.forEach((pergunta) => form.insertBefore(pergunta, navegacao));
    }

    function mostrarPergunta(indice) {
        perguntas.forEach((p, i) => p.classList.toggle('ativa', i === indice));
        progressoEl.textContent = `Pergunta ${indice + 1} de ${total}`;
        btnAnterior.disabled = indice === 0;
        const ultima = indice === total - 1;
        btnProxima.style.display = ultima ? 'none' : 'inline-block';
        btnVerificar.style.display = ultima ? 'inline-block' : 'none';
    }

    btnAnterior.addEventListener('click', () => {
        if (indiceAtual > 0) { indiceAtual--; mostrarPergunta(indiceAtual); }
    });

    btnProxima.addEventListener('click', () => {
        if (indiceAtual < total - 1) { indiceAtual++; mostrarPergunta(indiceAtual); }
    });

    btnVerificar.addEventListener('click', () => {
        let acertos = 0;
        perguntas.forEach((pergunta) => {
            const respostaCorreta = pergunta.getAttribute('data-resposta');
            const inputSelecionado = pergunta.querySelector('input:checked');
            pergunta.querySelectorAll('.quiz-opcao').forEach((o) => o.classList.remove('correta', 'incorreta'));

            if (inputSelecionado && inputSelecionado.value === respostaCorreta) {
                inputSelecionado.closest('.quiz-opcao').classList.add('correta');
                acertos++;
            } else {
                if (inputSelecionado) inputSelecionado.closest('.quiz-opcao').classList.add('incorreta');
                pergunta.querySelector(`input[value="${respostaCorreta}"]`).closest('.quiz-opcao').classList.add('correta');
            }
        });

        resultadoDiv.textContent = `Você acertou ${acertos} de ${total} perguntas!`;
        btnVerificar.style.display = 'none';
        btnTentarNovamente.style.display = 'inline-block';
    });

    btnTentarNovamente.addEventListener('click', () => {
        perguntas.forEach((pergunta) => {
            pergunta.querySelectorAll('input').forEach((i) => (i.checked = false));
            pergunta.querySelectorAll('.quiz-opcao').forEach((o) => o.classList.remove('correta', 'incorreta'));
        });
        embaralharPerguntas();
        resultadoDiv.textContent = '';
        btnTentarNovamente.style.display = 'none';
        indiceAtual = 0;
        mostrarPergunta(indiceAtual);
    });

    embaralharPerguntas();
    mostrarPergunta(indiceAtual);
}


function initMemoria() {
    const grid = jogosContainer.querySelector('#memoria-grid');
    const status = jogosContainer.querySelector('#memoria-status');
    const btnReiniciar = jogosContainer.querySelector('#btn-reiniciar-memoria');

    const icones = ['🐞', '🧪', '✅', '❌', '🔍', '📋', '💻', '⚙️', '🖥️', '📊'];
    let cartaAberta = null;
    let bloqueado = false;
    let paresEncontrados = 0;

    function embaralhar(array) {
        const copia = [...array];
        for (let i = copia.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copia[i], copia[j]] = [copia[j], copia[i]];
        }
        return copia;
    }

    function montarJogo() {
        grid.innerHTML = '';
        paresEncontrados = 0;
        cartaAberta = null;
        bloqueado = false;
        status.textContent = `Encontre todos os ${icones.length} pares!`;

        const cartas = embaralhar([...icones, ...icones]);

        cartas.forEach((icone) => {
            const carta = document.createElement('div');
            carta.className = 'memoria-carta';
            carta.dataset.icone = icone;

            const inner = document.createElement('div');
            inner.className = 'memoria-carta-inner';

            const verso = document.createElement('div');
            verso.className = 'memoria-face memoria-face-verso';
            verso.textContent = '?';

            const frente = document.createElement('div');
            frente.className = 'memoria-face memoria-face-frente';
            frente.textContent = icone;

            inner.appendChild(verso);
            inner.appendChild(frente);
            carta.appendChild(inner);

            carta.addEventListener('click', () => virarCarta(carta));
            grid.appendChild(carta);
        });
    }

    function virarCarta(carta) {
        if (bloqueado) return;
        if (carta.classList.contains('virada') || carta.classList.contains('encontrada')) return;

        carta.classList.add('virada');

        if (!cartaAberta) {
            cartaAberta = carta;
            return;
        }

        if (cartaAberta.dataset.icone === carta.dataset.icone) {
            cartaAberta.classList.add('encontrada');
            carta.classList.add('encontrada');
            cartaAberta = null;
            paresEncontrados++;

            if (paresEncontrados === icones.length) {
                status.textContent = 'Parabéns! Você encontrou todos os pares 🎉';
            }
        } else {
            bloqueado = true;
            const outraCarta = cartaAberta;
            setTimeout(() => {
                carta.classList.remove('virada');
                outraCarta.classList.remove('virada');
                cartaAberta = null;
                bloqueado = false;
            }, 800);
        }
    }

    btnReiniciar.addEventListener('click', montarJogo);
    montarJogo();
}


function initCacaPalavras() {
    const grid = jogosContainer.querySelector('#cp-grid');
    const status = jogosContainer.querySelector('#cp-status');
    const btnReiniciar = jogosContainer.querySelector('#btn-reiniciar-cp');

    const TAMANHO = 13;
    const listaPalavras = [
        'TESTE', 'BUG', 'ERRO', 'QUALIDADE', 'SOFTWARE',
        'CODIGO', 'DEBUG', 'DEPLOY', 'SISTEMA', 'VALIDACAO'
    ];

    const DIRECOES = [
        { dr: 0, dc: 1 },  
        { dr: 1, dc: 0 },   
        { dr: 1, dc: 1 },   
        { dr: 1, dc: -1 },  
        { dr: 0, dc: -1 },  
        { dr: -1, dc: 0 },  
        { dr: -1, dc: -1 }, 
        { dr: -1, dc: 1 },  
    ];

    let matriz = [];
    let palavras = [];
    let encontradas = [];
    let selecionadas = [];
    let painelEl = null;

    function criarMatrizVazia() {
        return Array.from({ length: TAMANHO }, () => Array(TAMANHO).fill(''));
    }

    function cabe(m, palavra, r, c, dir) {
        for (let i = 0; i < palavra.length; i++) {
            const rr = r + dir.dr * i;
            const cc = c + dir.dc * i;
            if (rr < 0 || rr >= TAMANHO || cc < 0 || cc >= TAMANHO) return false;
            const atual = m[rr][cc];
            if (atual && atual !== palavra[i]) return false;
        }
        return true;
    }

    function colocar(m, palavra, r, c, dir) {
        for (let i = 0; i < palavra.length; i++) {
            const rr = r + dir.dr * i;
            const cc = c + dir.dc * i;
            m[rr][cc] = palavra[i];
        }
    }

    function posicionarPalavras(m) {
        
        const ordenadas = [...palavras].sort((a, b) => b.length - a.length);

        ordenadas.forEach((palavra) => {
            let colocada = false;
            let tentativas = 0;

            while (!colocada && tentativas < 300) {
                tentativas++;
                const dir = DIRECOES[Math.floor(Math.random() * DIRECOES.length)];
                const r = Math.floor(Math.random() * TAMANHO);
                const c = Math.floor(Math.random() * TAMANHO);

                if (cabe(m, palavra, r, c, dir)) {
                    colocar(m, palavra, r, c, dir);
                    colocada = true;
                }
            }
        });
    }

    function preencherRestante(m) {
        const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        for (let r = 0; r < TAMANHO; r++) {
            for (let c = 0; c < TAMANHO; c++) {
                if (!m[r][c]) {
                    m[r][c] = letras[Math.floor(Math.random() * letras.length)];
                }
            }
        }
    }

    function montarPainelPalavras() {
        painelEl.innerHTML = '';
        palavras.forEach((p) => {
            const tag = document.createElement('span');
            tag.className = 'cp-palavra';
            tag.dataset.palavra = p;
            tag.textContent = p;
            painelEl.appendChild(tag);
        });
    }

    function montarJogo() {
        
        palavras = embaralharLista(listaPalavras).slice(0, 5);

        encontradas = [];
        selecionadas = [];
        status.textContent = 'Encontre as palavras escondidas (também nas diagonais!)';

        if (!painelEl) {
            painelEl = document.createElement('div');
            painelEl.className = 'cp-palavras';
            grid.parentElement.insertBefore(painelEl, grid);
        }
        montarPainelPalavras();

        matriz = criarMatrizVazia();
        posicionarPalavras(matriz);
        preencherRestante(matriz);

        grid.innerHTML = '';
        grid.style.gridTemplateColumns = `repeat(${TAMANHO}, 1fr)`;

        for (let r = 0; r < TAMANHO; r++) {
            for (let c = 0; c < TAMANHO; c++) {
                const celula = document.createElement('div');
                celula.className = 'cp-letra';
                celula.textContent = matriz[r][c];
                celula.dataset.row = r;
                celula.dataset.col = c;
                celula.addEventListener('click', () => selecionarCelula(celula));
                grid.appendChild(celula);
            }
        }
    }

    function embaralharLista(array) {
        const copia = [...array];
        for (let i = copia.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copia[i], copia[j]] = [copia[j], copia[i]];
        }
        return copia;
    }

    function selecionarCelula(celula) {
        if (celula.classList.contains('encontrada')) return;

        selecionadas.push(celula);
        celula.classList.add('selecionada');

        if (selecionadas.length === 2) {
            verificarSelecao();
        }
    }

    function obterCaminho(r1, c1, r2, c2) {
        const dr = r2 - r1;
        const dc = c2 - c1;
        const passosR = Math.abs(dr);
        const passosC = Math.abs(dc);

        
        if (dr !== 0 && dc !== 0 && passosR !== passosC) return null;
        if (dr === 0 && dc === 0) return null;

        const passos = Math.max(passosR, passosC);
        const stepR = dr === 0 ? 0 : dr / passosR;
        const stepC = dc === 0 ? 0 : dc / passosC;

        const caminho = [];
        for (let i = 0; i <= passos; i++) {
            caminho.push({ r: r1 + stepR * i, c: c1 + stepC * i });
        }
        return caminho;
    }

    function verificarSelecao() {
        const [c1, c2] = selecionadas;
        const r1 = parseInt(c1.dataset.row), col1 = parseInt(c1.dataset.col);
        const r2 = parseInt(c2.dataset.row), col2 = parseInt(c2.dataset.col);

        const caminho = obterCaminho(r1, col1, r2, col2);

        let celulasNoCaminho = [];
        let palavraFormada = '';

        if (caminho) {
            caminho.forEach(({ r, c }) => {
                celulasNoCaminho.push(grid.children[r * TAMANHO + c]);
                palavraFormada += matriz[r][c];
            });
        }

        const invertida = palavraFormada.split('').reverse().join('');
        const encontrada = palavras.find((p) => p === palavraFormada || p === invertida);

        if (encontrada && !encontradas.includes(encontrada)) {
            celulasNoCaminho.forEach((cel) => {
                cel.classList.remove('selecionada');
                cel.classList.add('encontrada');
            });
            encontradas.push(encontrada);

            const tag = painelEl.querySelector(`[data-palavra="${encontrada}"]`);
            if (tag) tag.classList.add('encontrada');

            if (encontradas.length === palavras.length) {
                status.textContent = 'Parabéns! Você encontrou todas as palavras 🎉';
            }
        } else {
            setTimeout(() => {
                celulasNoCaminho.length
                    ? celulasNoCaminho.forEach((cel) => cel.classList.remove('selecionada'))
                    : selecionadas.forEach((cel) => cel.classList.remove('selecionada'));
            }, 400);
        }

        selecionadas = [];
    }

    btnReiniciar.addEventListener('click', montarJogo);
    montarJogo();
}