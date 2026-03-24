# MeetMind — Assistente Inteligente de Reuniões

## Como publicar no Vercel (passo a passo)

### 1. Extraia o zip e instale dependências
```bash
unzip meetmind.zip
cd meetmind
npm install
```

### 2. Teste localmente (opcional)
```bash
cp .env.example .env.local
# Edite .env.local e coloque sua chave da Anthropic
npm run dev
# Acesse http://localhost:3000
```

### 3. Crie repositório no GitHub
```bash
git init
git add .
git commit -m "feat: MeetMind v1"
```
No GitHub.com: crie um repositório novo → copie a URL → execute:
```bash
git remote add origin https://github.com/SEU_USUARIO/meetmind.git
git branch -M main
git push -u origin main
```

### 4. Deploy no Vercel
1. Acesse https://vercel.com → Login → **Add New Project**
2. Selecione o repositório `meetmind`
3. **Framework Preset**: Next.js (detectado automaticamente)
4. **Root Directory**: deixe em branco (raiz do projeto)
5. Clique em **Deploy**

### 5. Adicione a variável de ambiente
Após o deploy inicial:
1. Vá em **Settings → Environment Variables**
2. Adicione:
   - **Name**: `ANTHROPIC_API_KEY`
   - **Value**: `sk-ant-...` (sua chave da Anthropic)
   - **Environments**: Production + Preview + Development
3. Clique em **Save**
4. Vá em **Deployments** → clique nos 3 pontos → **Redeploy**

Pronto! O app estará disponível em `seu-projeto.vercel.app`

---

## Estrutura do projeto
```
meetmind/
├── pages/
│   ├── index.js        ← App completo (uma página)
│   ├── _app.js         ← Configuração global
│   └── api/
│       └── chat.js     ← Rota da API (Claude) — segura, server-side
├── styles/
│   ├── globals.css     ← Estilos globais e variáveis CSS
│   └── Home.module.css ← Estilos do app, totalmente responsivo
├── lib/
│   └── exportUtils.js  ← Exportação PDF (jsPDF) e DOCX
├── public/
│   └── favicon.ico
├── .env.example        ← Modelo de variável de ambiente
├── .gitignore
├── next.config.js
└── package.json
```

## Funcionalidades
- Transcrição em tempo real com identificação de falantes
- Insights automáticos por IA (ações, decisões, riscos)
- Anotações manuais categorizadas
- Assistente IA com chat contextual
- Geração de ata formal com IA
- Exportação em PDF e DOCX
- Botão Limpar para zerar a reunião
- Proteção de dados (bloqueio/desbloqueio)
- Histórico com filtros por BU, mês e ano
- Layout responsivo (desktop e mobile)
