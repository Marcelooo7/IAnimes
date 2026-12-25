# IAnimes

Plataforma para assistir e publicar animes feitos com inteligência artificial.

**Estado atual:** protótipo. Os dados são de exemplo e ficam só no navegador de cada pessoa. Ainda não há back-end.

## O que já existe
- Início com destaques, novos criadores e agenda de estreias
- Filtro por série, canal e gênero, com ordenação por curtidas ou comentários
- Feed vertical com prévias de até 30 segundos
- Rankings, canais, salvos e perfil
- Temas claro, escuro e cores personalizadas
- Área do criador (canal, dashboard e postagem)
- Comentários com respostas, perfis e amizades
- Molduras animadas, baú de curtidos e filtro +18

## Como rodar
Baixe o projeto e abra o `index.html` no navegador. Não precisa instalar nada.

## Estrutura
```
index.html         página e janelas
css/estilo.css     visual
js/app.js          telas e funções principais
js/criador.js      área do criador
js/postagem.js     envio para o Feed e para o canal
js/filtro18.js     filtro +18 dos vídeos
js/comentarios.js  comentários e respostas
js/perfis.js       perfis e amizades
js/molduras.js     molduras animadas do avatar
js/bau.js          baú de curtidos
docs/              plano do projeto
```

## Documentação
1. [Visão e requisitos](docs/01-visao-e-requisitos.md)
2. [Arquitetura](docs/02-arquitetura.md)
3. [Banco de dados](docs/03-banco-de-dados.md)
4. [Segurança e custos](docs/04-seguranca-e-custos.md)
5. [Roteiro](docs/05-roteiro.md)
