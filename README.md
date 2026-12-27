# IAnimes

Plataforma para assistir séries de anime feitas com IA.

> **Status:** protótipo de front end. Login, curtidas, comentários e postagens ficam só no navegador de cada pessoa. Canais, séries e números são exemplos.

## Funcionalidades

| Área | O que faz |
|---|---|
| Início | Destaque, novos criadores, mais curtidos, mais visualizados e agenda de estreias |
| Filtrar | Busca séries por gênero, nome, canal e ordem |
| Feed | Vídeos curtos do YouTube, com curtir, comentar, compartilhar e denunciar |
| Manhwa | Vídeos de manhwa do YouTube |
| Rankings | Temporada, semana e curtidas dos últimos 10 minutos |
| Canais | Canais dos criadores, inscrições e novidades |
| Série e episódio | Trailer, lista de episódios e comentários |
| Salvos e Perfil | Séries guardadas e dados da conta |

## Regras

- Qualquer conta logada posta no Feed, por link do YouTube.
- Vídeos de até 30 segundos, no máximo 2 postagens a cada 24 horas.
- É obrigatório declarar o direito de publicar. Conteúdo +18 é proibido.
- Só criadores têm canal e publicam episódios.
- A semana dos rankings vai de segunda a domingo, 23:59.

## Como publicar no GitHub Pages

1. Envie `index.html`, `README.md` e as pastas `css`, `js` e `docs` para a raiz do repositório.
2. Abra **Settings > Pages**.
3. Em **Source**, escolha **Deploy from a branch**.
4. Selecione a branch `main`, a pasta `/ (root)` e salve.
5. Aguarde alguns minutos e abra o endereço mostrado na mesma página.

## Antes de divulgar

- [ ] Login e banco de dados no servidor (ex.: Supabase ou Firebase)
- [ ] Painel de administrador e moderação
- [ ] Confirmação da posse dos canais
- [ ] Conferência da duração e do limite de postagens no servidor
- [ ] Termos de uso, direitos autorais e LGPD
- [ ] Endereço do site na constante `SITE`, usada nos links de compartilhar

## Estrutura

```
index.html
css/style.css
js/        (carregados na ordem do número)
docs/funcionalidades.md
```
